
import app from "./src/app.js";
import config from "./src/config/env.js";

const server = app.listen(config.PORT, () => {
    console.log(
        `Niyo Image Optimizer running on port ${config.PORT}`
    );
    console.log(`Environment: ${config.NODE_ENV}`);
});

server.on("error", (error) => {
    console.error("Server startup error:", error.message);
    process.exit(1);
});

process.on("SIGTERM", () => {
    console.log("SIGTERM received. Closing server...");

    server.close(() => {
        console.log("Server closed successfully");
        process.exit(0);
    });
});

process.on("SIGINT", () => {
    console.log("SIGINT received. Closing server...");

    server.close(() => {
        console.log("Server closed successfully");
        process.exit(0);
    });
});
