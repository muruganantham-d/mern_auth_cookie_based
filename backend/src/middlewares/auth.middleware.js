import { HTTP_STATUS } from "../constants/httpStatus.js";
import { verifyAccessToken } from "../services/token.service.js";
import { AppError } from "../utils/appError.js";

export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [type, token] = authHeader.split(" ");

  if (type !== "Bearer" || !token) {
    return next(new AppError("Authorization token missing", HTTP_STATUS.UNAUTHORIZED));
  }

  const decoded = verifyAccessToken(token);
  req.user = { id: decoded.sub, email: decoded.email, name: decoded.name };
  return next();
};

/*
FILE EXPLANATION
- Reads Bearer token from Authorization header and verifies JWT.
- Adds user identity to req.user so downstream routes stay simple.
- Common mistake: sending token without "Bearer " prefix.

INTERVIEW PERSPECTIVE
Q1: Why middleware for auth?
A1: Centralized token verification avoids duplicated checks in controllers.
Q2: Why use `sub` claim?
A2: `sub` is the standard JWT subject identifier for the user.
*/

