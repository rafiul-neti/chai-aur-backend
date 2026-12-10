import { isValidObjectId, type QueryFilter, Types } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import { Video } from "../models/video.model.ts";
import type { IAddCommentPayLoad } from "../types/comment.types.ts";
import type { IComment } from "../types/model.types.ts";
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
  const { videoId } = req.params;
  const queries = req.query;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "video reference is missing");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "video not found");
  }

  if (video.owner.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden access");
  }

  const page =
    queries.page && typeof queries.page === "string" ? queries.page : "1";
  const limit =
    queries.limit && typeof queries.limit === "string" ? queries.limit : "1";

  const { limitNum, skip } = getPageLimitSkip(page, limit);

  const filter: QueryFilter<IComment> = {
    video: video._id,
  };

  const [comments, total] = await Promise.all([
    Comment.find(filter).skip(skip).limit(limitNum),
    Comment.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, true, "comments retrieved successfully", comments, {
      total,
      limit: limitNum,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limitNum),
    }),
  );
});

const updateComment = catchAsync(async (req, res) => {
  // TODO: update a comment
});

const deleteComment = catchAsync(async (req, res) => {
  // TODO: delete a comment
});

export { addComment, deleteComment, getVideoComments, updateComment };
