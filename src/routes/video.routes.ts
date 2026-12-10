import { Router } from "express";
import {
  deleteVideoController,
  getAllVideos,
  getVideoById,
  publishAVideo,
  recordVideoView,
  togglePublishStatus,
  updateVideo,
} from "../controllers/video.controller.ts";
import { verifyJwt } from "../middlewares/auth.middleware.ts";
import { upload } from "../middlewares/multer.middleware.ts";
import { optionalAuth } from "../middlewares/optional-auth.middleware.ts";

const router = Router();

router.post("/:videoId/views", optionalAuth, recordVideoView);

router.use(verifyJwt); // Apply verifyJWT middleware to all the routes below

router
  .route("/")
  .get(getAllVideos)
  .post(
    upload.fields([
      {
        name: "videoFile",
        maxCount: 1,
      },
      {
        name: "thumbnail",
        maxCount: 1,
      },
    ]),
    publishAVideo,
  );

router
  .route("/:videoId")
  .get(getVideoById)
  .delete(deleteVideoController)
  .patch(upload.single("thumbnail"), updateVideo);

router.route("/toggle/publish/:videoId").patch(togglePublishStatus);

export const videoRoutes = router;
