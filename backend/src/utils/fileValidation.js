
import { fileTypeFromBuffer } from "file-type";

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
    "image/avif"
]);

const validateImageFile = async (buffer) => {
    if (!buffer || buffer.length === 0) {
        const error = new Error("Uploaded file is empty.");
        error.statusCode = 400;
        throw error;
    }

    const detectedType = await fileTypeFromBuffer(buffer);

    if (!detectedType) {
        const error = new Error("Unable to identify the image format.");
        error.statusCode = 400;
        throw error;
    }

    if (!ALLOWED_IMAGE_TYPES.has(detectedType.mime)) {
        const error = new Error("Unsupported image format.");
        error.statusCode = 415;
        throw error;
    }

    return {
        valid: true,
        mimeType: detectedType.mime,
        extension: detectedType.ext
    };
};

export default validateImageFile;
