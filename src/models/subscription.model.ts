import { model, Schema } from "mongoose";
import type { ISubscription } from "../types/model.types.ts";


const subscriptionSchema = new Schema<ISubscription>(
  {
    subscriber: {
      type: Schema.Types.ObjectId, // one who is subscribing
      ref: "User",
    },
    channel: {
      type: Schema.Types.ObjectId, // one to whom the 'subscriber' is subscribing
      ref: "User",
    },
  },
  { timestamps: true },
);

export const Subscription = model("Subscription", subscriptionSchema);
