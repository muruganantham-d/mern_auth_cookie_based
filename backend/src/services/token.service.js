import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const buildTokenPayload = (user) => ({
  sub: user._id.toString(),
  email: user.email,
  name: user.name,
});

export const signAccessToken = (payload) =>
  jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_EXPIRES_IN });

export const signRefreshToken = (payload) =>
  jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.REFRESH_TOKEN_EXPIRES_IN });

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);
export const verifyRefreshToken = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const generateTokenPair = (user) => {
  const payload = buildTokenPayload(user);
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

/*
FILE EXPLANATION
- Encapsulates JWT creation/verification and refresh-token hashing.
- Uses separate secrets/expiries for access vs refresh tokens.
- Common mistake: storing raw refresh tokens in DB; hash them instead.

INTERVIEW PERSPECTIVE
Q1: Why short access token and long refresh token?
A1: Limits exposure window while keeping user sessions smooth.
Q2: Why rotate refresh token on refresh?
A2: Reduces replay risk from leaked old refresh tokens.
*/
