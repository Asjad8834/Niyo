
import validateImageFile from "../utils/fileValidation.js";
import processImage from "../services/imageProcessing.service.js";

const optimizeImage = async (req, res, next) => {
    try {
        // 1. Check whether a file was uploaded.
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an image."
            });
        }

        // 2. Validate the actual image signature.
        const validation = await validateImageFile(
            req.file.buffer
        );

        // 3. Process the image.
        const result = await processImage(
            req.file.buffer,
            validation.mimeType
        );

        // 4. Return the optimized image.
        res.set({
            "Content-Type": result.mimeType,
            "Content-Length": String(result.size),
            "Content-Disposition":
                'attachment; filename="niyo-optimized-image.jpg"',
            "X-Image-Width": String(result.width),
            "X-Image-Height": String(result.height),
            "X-Image-Size": String(result.size)
        });

        return res.status(200).send(result.buffer);

    } catch (error) {
        next(error);
    }
};

export default optimizeImage;
