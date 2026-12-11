import { isValidObjectId, Types } from "mongoose";
import { Comment } from "../models/comment.model.ts";
import { Like } from "../models/like.model.ts";
import { Tweet } from "../models/tweet.model.ts";
import { Video } from "../models/video.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const toggleVideoLike = catchAsync(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "invalid video reference (ID)");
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
    throw new ApiError(400, "invalid tweet reference (ID)");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "tweet not found");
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

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "invalid tweet reference (ID)");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "tweet not found");
  }

  const filter = {
    tweet: tweet._id,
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
        "Tweet like action has done successfully",
        toggleLike,
      ),
    );
});

const getLikedVideos = catchAsync(async (req, res) => {
  const filter = {
    likedBy: req.user?._id,
    video: { $ne: null },
  };

  const likedVideos = await Like.find(filter);

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Retrieved all liked videos", likedVideos),
    );
});

export { getLikedVideos, toggleCommentLike, toggleTweetLike, toggleVideoLike };
