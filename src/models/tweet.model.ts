import { model, Schema } from "mongoose";
import type { ITweet } from "../types/model.types.ts";

const tweetSchema = new Schema<ITweet>(
  {
    content: { type: String, required: true },
    tweetOwner: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const Tweet = model("Tweet", tweetSchema);
