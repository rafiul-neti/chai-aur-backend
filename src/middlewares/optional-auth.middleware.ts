import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.ts";
import { User } from "../models/user.model.ts";
import ApiError from "../utils/ApiError.ts";

export async function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token =
      req.cookies?.accessToken || req.header("Authorization")?.split(" ")[1];

    if (!token) {
      return next();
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
    };

    next();
  } catch (error) {
    throw new ApiError(
      401,
      error instanceof Error ? error.message : "Invalid access token",
    );
  }
}
