import catchAsync from "../utils/catchAsync.ts";


const createTweet = catchAsync(async (req, res) => {
  //TODO: create tweet
});

const getUserTweets = catchAsync(async (req, res) => {
  // TODO: get user tweets
});

const updateTweet = catchAsync(async (req, res) => {
  //TODO: update tweet
});

const deleteTweet = catchAsync(async (req, res) => {
  //TODO: delete tweet
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };