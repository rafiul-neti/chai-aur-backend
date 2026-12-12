import { isValidObjectId, type PipelineStage, Types } from "mongoose";
import { User } from "../models/user.model";
import { Video } from "../models/video.model";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import catchAsync from "../utils/catchAsync";

const getChannelStats = catchAsync(async (req, res) => {
  const pipeline: PipelineStage[] = [
    {
      $match: { _id: new Types.ObjectId(req.user?._id) },
    },
    {
      // total subscribers
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        // total videos
        from: "videos",
        localField: "_id",
        foreignField: "owner",
        as: "videos",
        pipeline: [
          {
            $lookup: {
              // total likes
              from: "likes",
              localField: "_id",
              foreignField: "video",
              as: "likes",
            },
          },
        ],
      },
    },
    {
      $addFields: {
        totalVideos: {
          $size: "$videos",
        },
        totalSubscribers: { $size: "$subscribers" },
        totalViews: {
          $sum: "$videos.views",
        },
        totalVideoLikes: {
          $sum: {
            $map: {
              input: "$videos",
              as: "video",
              in: { $size: "$$video.likes" },
            },
          },
        },
      },
    },
    {
      $project: {
        _id: 1,
        username: 1,
        email: 1,
        fullName: 1,
        avatar: 1,
        coverImage: 1,
        totalVideos: 1,
        totalVideoLikes: 1,
        totalSubscribers: 1,
        totalViews: 1,
      },
    },
  ];

  const channelStats = await User.aggregate(pipeline);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Channel stats retrieved successfully",
        channelStats,
      ),
    );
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

  const videos = await Video.find({ owner: channel._id }).select(
    "-videoFilePublicId -thumbnailPublicId",
  );

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Videos retrieved successfully", videos));
});

export { getChannelStats, getChannelVideos };
