
function errorMiddleware(error, req, res, next) {
    console.error("Backend Error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.statusCode || 500;

    const message =
        statusCode >= 500
            ? "Something went wrong while processing your image."
            : error.message;

    return res.status(statusCode).json({
        success: false,
        message
    });
}

export default errorMiddleware;
