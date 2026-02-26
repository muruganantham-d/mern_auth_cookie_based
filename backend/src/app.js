import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env, isProduction } from "./config/env.js";
import { HTTP_STATUS } from "./constants/httpStatus.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import authRouter from "./routes/auth.routes.js";
import itemRouter from "./routes/item.routes.js";

const app = express();

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "API is healthy",
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

app.use("/api/auth", authRouter);
app.use("/api/items", itemRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

/*
FILE EXPLANATION
- Central express setup: CORS, JSON parsing, cookies, routes, and error middleware.
- `credentials: true` is required for browser cookie refresh flow.
- Common mistake: registering error middleware before routes.

INTERVIEW PERSPECTIVE
Q1: Why separate app.js and server.js?
A1: app.js is framework config; server.js handles process/runtime concerns.
Q2: Why enable trust proxy in production?
A2: Secure cookies behind reverse proxies require accurate protocol forwarding.
*/

