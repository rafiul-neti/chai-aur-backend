import { Playlist } from "../models/playlist.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.js";

const createPlaylist = catchAsync(async (req, res) => {
  const { name, description } = req.body;

  if (!name.trim() || !description.trim()) {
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
  //TODO: get user playlists
});

const getPlaylistById = catchAsync(async (req, res) => {
  const { playlistId } = req.params;
  //TODO: get playlist by id
});

const addVideoToPlaylist = catchAsync(async (req, res) => {
  const { playlistId, videoId } = req.params;
});

const removeVideoFromPlaylist = catchAsync(async (req, res) => {
  const { playlistId, videoId } = req.params;
  // TODO: remove video from playlist
});

const deletePlaylist = catchAsync(async (req, res) => {
  const { playlistId } = req.params;
  // TODO: delete playlist
});

const updatePlaylist = catchAsync(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;
  //TODO: update playlist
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
