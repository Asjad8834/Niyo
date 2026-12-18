
import { useEffect, useState } from "react";
import { CheckCircle2, Download, Image as ImageIcon } from "lucide-react";

import "./styles/global.css"
import "./styles/App.css";
import "./styles/Header.css";
import "./styles/ImageUploader.css";

import Header from "./components/Header";
import ImageUploader from "./components/ImageUploader";
import optimizeImage from "./services/imageService";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [optimizedResult, setOptimizedResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setOptimizedResult(null);
    setError("");
  };

  const handleOptimize = async () => {
    if (!selectedFile || isProcessing) return;

    try {
      setIsProcessing(true);
      setError("");
      setOptimizedResult(null);

      const result = await optimizeImage(selectedFile);
      setOptimizedResult(result);
    } catch (err) {
      setError(err.message || "Unable to optimize image.");
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!optimizedResult?.blob) return;

    const url = URL.createObjectURL(optimizedResult.blob);

    return () => URL.revokeObjectURL(url);
  }, [optimizedResult?.blob]);

  const previewUrl = optimizedResult?.blob
    ? URL.createObjectURL(optimizedResult.blob)
    : null;

  // Use one stable URL for the current result.
  const [resultUrl, setResultUrl] = useState(null);

  useEffect(() => {
    if (!optimizedResult?.blob) {
      setResultUrl(null);
      return;
    }

    const url = URL.createObjectURL(optimizedResult.blob);
    setResultUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [optimizedResult?.blob]);

  const formatSize = (bytes) => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleDownload = () => {
    if (!resultUrl) return;

    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = "niyo-optimized-image.jpg";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="app">
      <Header />

      <main className="main-container">

        <section className="hero-section">
          <div className="hero-tag">
            <ImageIcon size={13} />
            SIMPLE. FAST. PRIVATE.
          </div>

          <h1>
            Optimize images.
            <span>Keep the quality.</span>
          </h1>

          <p>
            Crop, resize and compress your images automatically.
            Get a perfectly optimized 4:6 image in seconds.
          </p>
        </section>

        <section className="workspace">

          <div className="workspace-heading">
            <div>
              <h2>Image Optimizer</h2>
              <p>Upload your image to get started.</p>
            </div>

            <div className="format-label">
              <CheckCircle2 size={14} />
              Under 2 MB output
            </div>
          </div>

          <ImageUploader
            onFileSelect={handleFileSelect}
            isProcessing={isProcessing}
          />

          {selectedFile && (
            <div className="selected-file">
              <div className="file-information">
                <div className="file-icon">
                  <ImageIcon size={20} />
                </div>

                <div className="file-text">
                  <strong>{selectedFile.name}</strong>
                  <span>{formatSize(selectedFile.size)}</span>
                </div>
              </div>

              <button
                className="optimize-button"
                onClick={handleOptimize}
                disabled={isProcessing}
              >
                {isProcessing ? "Optimizing..." : "Optimize Image"}
              </button>
            </div>
          )}

          {isProcessing && (
            <div className="processing-message">
              <div className="loader" />
              <span>Optimizing your image. Please wait...</span>
            </div>
          )}

          {error && (
            <div className="result-error" role="alert">
              {error}
            </div>
          )}

          {optimizedResult && resultUrl && (
            <div className="result-section">
              <div className="result-heading">
                <div>
                  <h3>Your image is ready!</h3>
                  <p>Your image has been successfully optimized.</p>
                </div>

                <CheckCircle2 size={23} color="#16a34a" />
              </div>

              <img
                src={resultUrl}
                alt="Optimized image"
                className="optimized-preview"
              />

              <div className="result-details">
                <div>
                  <span>Original size</span>
                  <strong>{formatSize(selectedFile.size)}</strong>
                </div>

                <div>
                  <span>Optimized size</span>
                  <strong>{formatSize(optimizedResult.size)}</strong>
                </div>

                <div>
                  <span>Dimensions</span>
                  <strong>
                    {optimizedResult.width} × {optimizedResult.height}
                  </strong>
                </div>
              </div>

              <button
                className="download-button"
                onClick={handleDownload}
              >
                <Download size={17} />
                Download optimized image
              </button>
            </div>
          )}

        </section>

        <footer className="footer">
          <span>© 2026 Niyo Image Optimizer</span>
          <span>Fast · Simple · Secure</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
