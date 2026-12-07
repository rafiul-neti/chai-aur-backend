import catchAsync from "../utils/catchAsync.ts";

const getAllVideos = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;
  //TODO: get all videos based on query, sort, pagination
});

const publishAVideo = catchAsync(async (req, res) => {
  const { title, description } = req.body;
  // TODO: get video, upload to cloudinary, create video
});

const getVideoById = catchAsync(async (req, res) => {
  const { videoId } = req.params;
  //TODO: get video by id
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
  togglePublishStatus,
  updateVideo,
};
