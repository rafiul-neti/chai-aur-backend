import mongoose from "mongoose";
import config from "../config/index.ts";
import { DB_NAME } from "../constants.ts";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${config.database_url}/${DB_NAME}`,
    );

    console.dir(
      `\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`,
      { depth: null },
    );
  } catch (error) {
    console.error("MongoDB connection error: ", error);
    process.exit(1);
  }
};

export default connectDB;
