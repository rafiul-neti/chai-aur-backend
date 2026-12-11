import { isValidObjectId } from "mongoose";
import { Tweet } from "../models/tweet.model.ts";
import { User } from "../models/user.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const createTweet = catchAsync(async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ApiError(400, "Tweet cannot be empty");
  }

  const { content } = req.body;
  if (!content.trim()) {
    throw new ApiError(400, "Tweet cannot be empty");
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
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user reference (ID)");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // check if the tweet owner requested for the tweets
  // if (user._id.toString() !== req.user?._id) {
  //   throw new ApiError(403, "Forbidden");
  // }

  const userTweets = await Tweet.find({ tweetOwner: user._id });

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Tweets retrieved successfully", userTweets),
    );
});

const updateTweet = catchAsync(async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ApiError(400, "Tweet content cannot be empty");
  }

  const { content } = req.body;
  const { tweetId } = req.params;

  if (!content.trim()) {
    throw new ApiError(400, "Tweet content cannot be empty");
  }

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet reference (ID)");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  if (tweet.tweetOwner.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const updatedTweet = await Tweet.findByIdAndUpdate(
    tweet._id,
    {
      $set: { content },
    },
    { returnDocument: "after" },
  );

  if (!updatedTweet) {
    throw new ApiError(500, "Failed to update the tweet");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Tweet updated successfully", updatedTweet),
    );
});

const deleteTweet = catchAsync(async (req, res) => {
  const { tweetId } = req.params;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet reference (ID)");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  if (tweet.tweetOwner.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const deletedTweet = await Tweet.findByIdAndDelete(tweet._id);
  if (!deletedTweet) {
    throw new ApiError(500, "Failed to delete the tweet.");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Tweet deleted successfully", deletedTweet),
    );
});

export { createTweet, deleteTweet, getUserTweets, updateTweet };
