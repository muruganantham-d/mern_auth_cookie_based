import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const runtimeNodeEnv = process.env.NODE_ENV || "development";
const envFilePath = path.resolve(process.cwd(), `.env.${runtimeNodeEnv}`);
const fallbackEnvPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath });
} else if (fs.existsSync(fallbackEnvPath)) {
  dotenv.config({ path: fallbackEnvPath });
} else {
  dotenv.config();
}

const parseBoolean = (value, defaultValue) => {
  if (value === undefined) {
    return defaultValue;
  }

  const normalized = String(value).trim().toLowerCase();
  return normalized === "true" || normalized === "1";
};

const parseSameSite = (value, defaultValue) => {
  const allowed = ["lax", "strict", "none"];
  const normalized = String(value || defaultValue).trim().toLowerCase();
  return allowed.includes(normalized) ? normalized : defaultValue;
};

const requiredEnvKeys = [
  "MONGO_URI",
  "CLIENT_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
];

requiredEnvKeys.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

export const env = {
  NODE_ENV: runtimeNodeEnv,
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  CLIENT_URL: process.env.CLIENT_URL,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  ACCESS_TOKEN_EXPIRES_IN:
    process.env.ACCESS_TOKEN_EXPIRES_IN || process.env.ACCESS_TOKEN_EXPIRES || "15m",
  REFRESH_TOKEN_EXPIRES_IN:
    process.env.REFRESH_TOKEN_EXPIRES_IN || process.env.REFRESH_TOKEN_EXPIRES || "7d",
  REFRESH_COOKIE_NAME: process.env.REFRESH_COOKIE_NAME || "refreshToken",
  REFRESH_COOKIE_MAX_AGE: Number(process.env.REFRESH_COOKIE_MAX_AGE) || 7 * 24 * 60 * 60 * 1000,
  COOKIE_SECURE: parseBoolean(process.env.COOKIE_SECURE, runtimeNodeEnv === "production"),
  COOKIE_SAME_SITE: parseSameSite(
    process.env.COOKIE_SAME_SITE,
    runtimeNodeEnv === "production" ? "none" : "lax"
  ),
};

export const isProduction = env.NODE_ENV === "production";

if (env.COOKIE_SAME_SITE === "none" && !env.COOKIE_SECURE) {
  env.COOKIE_SECURE = true;
}

/*
FILE EXPLANATION
- Loads and validates environment variables once at app startup.
- Uses defaults for non-critical keys but fails fast for secrets/DB URL.
- Common mistake: forgetting JWT secrets or CLIENT_URL, which breaks auth/CORS.

INTERVIEW PERSPECTIVE
Q1: Why validate env early?
A1: To fail fast before runtime requests hit partially configured services.
Q2: Why keep config in one module?
A2: Single source of truth and easier testing/mocking.
*/
