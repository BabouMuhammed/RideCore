import "dotenv/config";
import mongoose from "mongoose";
import { createHttpServer } from "./http-server.js";
import { connectDatabase } from "./config/db.js";
import { readFeatureSettings } from "./config/features.js";
import { readEnvironment } from "./config/env.js";
import { models } from "./models/index.js";
import { expireStaleRequests } from "./services/rides.js";
let server, io;
let startupStage = "environment validation";
function safeErrorText(value) {
  let text = String(value ?? "");
  text = text.replace(
    /mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi,
    "[redacted MongoDB connection string]",
  );
  for (const [name, secret] of Object.entries(process.env)) {
    if (
      secret &&
      secret.length >= 4 &&
      /SECRET|TOKEN|PASSWORD|URI|API_KEY/i.test(name)
    )
      text = text.split(secret).join("[redacted]");
  }
  return text;
}
async function shutdown(code = 0) {
  const deadline = setTimeout(() => process.exit(1), 10000).unref();
  if (io) await new Promise((resolve) => io.close(resolve));
  else if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  clearTimeout(deadline);
  process.exit(code);
}
try {
  const env = readEnvironment();
  startupStage = "MongoDB connection";
  await connectDatabase(env.MONGODB_URI);
  // Enforce conflict-prevention indexes before serving requests.
  for (const model of models) {
    startupStage = `database index initialization (${model.modelName})`;
    await model.init();
  }
  startupStage = "HTTP and Socket.IO initialization";
  ({ server, io } = createHttpServer({
    jwtSecret: env.JWT_SECRET,
    corsOrigin: env.CORS_ORIGIN,
    features: readFeatureSettings(env),
    runtimeMode: env.NODE_ENV,
    trustProxy: env.TRUST_PROXY,
  }));
  // Close ride requests that no driver accepted in time.
  const sweep = setInterval(() => {
    expireStaleRequests().catch(() => {
      console.error("Ride request expiry sweep failed");
    });
  }, 15000);
  sweep.unref();
  startupStage = "HTTP listener binding";
  server.listen(env.PORT, "0.0.0.0");
  server.once("listening", () => {
    console.log(`RIDE CORE API running on port ${env.PORT}`);
  });
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${env.PORT} is already in use. Stop the other backend instance before restarting.`,
      );
    } else if (error.code === "EACCES") {
      console.error(`Permission denied when binding to port ${env.PORT}.`);
    } else {
      console.error("HTTP server failed to start");
    }
    void shutdown(1);
  });
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
} catch (error) {
  const name = safeErrorText(error?.name || "Error");
  const message = safeErrorText(error?.message || String(error));
  const stack = safeErrorText(error?.stack || `${name}: ${message}`);
  console.error(
    `API startup failed during ${startupStage}: ${name}: ${message}`,
  );
  console.error(stack);
  await shutdown(1);
}
