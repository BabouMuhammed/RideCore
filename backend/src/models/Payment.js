import { Schema, model } from "mongoose";
import { ref, options } from "./shared.js";
const paymentSchema = new Schema(
  {
    ride: ref("Ride"),
    // The deployed collection uses this partial unique index. Keep new
    // records in the indexed set so only one active payment exists per ride.
    activeAttempt: { type: Boolean, default: true, select: false },
    rider: ref("User"),
    driver: ref("User"),
    currency: { type: String, enum: ["GMD", "GBP"] },
    amount: { type: Number, min: 0, required: true },
    method: { type: String, enum: ["cash", "mock_wallet"], required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    transactionReference: { type: String, unique: true, required: true },
    paidAt: Date,
  },
  options,
);
paymentSchema.set("toJSON", {
  ...options.toJSON,
  transform(doc, ret) {
    options.toJSON.transform(doc, ret);
    delete ret.activeAttempt;
    return ret;
  },
});
paymentSchema.index(
  { ride: 1 },
  { unique: true, partialFilterExpression: { activeAttempt: true } },
);
export const Payment = model("Payment", paymentSchema);
