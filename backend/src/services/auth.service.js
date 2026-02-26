import bcrypt from "bcryptjs";
import { HTTP_STATUS } from "../constants/httpStatus.js";
import { User } from "../models/user.model.js";
import { AppError } from "../utils/appError.js";
import { generateTokenPair, hashToken, verifyRefreshToken } from "./token.service.js";

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError("Email already in use", HTTP_STATUS.CONFLICT);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
  });

  const { accessToken, refreshToken } = generateTokenPair(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password +refreshTokenHash");

  if (!user) {
    throw new AppError("Invalid credentials", HTTP_STATUS.UNAUTHORIZED);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Invalid credentials", HTTP_STATUS.UNAUTHORIZED);
  }

  const { accessToken, refreshToken } = generateTokenPair(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const refreshUserTokens = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError("Refresh token missing", HTTP_STATUS.UNAUTHORIZED);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new AppError("Invalid or expired refresh token", HTTP_STATUS.UNAUTHORIZED);
  }

  const user = await User.findById(decoded.sub).select("+refreshTokenHash");
  if (!user || !user.refreshTokenHash) {
    throw new AppError("Refresh session not found", HTTP_STATUS.UNAUTHORIZED);
  }

  const incomingHash = hashToken(refreshToken);
  if (incomingHash !== user.refreshTokenHash) {
    throw new AppError("Refresh token mismatch", HTTP_STATUS.UNAUTHORIZED);
  }

  const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user);
  user.refreshTokenHash = hashToken(newRefreshToken);
  await user.save();

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    await User.findByIdAndUpdate(decoded.sub, { refreshTokenHash: null });
  } catch (error) {
    // Keep logout idempotent even if token is invalid or expired.
  }
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  return sanitizeUser(user);
};

/*
FILE EXPLANATION
- Contains auth business logic: register, login, refresh rotation, logout, me.
- Keeps DB/token logic out of controllers for cleaner request handlers.
- Common mistake: returning refresh token in JSON; this service returns it, controller stores it in cookie only.

INTERVIEW PERSPECTIVE
Q1: Why rotate refresh token on each refresh?
A1: It invalidates previous refresh tokens and reduces replay risk.
Q2: Why keep logout idempotent?
A2: Client can safely call logout multiple times without brittle failures.
*/

