import { HTTP_STATUS } from "../constants/httpStatus.js";

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || "Internal server error";
  const errors = Array.isArray(err.errors) ? err.errors : [];

  if (err.name === "JsonWebTokenError") {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: "Invalid token",
      errors: [],
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: "Token expired",
      errors: [],
    });
  }

  if (err.name === "CastError") {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: "Invalid resource ID",
      errors: [],
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

