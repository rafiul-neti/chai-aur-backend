import { isValidObjectId, Types } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import { Video } from "../models/video.model.ts";
import type { IAddCommentPayLoad } from "../types/comment.types.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";
import { getPageLimitSkip } from "../utils/getPageLimitSkip.ts";

const addComment = catchAsync(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body as IAddCommentPayLoad;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "video reference is missing (ID)");
  }

  if (!content) {
    throw new ApiError(400, "commnet content is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const comment = await Comment.create({
    content,
    commenter: req.user?._id,
    video: video._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Comment added successfully", comment));
});

const getVideoComments = catchAsync(async (req, res) => {
  //TODO: get all comments for a video
  const { videoId } = req.params;
  const queries = req.query;

  if (!isValidObjectId(videoId)) {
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

const updateComment = catchAsync(async (req, res) => {
  // TODO: update a comment
});

const deleteComment = catchAsync(async (req, res) => {
  // TODO: delete a comment
});

export { addComment, deleteComment, getVideoComments, updateComment };
