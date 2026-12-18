
import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = [
    "FRONTEND_URL",
];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]) {
        throw new Error(`Missing required environment variable: ${variable}`);
    }
}

const config = {
    PORT: Number(process.env.PORT) || 5000,

    NODE_ENV: process.env.NODE_ENV || "development",

    FRONTEND_URL: process.env.FRONTEND_URL,

    MAX_FILE_SIZE: Number(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,

    MAX_OUTPUT_SIZE: Number(process.env.MAX_OUTPUT_SIZE) || 2 * 1024 * 1024,
};

export default config;
