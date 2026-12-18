
import { useRef, useState } from "react";
import {
    Upload,
    FileImage,
    X
} from "lucide-react";

import "../styles/ImageUploader.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif"
];

const ALLOWED_EXTENSIONS = [
    "jpg",
    "jpeg",
    "png",
    "webp",
    "heic",
    "heif"
];

function ImageUploader({ onFileSelect, isProcessing }) {
    const fileInputRef = useRef(null);

    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");

    const validateFile = (file) => {
        if (!file) {
            return false;
        }

        // Get the file extension.
        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        // Check MIME type and extension.
        const validMimeType = ALLOWED_TYPES.includes(file.type);
        const validExtension = ALLOWED_EXTENSIONS.includes(extension);

        // Accept if either check identifies a supported format.
        if (!validMimeType && !validExtension) {
            setError(
                "Please upload a JPEG, PNG, WebP or HEIC image."
            );
            return false;
        }

        if (file.size === 0) {
            setError("The selected file is empty.");
            return false;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("File size must be less than 10 MB.");
            return false;
        }

        setError("");
        onFileSelect(file);

        return true;
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        validateFile(file);

        // Allows selecting the same file again.
        event.target.value = "";
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);

        if (isProcessing) return;

        const file = event.dataTransfer.files?.[0];

        validateFile(file);
    };

    const handleDragOver = (event) => {
        event.preventDefault();

        if (!isProcessing) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragging(false);
        }
    };

    const openFilePicker = () => {
        if (!isProcessing) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="uploader-wrapper">
            <div
                className={`upload-box ${isDragging ? "dragging" : ""
                    } ${isProcessing ? "upload-disabled" : ""
                    }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={openFilePicker}
                role="button"
                tabIndex={isProcessing ? -1 : 0}
                aria-disabled={isProcessing}
                onKeyDown={(event) => {
                    if (
                        !isProcessing &&
                        (event.key === "Enter" || event.key === " ")
                    ) {
                        event.preventDefault();
                        openFilePicker();
                    }
                }}
            >
                <div className="upload-icon">
                    <Upload size={27} />
                </div>

                <h3>Drop your image here</h3>

                <p>
                    or click below to browse your files
                </p>

                <button
                    type="button"
                    className="browse-button"
                    disabled={isProcessing}
                    onClick={(event) => {
                        event.stopPropagation();
                        openFilePicker();
                    }}
                >
                    <FileImage size={17} />
                    Browse images
                </button>

                <div className="upload-info">
                    <span>JPEG</span>
                    <span>PNG</span>
                    <span>WebP</span>
                    <span>HEIC</span>
                    <span>Max 10 MB</span>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
                    hidden
                    disabled={isProcessing}
                    onChange={handleFileChange}
                />
            </div>

            {error && (
                <div className="upload-error" role="alert">
                    <X size={16} />
                    {error}
                </div>
            )}
        </div>
    );
}

export default ImageUploader;
