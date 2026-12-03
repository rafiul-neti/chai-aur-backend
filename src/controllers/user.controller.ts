import { User } from "../models/user.model.ts";
import type { UploadedFiles } from "../types/upload-files.types.ts";
import ApiError from "../utils/ApiError.ts";
import ApiResponse from "../utils/ApiResponse.ts";
import catchAsync from "../utils/catchAsync.ts";
import uploadOnCloudinary from "../utils/cloudinary.ts";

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

  const { fullName, email, username, password } = req.body;

  // console.log(req.files);

  if (
    [fullName, email, username, password].some((field) => field.trim() === "")
  ) {
    throw new ApiError(400, "fullname is required");
  }

  const existedUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists.");
  }

  const files = req.files as UploadedFiles | undefined;

  const avatarLocalPath = files?.avatar?.[0]?.path;
  const coverImageLocalPath = files?.coverImage?.[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  let coverImage = null;
  if (coverImageLocalPath) {
    coverImage = await uploadOnCloudinary(coverImageLocalPath);
  }

  const user = await User.create({
    fullName,
    avatar: avatar?.secure_url,
    coverImage: coverImage?.secure_url || "",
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
      new ApiResponse(200, true, "User registered successfully", createdUser),
    );
});

export { registerUserController };
