import { model, Schema, type Types } from "mongoose";

interface ITweet {
  content: string;
  tweetOwner: Types.ObjectId;
}

const tweetSchema = new Schema<ITweet>(
  {
    content: { type: String, required: true },
    tweetOwner: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const Tweet = model("Tweet", tweetSchema);
