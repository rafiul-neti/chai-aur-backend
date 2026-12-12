import jwt, { type JwtPayload } from "jsonwebtoken";
import { type PipelineStage, Types } from "mongoose";
import config from "../config/index";
import { cookiesOptions } from "../constants";
import { User } from "../models/user.model";
import type { UploadedFilesWhileRegistering } from "../types/upload-files.types.ts";
import type {
  IChangeCurrentPasswordPayload,
  ILoginUserPayload,
  IRegisterUserPayload,
  IUpdateAccountDetailsPayload,
} from "../types/user.types.ts";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import catchAsync from "../utils/catchAsync";
import uploadOnCloudinary, { Cloudinary } from "../utils/cloudinary";

const generateAccessAndRefreshTokens = async (userId: string) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new ApiError(
      500,
      "Something went wrong while generating access and refresh tokens",
    );
  }
};

const registerUserController = catchAsync(async (req, res) => {
  // get user details from client
  // validation
  // check if user already exists: username/email
  // check for images, check for avatar
  // upload them to cloudinary
  // create user object - create entry in DB
  // remove password and refreshToken fields from response
  // check for user creation
  // return response

  const { fullName, email, username, password }: IRegisterUserPayload =
    (req.body ?? {}) as IRegisterUserPayload;

  // console.log(req.files);

  if (
    !fullName?.trim() ||
    !email?.trim() ||
    !username?.trim() ||
    !password?.trim()
  ) {
    throw new ApiError(
      400,
      "fullname, email, username, or password is required",
    );
  }

  const existedUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists.");
  }

  const files = req.files as UploadedFilesWhileRegistering | undefined;

  const avatarLocalPath = files?.avatar?.[0]?.path;
  const coverImageLocalPath = files?.coverImage?.[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  const coverImage = coverImageLocalPath
    ? await uploadOnCloudinary(coverImageLocalPath)
    : null;

  const user = await User.create({
    fullName,
    ...(avatar && {
      avatar: avatar.secure_url,
      avatarPublicId: avatar.public_id,
    }),
    ...(coverImage && {
      coverImage: coverImage?.secure_url,
      coverImagePublicId: coverImage.public_id,
    }),
    username: username.toLowerCase(),
    email,
    password,
  });

  const createdUser = await User.findById(user._id).select(
    // excluding the password and refreshToken fields from the response
    "-password -refreshToken",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user.");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(201, true, "User registered successfully", createdUser),
    );
});

const loginUserController = catchAsync(async (req, res) => {
  // extract data from req.body (username/email, password)
  // find the user with the email or username
  // password check
  // access and refresh token
  // send those tokens in cookie

  const { password, email, username }: ILoginUserPayload = (req.body ??
    {}) as ILoginUserPayload;

  if (!(email || username) || !password) {
    throw new ApiError(400, "username or email and password is required");
  }

  const existingUser = await User.findOne({
    // find the user based on the data user sent (either email or username)
    $or: [{ username }, { email }],
  });

  if (!existingUser) {
    throw new ApiError(404, "user does not exist");
  }

  const isPasswordValid = await existingUser.isPasswordCorrect(password);
  // The User, created by mongoose in the user.model.ts. Here, in this point, it has no access to the custom methods (isPasswordCorrect is one of them) I declared while creating the model in the user.model.ts

  if (!isPasswordValid) {
    throw new ApiError(401, "invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    existingUser._id.toString(),
  );

  const loggedInUser = await User.findById(existingUser._id).select(
    "_id username email",
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookiesOptions)
    .cookie("refreshToken", refreshToken, cookiesOptions)
    .json(
      new ApiResponse(200, true, "user logged in successfully", {
        user: loggedInUser,
        accessToken,
        refreshToken,
      }),
    );
});

const logoutUserController = catchAsync(async (req, res) => {
  // biome-ignore lint/style/noNonNullAssertion: <in this point, request must have a user object>
  const { _id } = req.user!;

  await User.findByIdAndUpdate(
    _id,
    {
      $unset: {
        refreshToken: 1, // removes the field from the document
      },
    },
    { returnDocument: "after" },
  );

  return res
    .status(200)
    .clearCookie("accessToken", cookiesOptions)
    .clearCookie("refreshToken", cookiesOptions)
    .json(new ApiResponse(200, true, "User logged out", null));
});

const refreshAccessTokenController = catchAsync(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken ?? req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized request");
  }

  const decodedToken = jwt.verify(
    incomingRefreshToken,
    config.refresh_token_secret as string,
  ) as JwtPayload;

  const user = await User.findById(decodedToken?._id);

  if (!user) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (incomingRefreshToken !== user?.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or used");
  }

  const { accessToken, refreshToken: newRefreshToken } =
    await generateAccessAndRefreshTokens(user._id.toString());

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookiesOptions)
    .cookie("refreshToken", newRefreshToken, cookiesOptions)
    .json(
      new ApiResponse(200, true, "Access token refreshed", {
        accessToken,
        refreshToken: newRefreshToken,
      }),
    );
});

