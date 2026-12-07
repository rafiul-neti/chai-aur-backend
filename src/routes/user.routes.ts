import { Router } from "express";
import {
  changeCurrentPassword,
  getCurrentUserController,
  getUserChannelProfileController,
  getWatchHistoryController,
  loginUserController,
  logoutUserController,
  refreshAccessTokenController,
  registerUserController,
  updateAccountDetailsController,
  updateUserAvatarContoller,
  updateUserCoverImageContoller,
} from "../controllers/user.controller.ts";
import { verifyJwt } from "../middlewares/auth.middleware.ts";
import { upload } from "../middlewares/multer.middleware.ts";

const router = Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUserController,
);

router.route("/login").post(loginUserController);

// secure routes
router.route("/logout").post(verifyJwt, logoutUserController);
router.route("/refresh-token").post(refreshAccessTokenController);
router.route("/change-password").post(verifyJwt, changeCurrentPassword);
router.route("/current-user").get(verifyJwt, getCurrentUserController);
router
  .route("/update-account")
  .patch(verifyJwt, updateAccountDetailsController);

router
  .route("/update-avatar")
  .patch(verifyJwt, upload.single("avatar"), updateUserAvatarContoller);

router
  .route("/update-cover-image")
  .patch(verifyJwt, upload.single("coverImage"), updateUserCoverImageContoller);

router
  .route("/channel-profile/:username")
  .get(verifyJwt, getUserChannelProfileController);

router.route("/watch-history").get(verifyJwt, getWatchHistoryController);

export const UserRoutes = router;
