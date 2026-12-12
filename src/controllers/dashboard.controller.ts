import { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.ts";
import { Video } from "../models/video.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const getChannelStats = catchAsync(async (req, res) => {
  // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
});

const getChannelVideos = catchAsync(async (req, res) => {
  const channelId = req.user?._id;
  if (!channelId) {
    throw new ApiError(400, "Invalid request");
  }

  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channel reference (ID)");
  }

  const channel = await User.findById(channelId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  const videos = await Video.find({ owner: channel._id });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Videos retrieved successfully", videos));
});

export { getChannelStats, getChannelVideos };
