import { isValidObjectId, Types } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import { Like } from "../models/like.model.ts";
import { Video } from "../models/video.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const toggleVideoLike = catchAsync(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "invalid video refeence (ID)");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const filter = {
    video: video._id,
    likedBy: new Types.ObjectId(req.user?._id),
  };

  let toggleLike = await Like.findOneAndDelete(filter);

  if (!toggleLike) {
    toggleLike = await Like.create(filter);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Video like action has done successfully",
        toggleLike,
      ),
    );
});

const toggleCommentLike = catchAsync(async (req, res) => {
  const { commentId } = req.params;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "invalid video refeence (ID)");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Video not found");
  }

  const filter = {
    comment: comment._id,
    likedBy: new Types.ObjectId(req.user?._id),
  };

  let toggleLike = await Like.findOneAndDelete(filter);

  if (!toggleLike) {
    toggleLike = await Like.create(filter);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Comment like action has done successfully",
        toggleLike,
      ),
    );
});

const toggleTweetLike = catchAsync(async (req, res) => {
  const { tweetId } = req.params;
  //TODO: toggle like on tweet
});

const getLikedVideos = catchAsync(async (req, res) => {
  //TODO: get all liked videos
});

export { getLikedVideos, toggleCommentLike, toggleTweetLike, toggleVideoLike };
