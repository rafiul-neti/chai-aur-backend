import { isValidObjectId, Types } from "mongoose";
import { Subscription } from "../models/subscription.model.ts";
import { User } from "../models/user.model.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";

const toggleSubscription = catchAsync(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "invalid channel reference (ID)");
  }

  const channel = await User.findById(channelId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  const filter = {
    subscriber: new Types.ObjectId(req.user?._id),
    channel: channel._id,
  };

  let subscription = await Subscription.findOneAndDelete(filter);

  if (!subscription) {
    subscription = await Subscription.create(filter);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Channel subscribed successfully",
        subscription,
      ),
    );
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = catchAsync(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "invalid channel reference (ID)");
  }

  const channel = await User.findById(channelId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  if (channel._id.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const subscribers = await Subscription.find({ channel: channelId });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Subscribers retrieved", subscribers));
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = catchAsync(async (req, res) => {
  const { subscriberId } = req.params;

  if (!isValidObjectId(subscriberId)) {
    throw new ApiError(400, "invalid subscriber reference (ID)");
  }

  const user = await User.findById(subscriberId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user._id.toString() !== req.user?._id) {
    throw new ApiError(403, "Forbidden");
  }

  const channels = await Subscription.find({ subscriber: subscriberId });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Channels retrieved", channels));
});

export { getSubscribedChannels, getUserChannelSubscribers, toggleSubscription };
