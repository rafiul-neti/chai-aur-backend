/** biome-ignore-all lint/complexity/useArrowFunction: <explanations> */
import { tmpdir } from "node:os";
import multer from "multer";

const storage = multer.diskStorage({
  destination: function (_, file, cb) {
    // Vercel's filesystem is read-only except for the OS temp directory.
    cb(null, tmpdir());
  },
  filename: function (_, file, cb) {
    // const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, file.originalname);
  },
});

export const upload = multer({ storage });
