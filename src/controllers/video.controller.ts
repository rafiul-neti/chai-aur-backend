import {
  isValidObjectId,
  type QueryFilter,
  startSession,
  Types,
} from "mongoose";
import { User } from "../models/user.model.ts";
import { type IVideo, Video } from "../models/video.model.ts";
import type { UploadVideo } from "../types/upload-files.types.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";
import uploadOnCloudinary from "../utils/cloudinary.ts";
import { getPageLimitSkip } from "../utils/getPageLimitSkip.ts";

const publishAVideo = catchAsync(async (req, res) => {
  const { title, description } = req.body;
  const files = req.files as UploadVideo;

  if (title.trim() && !title) {
    throw new ApiError(400, "a video must have a title");
  }

  if (description.trim() && description.length > 1200) {
    throw new ApiError(400, "description can't be longer than 1200 characters");
  }

  const videoLocalPath = files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = files?.thumbnail?.[0]?.path;

  if (!videoLocalPath) {
    throw new ApiError(400, "Video is required");
  }

  const video = await uploadOnCloudinary(videoLocalPath, "video");
  if (!video) {
    throw new ApiError(500, "Something went wrong while uploading the video");
  }

  let thumbnail = null;
  if (thumbnailLocalPath) {
    thumbnail = await uploadOnCloudinary(thumbnailLocalPath);
  }

  const uploadVideo = await Video.create({
    title,
    description,
    ...(thumbnail && { thumbnail: thumbnail.secure_url }),
    videoFile: video.secure_url,
    duration: video.duration,
    owner: req.user?._id,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(201, true, "Video uploaded successfully", uploadVideo),
    );
});

const getAllVideos = catchAsync(async (req, res) => {
  const { query, sortBy, sortType, userId, ...queries } = req.query;

  const page =
    queries.page && typeof queries.page === "string" ? queries.page : "1";
  const limit =
    queries.limit && typeof queries.limit === "string" ? queries.limit : "1";

  const { limitNum, skip } = getPageLimitSkip(page, limit);

  const filter: QueryFilter<IVideo> = {
    owner: new Types.ObjectId(String(req.user?._id)),
  };
  const sortOptions: Record<string, 1 | -1> = {};

  if (query && typeof query === "string") {
    filter.$or = [
      { title: { $regex: query.trim(), $options: "i" } },
      { description: { $regex: query.trim(), $options: "i" } },
    ];
  }

  if (sortBy && typeof sortBy === "string") {
    if (sortType && (sortType === "asc" || sortType === "desc")) {
      sortOptions[sortBy] = sortType === "asc" ? 1 : -1;
    }
  }

  const [videos, total] = await Promise.all([
    Video.find(filter).sort(sortOptions).skip(skip).limit(limitNum),
    Video.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, true, "All videos retrieved successfully", videos, {
      total,
      limit: limitNum,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limitNum),
    }),
  );
});

const getVideoById = catchAsync(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(400, "Invalid video reference.");
  }

  const video = await Video.findById(new Types.ObjectId(String(videoId)));

  if (!video) {
    throw new ApiError(500, "Error while fetching the video");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, true, "video fetched successfully", video));
});

const recordVideoView = catchAsync(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "invalid video reference (ID)");
  }

  let increaseVideoViewCount = null;

  if (req.user?._id) {
    if (!isValidObjectId(req.user._id)) {
      throw new ApiError(400, "invalid user reference (ID)");
    }

    // start a session to create a MongoDB transaction
    const session = await startSession(); // startSession() is imported from 'mongoose'

    try {
      await session.withTransaction(async () => {
        const user = await User.findOneAndUpdate(
          {
            _id: new Types.ObjectId(String(req.user?._id)),
            watchHistory: { $ne: new Types.ObjectId(String(videoId)) },
          },

          /*
          * The logic above means:         
          - Find the user by their ID.
          - Only match the user if the requested video ID isn't already in their watchHistory.

          * it will help to prevent the view count from increasing if a user has already watched the video
          */

          { $addToSet: { watchHistory: videoId } },
          { session },
        );

        if (!user) {
          // returning the video with old view count if the user has lready watched it
          increaseVideoViewCount =
            await Video.findById(videoId).session(session);
        }

        if (user) {
          // increasing the view count only if the user is watching it for the first time
          increaseVideoViewCount = await Video.findByIdAndUpdate(
            videoId,
            { $inc: { views: 1 } },
            { session, returnDocument: "after" },
          );
        }
      });
    } catch (error) {
      console.error("error while recording video view: ", error);
      throw new ApiError(500, "Failed to record video view");
    } finally {
      // end the session
      await session.endSession();
    }
  } else {
    increaseVideoViewCount = await Video.findByIdAndUpdate(
      videoId,
      { $inc: { views: 1 } },
      { returnDocument: "after" },
    );
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "updated video view count successfully",
        increaseVideoViewCount,
      ),
    );
});

const updateVideo = catchAsync(async (req, res) => {
  const { videoId } = req.params;
  //TODO: update video details like title, description, thumbnail
});

const deleteVideo = catchAsync(async (req, res) => {
  const { videoId } = req.params;
  //TODO: delete video
});

const togglePublishStatus = catchAsync(async (req, res) => {
  const { videoId } = req.params;
});

export {
  deleteVideo,
  getAllVideos,
  getVideoById,
  publishAVideo,
  recordVideoView,
  togglePublishStatus,
  updateVideo,
};
