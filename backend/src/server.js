import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

const startServer = async () => {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
      await Promise.resolve();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});

/*
FILE EXPLANATION
- Bootstraps DB first, then starts HTTP listener.
- Handles basic graceful shutdown for SIGINT/SIGTERM.
- Common mistake: swallowing startup errors and leaving process alive.

INTERVIEW PERSPECTIVE
Q1: Why connect DB before listen?
A1: Prevents serving requests when persistence is unavailable.
Q2: What does graceful shutdown protect?
A2: It allows in-flight requests to finish and avoids abrupt termination.
*/

