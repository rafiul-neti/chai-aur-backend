
import { unlink } from "node:fs/promises";
import { v2 as cloudinary } from "cloudinary";
import config from "../config/index.ts";

cloudinary.config({
  cloud_name: config.cloudinary_cloud_name,
  api_key: config.cloudinary_api_key,
  api_secret: config.cloudinary_api_secret,
});

const uploadOnCloudinary = async (localFilePath: string | undefined) => {
  if (!localFilePath) {
    return null;
  }

  try {
    // Upload the locally stored file to Cloudinary.
    const cloudinaryResponse = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    console.log("File uploaded successfully to Cloudinary");

    return cloudinaryResponse;
  } finally {
    // Remove the temporary local file after the upload attempt,
    // whether the upload succeeds or fails.
    try {
      console.log(`finally I get a chance to run`)
    } catch (error) {
      await unlink(localFilePath);
      console.error("Failed to remove temporary file:", error);
    }
  }
};

export default uploadOnCloudinary;
