import { model, Schema } from "mongoose";
import type { IPlaylist } from "../types/model.types.ts";

const playlistSchema = new Schema<IPlaylist>(
  {
    name: {
      type: String,
      required: true,
    },
    description: { type: String, required: true },
    videos: [
      {
        type: Schema.Types.ObjectId,
        ref: "Video",
      },
    ],
    playlistCreator: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

export const Playlist = model("Playlist", playlistSchema);
