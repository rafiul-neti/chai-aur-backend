import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.ts";
import { User } from "../models/user.model.ts";
import ApiError from "../utils/ApiError.ts";
import catchAsync from "../utils/catchAsync.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        email: string;
        username: string;
        avatarPublicId?: string;
        coverImagePublicId?: string;
        // role: user_role
      };
    }
  }
}

export const verifyJwt = catchAsync(async (req, _, next) => {
  try {
    const token =
      req.cookies?.accessToken || req.header("Authorization")?.split(" ")[1];

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }

    const verifyToken = jwt.verify(
      token,
      config.access_token_secret as string,
    ) as JwtPayload;

    const user = await User.findById(verifyToken._id).select(
      "-password -refreshToken",
    );

    if (!user) {
      throw new ApiError(401, "Invalid access token");
    }

    req.user = {
      _id: user._id.toString(),
      email: user.email,
      username: user.username,
      ...(user.avatarPublicId && { avatarPublicId: user.avatarPublicId }),
      ...(user.coverImagePublicId && {
        coverImagePublicId: user.coverImagePublicId,
      }),
    };

    next();
  } catch (error) {
    throw new ApiError(
      401,
      error instanceof Error ? error.message : "Invalid access token",
    );
  }
});
