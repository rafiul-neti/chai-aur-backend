import { model, Schema } from "mongoose";
import type { ILike } from "../types/model.types.ts";



const likeSchema = new Schema<ILike>(
  {
    video: { type: Schema.Types.ObjectId, ref: "Video" },
    comment: { type: Schema.Types.ObjectId, ref: "Comment" },
    tweet: { type: Schema.Types.ObjectId, ref: "Tweet" },
    likedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const Like = model("Like", likeSchema);
