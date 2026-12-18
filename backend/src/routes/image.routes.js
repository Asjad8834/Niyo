
import express from "express";

import uploadMiddleware from "../middleware/upload.middleware.js";
import optimizeImage from "../controllers/image.controller.js";

const router = express.Router();

router.post(
    "/optimize",
    uploadMiddleware,
    optimizeImage
);

export default router;
