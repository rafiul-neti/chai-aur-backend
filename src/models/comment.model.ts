import { model, Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import type { IComment } from "../types/model.types.ts";

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true },
    commenter: { type: Schema.Types.ObjectId, ref: "User" },
    video: { type: Schema.Types.ObjectId, ref: "Video" },
  },
  { timestamps: true },
);

commentSchema.plugin(mongooseAggregatePaginate);

export const Comment = model("Comment", commentSchema);
