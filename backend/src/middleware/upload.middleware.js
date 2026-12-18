
import multer from "multer";
import { randomUUID } from "node:crypto";

import config from "../config/env.js";

const multerUpload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: config.MAX_FILE_SIZE,
        files: 1,
        fields: 0,
        parts: 1
    }

}).single("image");

const uploadMiddleware = (req, res, next) => {

    // Generate a unique ID for this upload request
    req.uploadId = randomUUID();

    // Process the uploaded image
    multerUpload(req, res, next);

};

export default uploadMiddleware;
