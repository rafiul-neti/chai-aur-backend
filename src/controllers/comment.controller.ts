import { isValidObjectId, type QueryFilter } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import { Video } from "../models/video.model.ts";
import type { ICommentPayLoad } from "../types/comment.types.ts";
import type { IComment } from "../types/model.types.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";
import { getPageLimitSkip } from "../utils/getPageLimitSkip.ts";

const addComment = catchAsync(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body as ICommentPayLoad;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "video reference is missing (ID)");
  }

  if (content.trim() && !content) {
    throw new ApiError(400, "commnet content is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const comment = await Comment.create({
    content: content.trim(),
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
  const { commentId } = req.params;
  const { content } = req.body as ICommentPayLoad;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment reference (ID)");
  }

  if (!content.trim()) {
    throw new ApiError(400, "comment cannot be empty");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.commenter.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  if (comment.content === content) {
    throw new ApiError(400, "comment is already up to date");
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    comment._id,
    {
      $set: { content },
    },
    { returnDocument: "after" },
  );

  if (!updatedComment) {
    throw new ApiError(500, "error while updating comment");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "commnet updated successfully",
        updatedComment,
      ),
    );
});

const deleteComment = catchAsync(async (req, res) => {
  // TODO: delete a comment
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid comment reference (ID)");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  if (comment.commenter.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const deletedComment = await Comment.findByIdAndDelete(comment._id);

  if (!deletedComment) {
    throw new ApiError(500, "error while deleting the comment");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "comment deleted successfully",
        deletedComment,
      ),
    );
});

export { addComment, deleteComment, getVideoComments, updateComment };
