import catchAsync from "../utils/catchAsync.ts";

const getVideoComments = catchAsync(async (req, res) => {
  //TODO: get all comments for a video
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;
});

const addComment = catchAsync(async (req, res) => {
  // TODO: add a comment to a video
});

const updateComment = catchAsync(async (req, res) => {
  // TODO: update a comment
});

const deleteComment = catchAsync(async (req, res) => {
  // TODO: delete a comment
});

export { addComment, deleteComment, getVideoComments, updateComment };
