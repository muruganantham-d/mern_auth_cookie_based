import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDatabase = async () => {
  await mongoose.connect(env.MONGO_URI);
  console.log("MongoDB connected");
};

/*
FILE EXPLANATION
- Handles MongoDB connection setup using Mongoose.
- Keeps DB bootstrap separate from HTTP server startup.
- Common mistake: starting server before DB is ready.

INTERVIEW PERSPECTIVE
Q1: Why separate DB connect from app.js?
A1: app.js should stay pure HTTP config; server.js handles runtime bootstrapping.
Q2: What happens if DB fails?
A2: Startup should fail so unhealthy server does not accept requests.
*/

