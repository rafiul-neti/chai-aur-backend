import { Tweet } from "../models/tweet.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const createTweet = catchAsync(async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ApiError(400, "Tweet can't be empty");
  }

  const { content } = req.body;
  if (!content.trim()) {
    throw new ApiError(400, "Tweet can't be empty");
  }

  const createdTweet = await Tweet.create({
    content,
    tweetOwner: req.user?._id,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Tweet created successfully", createdTweet),
    );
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

export { createTweet, deleteTweet, getUserTweets, updateTweet };
