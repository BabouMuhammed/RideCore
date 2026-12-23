import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import {
  setup,
  reset,
  cleanup,
  api,
  actors,
  app,
  createRide,
  acceptedRide,
} from "./helpers.js";
import { DriverProfile, Ride } from "../src/models/index.js";

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x01, 0x02, 0x03]);
const binary = (response, callback) => {
  const chunks = [];
  response.on("data", (chunk) => chunks.push(chunk));
  response.on("end", () => callback(null, Buffer.concat(chunks)));
};
beforeAll(setup);
beforeEach(reset);
afterAll(cleanup);

describe("private driver profile photos", () => {
  it("uploads, stores and updates a driver's photo using GridFS", async () => {
    const upload = await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(jpeg);
    expect(upload.status).toBe(200);
    expect(upload.body.data.photoAvailable).toBe(true);
    const profile = await DriverProfile.findOne({
      user: actors.driver.user._id,
    }).select("+photoFileId");
    expect(profile.photoFileId).toBeTruthy();
    expect(
      JSON.stringify((await api("driver", "get", "/api/drivers/me")).body),
    ).not.toContain(String(profile.photoFileId));
    const own = await request(app)
      .get("/api/drivers/me/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .buffer(true)
      .parse(binary);
    expect(own.status).toBe(200);
    expect(own.headers["content-type"]).toContain("image/jpeg");
    expect(own.body).toEqual(jpeg);
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1]);
    const replaced = await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/png")
      .send(png);
    expect(replaced.status).toBe(200);
    const current = await DriverProfile.findOne({
      user: actors.driver.user._id,
    }).select("+photoFileId");
    expect(String(current.photoFileId)).not.toBe(String(profile.photoFileId));
    expect(
      await mongoose.connection.db
        .collection("driverPhotos.files")
        .findOne({ _id: profile.photoFileId }),
    ).toBeNull();
  });

  it("rejects invalid signatures, types, oversized images and non-drivers", async () => {
    const invalid = await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(Buffer.from("not an image"));
    expect(invalid.status).toBe(400);
    const wrongType = await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/svg+xml")
      .send(jpeg);
    expect(wrongType.status).toBe(400);
    const tooLarge = await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(Buffer.concat([jpeg, Buffer.alloc(5 * 1024 * 1024)]));
    expect(tooLarge.status).toBe(413);
    expect((await api("rider", "put", "/api/drivers/photo", {})).status).toBe(
      403,
    );
  });

  it("requires a saved photo before a driver can discover or accept rides", async () => {
    await DriverProfile.updateOne(
      { user: actors.driver.user._id },
      { $unset: { photoFileId: 1 } },
    );
    const ride = await createRide();
    expect(
      (await api("driver", "get", "/api/drivers/ride-requests")).status,
    ).toBe(403);
    expect(
      (await api("driver", "patch", `/api/rides/${ride._id}/accept`)).status,
    ).toBe(403);
  });

  it("returns identity and verified vehicle only to the assigned rider after acceptance", async () => {
    const waiting = await createRide();
    let detail = (await api("rider", "get", `/api/rides/${waiting._id}`)).body
      .data;
    expect(detail.driverDetails).toBeNull();
    expect(detail.vehicle).toBeNull();
    const accepted = (
      await api("driver", "patch", `/api/rides/${waiting._id}/accept`)
    ).body.data;
    await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(jpeg);
    detail = (await api("rider", "get", `/api/rides/${accepted._id}`)).body
      .data;
    expect(detail.driverDetails).toMatchObject({
      firstName: "Test",
      lastName: "Rider",
      verificationStatus: "approved",
      photoAvailable: true,
    });
    expect(detail.vehicle).toMatchObject({
      make: "Toyota",
      model: "Prius",
      color: "Blue",
      plateNumber: "PLATE1",
      verificationStatus: "approved",
    });
    expect(
      (await api("other", "get", `/api/rides/${accepted._id}`)).status,
    ).toBe(403);
    expect(
      (await api("other", "get", `/api/rides/${accepted._id}/driver-photo`))
        .status,
    ).toBe(403);
    expect(
      (await api("driver", "get", `/api/rides/${accepted._id}/driver-photo`))
        .status,
    ).toBe(403);
    const photo = await request(app)
      .get(`/api/rides/${accepted._id}/driver-photo`)
      .set("Authorization", `Bearer ${actors.rider.token}`)
      .buffer(true)
      .parse(binary);
    expect(photo.status).toBe(200);
    expect(photo.body).toEqual(jpeg);
  });

  it("keeps ride identification available for assigned rider through terminal state without expanding share DTO", async () => {
    const ride = await acceptedRide();
    await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(jpeg);
    for (const action of ["arriving", "arrived", "start", "complete"])
      expect(
        (await api("driver", "patch", `/api/rides/${ride._id}/${action}`))
          .status,
      ).toBe(200);
    const completed = (await api("rider", "get", `/api/rides/${ride._id}`)).body
      .data;
    expect(completed.status).toBe("completed");
    expect(completed.driverDetails.photoAvailable).toBe(true);
    expect(
      await Ride.exists({ _id: ride._id, status: "completed" }),
    ).toBeTruthy();
  });

  it("does not add private identification data to public share snapshots", async () => {
    const ride = await acceptedRide();
    await request(app)
      .put("/api/drivers/photo")
      .set("Authorization", `Bearer ${actors.driver.token}`)
      .set("Content-Type", "image/jpeg")
      .send(jpeg);
    const grant = await api(
      "rider",
      "post",
      `/api/rides/${ride._id}/share`,
      {},
    );
    expect(grant.status).toBe(201);
    const snapshot = await api(
      null,
      "get",
      `/api/shared-rides/${grant.body.data.token}`,
    );
    expect(snapshot.status).toBe(200);
    expect(snapshot.body.data.driver).toEqual({ firstName: "Test", rating: 0 });
    expect(snapshot.body.data.vehicle).toMatchObject({
      color: "Blue",
      plateNumber: "PLATE1",
    });
    expect(JSON.stringify(snapshot.body)).not.toContain("photoAvailable");
    expect(JSON.stringify(snapshot.body)).not.toContain("photoUrl");
    expect(JSON.stringify(snapshot.body)).not.toContain("lastName");
  });
});
