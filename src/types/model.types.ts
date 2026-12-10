import type { Types } from "mongoose";

export interface IComment {
  content: string;
  video: Types.ObjectId;
  commenter: Types.ObjectId;
}

export interface ILike {
  video: Types.ObjectId;
  comment: Types.ObjectId;
  tweet: Types.ObjectId;
  likedBy: Types.ObjectId;
}

export interface IPlaylist {
  name: string;
  description: string;
  videos: Types.ObjectId[];
  playlistCreator: Types.ObjectId;
}

export interface ISubscription {
  subscriber: Types.ObjectId;
  channel: Types.ObjectId;
}

export interface ITweet {
  content: string;
  tweetOwner: Types.ObjectId;
}

export interface IUser {
  username: string;
  email: string;
  fullName: string;
  avatar?: string;
  avatarPublicId?: string;
  coverImage?: string;
  coverImagePublicId?: string;
  password: string;
  watchHistory: Types.ObjectId[];
  refreshToken: string;
}

export interface IVideo {
  videoFile: string;
  videoFilePublicId: string;
  thumbnail: string;
  thumbnailPublicId: string;
  owner: Types.ObjectId;
  title: string;
  description: string;
  duration: number;
  views: number;
  isPublished: boolean;
}
