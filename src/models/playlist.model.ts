import { model, Schema, type Types } from "mongoose";

interface IPlaylist {
  name: string;
  description: string;
  videos: Types.ObjectId[];
  playlistCreator: Types.ObjectId;
}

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