const changeCurrentPassword = catchAsync(async (req, res) => {
  const { newPassword, oldPassword } = (req.body ??
    {}) as IChangeCurrentPasswordPayload;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "old and new password are required");
  }

  const user = await User.findById(req.user?._id);
  if (!user) {
    throw new ApiError(400, "Couldn't find the user. Please login again.");
  }

  const ispasswordCorrect = await user?.isPasswordCorrect(oldPassword);

  if (!ispasswordCorrect) {
    throw new ApiError(400, "Invalid old passsword");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Password changed successfully", {}));
});

const getCurrentUserController = catchAsync(async (req, res) => {
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Current user retrieved successfully",
        req.user,
      ),
    );
});

const updateAccountDetailsController = catchAsync(async (req, res) => {
  const { email, fullName } = (req.body ??
    {}) as IUpdateAccountDetailsPayload;

  if (!email || !fullName) {
    throw new ApiError(400, "Full name or email is required.");
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        fullName,
        email,
      },
    },
    { returnDocument: "after" },
  ).select("-password");

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Account details updated successfully", user),
    );
});

const updateUserAvatarContoller = catchAsync(async (req, res) => {
  const avatarLocalPath = req.file?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is missing");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);

  if (!avatar) {
    throw new ApiError(500, "Error while uploading on cloudinary.");
  }

  const updateAvatar = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: { avatar: avatar.secure_url, avatarPublicId: avatar.public_id },
    },
    { returnDocument: "after" },
  ).select("-password");

  if (req.user?.avatarPublicId) {
    Cloudinary.uploader.destroy(req.user?.avatarPublicId); // didn't use 'await' so the user can get an immidiate response
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Updated avatar successfully", updateAvatar),
    );
});

const updateUserCoverImageContoller = catchAsync(async (req, res) => {
  const coverImageLocalPath = req.file?.path;

  if (!coverImageLocalPath) {
    throw new ApiError(400, "Cover image file is missing");
  }

  const coverImage = await uploadOnCloudinary(coverImageLocalPath);

  if (!coverImage?.secure_url) {
    throw new ApiError(500, "Error while uploading on cloudinary.");
  }

  const updateCoverImage = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        coverImage: coverImage.secure_url,
        coverImagePublicId: coverImage.public_id,
      },
    },
    { returnDocument: "after" },
  ).select("-password");

  if (req.user?.coverImagePublicId) {
    Cloudinary.uploader.destroy(req.user.coverImagePublicId);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Cover image updated successfully",
        updateCoverImage,
      ),
    );
});

const getUserChannelProfileController = catchAsync(async (req, res) => {
  const { username } = req.params;

  if (typeof username !== "string" || !username.trim()) {
    throw new ApiError(400, "username is missing");
  }

  const viewerId = req.user?._id
    ? new Types.ObjectId(String(req.user._id))
    : null;

  const pipeline: PipelineStage[] = [
    {
      $match: { username: username.trim().toLowerCase() },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subcribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers",
        },
        channelsSubscribedToCount: {
          $size: "$subcribedTo",
        },
        isSubscribed: {
          $in: [viewerId, "$subscribers.subscriber"],
        },
      },
    },
    {
      $project: {
        fullName: 1,
        username: 1,
        subscribersCount: 1,
        channelsSubscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        coverImage: 1,
        email: 1,
        createdAt: 1,
      },
    },
  ];

  const channel = await User.aggregate(pipeline);

  // console.log(channel);

  if (!channel?.length) {
    throw new ApiError(404, "channel does not exist");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "user channel fetched successfully",
        channel[0],
      ),
    );
});

const getWatchHistoryController = catchAsync(async (req, res) => {
  const pipeline: PipelineStage[] = [
    {
      $match: {
        _id: new Types.ObjectId(req.user?._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullName: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ];

  const user = await User.aggregate(pipeline);

  if (!user?.length) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "watch history fetched successfully",
        user[0].watchHistory,
      ),
    );
});

export {
  changeCurrentPassword,
  getCurrentUserController,
  getUserChannelProfileController,
  getWatchHistoryController,
  loginUserController,
  logoutUserController,
  refreshAccessTokenController,
  registerUserController,
  updateAccountDetailsController,
  updateUserAvatarContoller,
  updateUserCoverImageContoller,
};
