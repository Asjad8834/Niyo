
const API_URL = import.meta.env.VITE_API_URL;

const optimizeImage = async (file) => {
    if (!file) {
        throw new Error("Please select an image first.");
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
        const response = await fetch(
            `${API_URL}/images/optimize`,
            {
                method: "POST",
                body: formData
            }
        );

        if (!response.ok) {
            let errorMessage = "Unable to optimize image.";

            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch {
                // Response wasn't JSON.
            }

            throw new Error(errorMessage);
        }

        const optimizedBlob = await response.blob();

        if (!optimizedBlob.size) {
            throw new Error("The server returned an empty image.");
        }

        const MAX_OUTPUT_SIZE = 2 * 1024 * 1024;

        if (optimizedBlob.size >= MAX_OUTPUT_SIZE) {
            throw new Error(
                "The optimized image exceeds the 2 MB limit."
            );
        }

        const width = Number(
            response.headers.get("X-Image-Width")
        );

        const height = Number(
            response.headers.get("X-Image-Height")
        );

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width <= 0 ||
            height <= 0
        ) {
            throw new Error(
                "The server returned invalid image dimensions."
            );
        }

        if (width * 3 !== height * 2) {
            throw new Error(
                "The optimized image does not have a 4:6 ratio."
            );
        }

        return {
            blob: optimizedBlob,
            size: optimizedBlob.size,
            width,
            height,
            mimeType: response.headers.get("Content-Type")
        };

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "Unable to connect to the server. Please try again."
            );
        }

        throw error;
    }
};

export default optimizeImage;
