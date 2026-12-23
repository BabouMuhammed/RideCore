import mongoose from "mongoose";
import { DriverProfile, Ride } from "../models/index.js";
import { requireThat } from "../utils/errors.js";

export const maxDriverPhotoBytes = 5 * 1024 * 1024;
const bucketName = "driverPhotos";
const mimeBySignature = [
  {
    mime: "image/jpeg",
    matches: (bytes) =>
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff,
  },
  {
    mime: "image/png",
    matches: (bytes) =>
      bytes.length >= 8 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  {
    mime: "image/webp",
    matches: (bytes) =>
      bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP",
  },
];

function bucket() {
  requireThat(mongoose.connection.db, 503, "Image storage unavailable");
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName,
  });
}

export function verifiedImageType(bytes, declaredType) {
  const match = mimeBySignature.find((candidate) => candidate.matches(bytes));
  requireThat(
    match && match.mime === declaredType,
    400,
    "Unsupported image file",
  );
  return match.mime;
}

export async function saveDriverPhoto(userId, bytes, contentType) {
  requireThat(
    bytes.length > 0 && bytes.length <= maxDriverPhotoBytes,
    413,
    "Photo must be 5 MB or smaller",
  );
  verifiedImageType(bytes, contentType);
  const profile = await DriverProfile.findOne({ user: userId }).select(
    "+photoFileId",
  );
  requireThat(profile, 404, "Driver profile not found");
  const store = bucket();
  const upload = store.openUploadStream(`driver-${userId}`, {
    metadata: { owner: String(userId), contentType },
  });
  await new Promise((resolve, reject) => {
    upload.once("error", reject);
    upload.once("finish", resolve);
    upload.end(bytes);
  });
  const previous = profile.photoFileId;
  try {
    await DriverProfile.updateOne(
      { _id: profile._id },
      { photoFileId: upload.id },
    );
  } catch (error) {
    await store.delete(upload.id).catch(() => undefined);
    throw error;
  }
  if (previous) await store.delete(previous).catch(() => undefined);
  return { photoAvailable: true };
}

async function photoForProfile(profile) {
  requireThat(profile?.photoFileId, 404, "Driver photo unavailable");
  const file = await bucket().find({ _id: profile.photoFileId }).next();
  requireThat(file, 404, "Driver photo unavailable");
  requireThat(
    ["image/jpeg", "image/png", "image/webp"].includes(
      file.metadata?.contentType,
    ),
    404,
    "Driver photo unavailable",
  );
  return {
    file: {
      _id: file._id,
      length: file.length,
      contentType: file.metadata.contentType,
    },
    stream: bucket().openDownloadStream(file._id),
  };
}

export async function ownDriverPhoto(userId) {
  const profile = await DriverProfile.findOne({ user: userId }).select(
    "+photoFileId",
  );
  return photoForProfile(profile);
}

export async function assignedRideDriverPhoto(rideId, rider) {
  const ride = await Ride.findById(rideId).select("rider driver");
  requireThat(ride, 404, "Ride not found");
  requireThat(
    rider.role === "rider" &&
      String(ride.rider) === String(rider._id) &&
      ride.driver,
    403,
    "Assigned ride required",
  );
  const profile = await DriverProfile.findOne({ user: ride.driver }).select(
    "+photoFileId",
  );
  return photoForProfile(profile);
}
