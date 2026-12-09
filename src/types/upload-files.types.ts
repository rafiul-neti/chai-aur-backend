export type UploadedFilesWhileRegistering = {
  avatar?: Express.Multer.File[];
  coverImage?: Express.Multer.File[];
};

export type UploadVideo = {
  videoFile: Express.Multer.File[];
  thumbnail?: Express.Multer.File[];
};
