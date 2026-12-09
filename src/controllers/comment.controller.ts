import { Types } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import ApiError from "../utils/ApiError.ts";
import catchAsync from "../utils/catchAsync.ts";
import { getPageLimitSkip } from "../utils/getPageLimitSkip.ts";

const getVideoComments = catchAsync(async (req, res) => {
  //TODO: get all comments for a video
  const { videoId } = req.params;
  const queries = req.query;

  if (!videoId) {
    throw new ApiError(400, "video reference is missing");
  }

  const page =
    queries.page && typeof queries.page === "string" ? queries.page : "1";
  const limit =
    queries.limit && typeof queries.limit === "string" ? queries.limit : "1";

  const { limitNum, skip } = getPageLimitSkip(page, limit);

  const comments = await Comment.find({
    _id: new Types.ObjectId(String(videoId)),
  })
    .skip(skip)
    .limit(limitNum);

  console.log(comments);

  res.send("test korar pore asol ta patahbo");
});

const addComment = catchAsync(async (req, res) => {
  // TODO: add a comment to a video
});

const updateComment = catchAsync(async (req, res) => {
  // TODO: update a comment
});

const deleteComment = catchAsync(async (req, res) => {
  // TODO: delete a comment
});

export { addComment, deleteComment, getVideoComments, updateComment };
