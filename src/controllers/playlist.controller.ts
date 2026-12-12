import { isValidObjectId, Types } from "mongoose";
import { Playlist } from "../models/playlist.model";
import { User } from "../models/user.model";
import { Video } from "../models/video.model";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import catchAsync from "../utils/catchAsync";

const createPlaylist = catchAsync(async (req, res) => {
  const { name, description } = (req.body ?? {}) as {
    name?: string;
    description?: string;
  };

  if (!name?.trim() || !description?.trim()) {
    throw new ApiError(400, "Name and Description are required");
  }

  const createdPlaylist = await Playlist.create({
    name,
    description,
    playlistCreator: req.user?._id,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Playlist created successfully",
        createdPlaylist,
      ),
    );
});

const getUserPlaylists = catchAsync(async (req, res) => {
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user reference (ID)");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const playlists = await Playlist.find({ playlistCreator: user._id });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Playlists retrieved successfully.",
        playlists,
      ),
    );
});

const getPlaylistById = catchAsync(async (req, res) => {
  const { playlistId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist reference (ID)");
  }

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.playlistCreator.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Playlist retrieved successfully", playlist),
    );
});

const addVideoToPlaylist = catchAsync(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!(isValidObjectId(playlistId) && isValidObjectId(videoId))) {
    throw new ApiError(400, "Invalid playlist or video reference (ID)");
  }

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  if (playlist.playlistCreator.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const addedVideo = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $addToSet: { videos: new Types.ObjectId(String(videoId)) },
    },
    { returnDocument: "after" },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Video added to the playlist successfully",
        addedVideo,
      ),
    );
});

const removeVideoFromPlaylist = catchAsync(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!(isValidObjectId(playlistId) && isValidObjectId(videoId))) {
    throw new ApiError(400, "Invalid playlist or video reference (ID)");
  }

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  if (playlist.playlistCreator.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  if (
    !playlist.videos.some((id) =>
      id.equals(new Types.ObjectId(String(videoId))),
    )
  ) {
    throw new ApiError(404, "Video not found in the Playlist");
  }

  const removedVideo = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $pull: { videos: new Types.ObjectId(String(videoId)) },
    },
    { returnDocument: "after" },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Video removed from the playlist successfully",
        removedVideo,
      ),
    );
});

const deletePlaylist = catchAsync(async (req, res) => {
  const { playlistId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist reference (ID)");
  }

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.playlistCreator.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const deletedPlaylist = await Playlist.findByIdAndDelete(playlist._id);

  if (!deletedPlaylist) {
    throw new ApiError(500, "error while deleting the playlist");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Playlist deleted successfully",
        deletedPlaylist,
      ),
    );
});

const updatePlaylist = catchAsync(async (req, res) => {
  const { playlistId } = req.params;

  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ApiError(400, "Name or Description is required");
  }

  const { name, description } = req.body;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist reference (ID)");
  }

  if (!(name?.trim() || description?.trim())) {
    throw new ApiError(400, "Name or Description is required");
  }

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) {
    throw new ApiError(404, "Playlist not found");
  }

  if (playlist.playlistCreator.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const updatedPlaylist = await Playlist.findByIdAndUpdate(
    playlist._id,
    {
      $set: {
        ...(name && { name }),
        ...(description && { description }),
      },
    },
    { returnDocument: "after" },
  );

  if (!updatedPlaylist) {
    throw new ApiError(500, "Failed to update the video");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Playlist updated successfully",
        updatedPlaylist,
      ),
    );
});

export {
  addVideoToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylistById,
  getUserPlaylists,
  removeVideoFromPlaylist,
  updatePlaylist,
};
