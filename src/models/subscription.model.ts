import { model, Schema, type Types } from "mongoose";

interface ISubscription {
  subscriber: Types.ObjectId;
  channel: Types.ObjectId;
}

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
