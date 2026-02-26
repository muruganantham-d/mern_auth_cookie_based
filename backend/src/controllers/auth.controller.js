import { HTTP_STATUS } from "../constants/httpStatus.js";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshUserTokens,
  registerUser,
} from "../services/auth.service.js";
import { env } from "../config/env.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";
import { getClearRefreshCookieOptions, getRefreshCookieOptions } from "../utils/cookieOptions.js";
import { validateLoginInput, validateRegisterInput } from "../validators/auth.validator.js";

export const register = async (req, res) => {
  const errors = validateRegisterInput(req.body);
  if (errors.length > 0) {
    throw new AppError("Validation failed", HTTP_STATUS.BAD_REQUEST, errors);
  }

  const { user, accessToken, refreshToken } = await registerUser(req.body);

  res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.CREATED,
    message: "Registration successful",
    data: { user, accessToken },
  });
};

export const login = async (req, res) => {
  const errors = validateLoginInput(req.body);
  if (errors.length > 0) {
    throw new AppError("Validation failed", HTTP_STATUS.BAD_REQUEST, errors);
  }

  const { user, accessToken, refreshToken } = await loginUser(req.body);

  res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Login successful",
    data: { user, accessToken },
  });
};

export const refresh = async (req, res) => {
  const refreshToken = req.cookies?.[env.REFRESH_COOKIE_NAME];
  const { user, accessToken, refreshToken: rotatedRefreshToken } = await refreshUserTokens(refreshToken);

  res.cookie(env.REFRESH_COOKIE_NAME, rotatedRefreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Token refreshed",
    data: { user, accessToken },
  });
};

export const logout = async (req, res) => {
  const refreshToken = req.cookies?.[env.REFRESH_COOKIE_NAME];
  await logoutUser(refreshToken);

  res.clearCookie(env.REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "Logout successful",
    data: {},
  });
};

export const me = async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  return sendSuccess(res, {
    statusCode: HTTP_STATUS.OK,
    message: "User profile fetched",
    data: { user },
  });
};

