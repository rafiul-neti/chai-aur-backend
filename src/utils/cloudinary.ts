import { unlink } from "node:fs/promises";
import { v2 as cloudinary } from "cloudinary";
import config from "../config/index.ts";

cloudinary.config({
  cloud_name: config.cloudinary_cloud_name,
  api_key: config.cloudinary_api_key,
  api_secret: config.cloudinary_api_secret,
});

const uploadOnCloudinary = async (
  localFilePath: string | undefined,
  resource_type?: "auto" | "image" | "video" | "raw",
) => {
  if (!localFilePath) {
    return null;
  }

  try {
    // Upload the locally stored file to Cloudinary.
    const cloudinaryResponse = await cloudinary.uploader.upload(localFilePath, {
      resource_type: resource_type ? resource_type : "auto",
    });

    console.log("File uploaded successfully to Cloudinary");

    // console.log(cloudinaryResponse)

    return cloudinaryResponse;
  } finally {
    // Remove the temporary local file after the upload attempt,
    // whether the upload succeeds or fails.
    try {
      await unlink(localFilePath);
    } catch (error) {
      console.error("Failed to remove temporary file:", error);
    }
  }
};

export default uploadOnCloudinary;
export const Cloudinary = cloudinary;
