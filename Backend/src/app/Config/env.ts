import dotenv from "dotenv";

dotenv.config()

interface EnvConfig {
    PORT: string,
    DB_URL: string,
    NODE_ENV: "development" | "production",
    JWT_SECRET: string,
    Jwt_ACCESS_EXPIRES: string,
    Jwt_REFRESH_SECRET: string,
    Jwt_REFRESH_EXPRIES: string,
    BCRYPT_SALT: string,
    ADMIN_EMAIL: string,
    ADMIN_PASS: string,
    DEMO_USER_EMAIL: string,
    DEMO_USER_PASS: string,
    DEMO_OWNER_EMAIL: string,
    DEMO_OWNER_PASS: string,
    GOOGLE_CLIENT_ID : string,
    GOOGLE_CLIENT_SECRET : string,
    GOOGLE_CALLBACK_URL : string,
    EXPRESS_SESSION_SECRET : string ,
    FRONTEND_URL : string,
    BACKEND_URL: string,
    SSL_STORE_ID: string,
    SSL_STORE_PASS: string,
    SSL_PAYMENT_API: string,
    SSL_VALIDATION_API: string,
    SSL_IPN_URL: string,
}

const requiredEnvVariables: (keyof EnvConfig)[] = [
    "PORT", "DB_URL", "NODE_ENV",
    "JWT_SECRET", "Jwt_ACCESS_EXPIRES", "Jwt_REFRESH_SECRET", "Jwt_REFRESH_EXPRIES",
    "BCRYPT_SALT", "ADMIN_EMAIL", "ADMIN_PASS",
    "DEMO_USER_EMAIL", "DEMO_USER_PASS", "DEMO_OWNER_EMAIL", "DEMO_OWNER_PASS",
    "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_CALLBACK_URL",
    "EXPRESS_SESSION_SECRET", "FRONTEND_URL", "BACKEND_URL",
    "SSL_STORE_ID", "SSL_STORE_PASS", "SSL_PAYMENT_API", "SSL_VALIDATION_API", "SSL_IPN_URL",
];

// Fail fast on startup if any variable is missing, instead of crashing later at runtime
const loadEnvVariables = (): EnvConfig => {
    requiredEnvVariables.forEach(key => {
        if (!process.env[key]) {
            throw new Error(`Missing required environment variable ${key}`)
        }
    })

    return Object.fromEntries(
        requiredEnvVariables.map(key => [key, process.env[key] as string])
    ) as unknown as EnvConfig
}

export const envVars = loadEnvVariables()
