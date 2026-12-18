
import sharp from "sharp";
import heicConvert from "heic-convert";

import config from "../config/env.js";

const TARGET_RATIO = 2 / 3;

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 2400;

const TARGET_OUTPUT_SIZE = Math.min(
    config.MAX_OUTPUT_SIZE - 1,
    1_900_000
);

const INITIAL_QUALITY = 85;
const MIN_QUALITY = 40;
const QUALITY_STEP = 5;

const MIN_WIDTH = 320;

const decodeImage = async (buffer, mimeType) => {
    if (
        mimeType === "image/heic" ||
        mimeType === "image/heif"
    ) {
        const convertedBuffer = await heicConvert({
            buffer,
            format: "JPEG",
            quality: 0.95
        });

        return Buffer.from(convertedBuffer);
    }

    return buffer;
};

// Normalize orientation using EXIF metadata.
const normalizeImage = async (buffer) => {
    return sharp(buffer, {
        failOn: "error",
        limitInputPixels: 100_000_000
    })
        .rotate()
        .toBuffer();
};

// Calculate a centered crop with an exact 2:3 ratio.
const calculateCrop = (width, height) => {
    const units = Math.floor(
        Math.min(width / 2, height / 3)
    );

    if (units < 1) {
        throw new Error("Image dimensions are too small.");
    }

    const cropWidth = units * 2;
    const cropHeight = units * 3;

    return {
        left: Math.floor((width - cropWidth) / 2),
        top: Math.floor((height - cropHeight) / 2),
        width: cropWidth,
        height: cropHeight
    };
};

// Generate a JPEG at the requested dimensions and quality.
const createOutput = async (
    buffer,
    crop,
    outputUnits,
    quality
) => {
    return sharp(buffer)
        .extract({
            left: crop.left,
            top: crop.top,
            width: crop.width,
            height: crop.height
        })
        .resize(
            outputUnits * 2,
            outputUnits * 3,
            {
                fit: "fill"
            }
        )
        .jpeg({
            quality,
            mozjpeg: true
        })
        .toBuffer();
};

const processImage = async (buffer, mimeType) => {
    try {
        // 1. Decode HEIC/HEIF if required.
        const decodedBuffer = await decodeImage(
            buffer,
            mimeType
        );

        // 2. Normalize orientation.
        const normalizedBuffer = await normalizeImage(
            decodedBuffer
        );

        // 3. Read the actual normalized dimensions.
        const metadata = await sharp(normalizedBuffer).metadata();

        if (!metadata.width || !metadata.height) {
            throw new Error("Unable to read image dimensions.");
        }

        // 4. Calculate centered 4:6 crop.
        const crop = calculateCrop(
            metadata.width,
            metadata.height
        );

        // 5. Calculate output dimensions without enlarging.
        const maxUnits = Math.floor(
            Math.min(
                crop.width / 2,
                crop.height / 3,
                MAX_WIDTH / 2,
                MAX_HEIGHT / 3
            )
        );

        let outputUnits = maxUnits;

        if (outputUnits * 2 < MIN_WIDTH) {
            throw new Error(
                "Image resolution is too small to produce the required output."
            );
        }

        let outputBuffer = null;

        // 6. Try progressively lower JPEG quality.
        while (outputUnits * 2 >= MIN_WIDTH) {
            for (
                let quality = INITIAL_QUALITY;
                quality >= MIN_QUALITY;
                quality -= QUALITY_STEP
            ) {
                outputBuffer = await createOutput(
                    normalizedBuffer,
                    crop,
                    outputUnits,
                    quality
                );

                if (outputBuffer.length < TARGET_OUTPUT_SIZE) {
                    break;
                }
            }

            if (
                outputBuffer &&
                outputBuffer.length < TARGET_OUTPUT_SIZE
            ) {
                break;
            }

            // 7. Reduce dimensions if quality reduction is insufficient.
            outputUnits = Math.floor(outputUnits * 0.85);
        }

        // 8. Verify the output.
        if (
            !outputBuffer ||
            outputBuffer.length >= config.MAX_OUTPUT_SIZE
        ) {
            throw new Error(
                "Unable to compress the image below the 2 MB limit."
            );
        }

        // 9. Read actual output dimensions.
        const outputMetadata = await sharp(outputBuffer).metadata();

        if (
            !outputMetadata.width ||
            !outputMetadata.height
        ) {
            throw new Error(
                "Unable to verify the processed image dimensions."
            );
        }

        // Verify the actual aspect ratio.
        if (
            outputMetadata.width * 3 !==
            outputMetadata.height * 2
        ) {
            throw new Error(
                "The processed image does not have the required 4:6 ratio."
            );
        }

        return {
            buffer: outputBuffer,
            mimeType: "image/jpeg",
            extension: "jpg",
            size: outputBuffer.length,
            width: outputMetadata.width,
            height: outputMetadata.height
        };

    } catch (error) {
        console.error(
            "Image processing failed:",
            error.message
        );

        throw error;
    }
};

export default processImage;
