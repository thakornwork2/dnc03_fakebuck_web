import "server-only";

import { api, type ApiSuccess } from "@/lib/api";
import type { LoginInput } from "../schemas/login.schema";
import type { RegisterInput } from "../schemas/register.schema";

/** User fields the API returns (never the password). Dates are ISO strings. */
export interface PublicUser {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * POST /auth/register
 * @throws ApiError, e.g. EMAIL_ALREADY_EXISTS (409) or VALIDATION_ERROR (400).
 */
export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const res = await api.post<ApiSuccess<PublicUser>>("/auth/register", input);
  return res.data.data;
}

/** Successful login result (`data` of the 200 response). */
export interface LoginResult {
  /** JWT for `Authorization: Bearer <accessToken>`. */
  accessToken: string;
  tokenType: "Bearer";
  /** Seconds until accessToken expires. */
  expiresIn: number;
  user: PublicUser;
}

/**
 * POST /auth/login
 * @throws ApiError, e.g. INVALID_CREDENTIALS (401) or VALIDATION_ERROR (400).
 */
export async function loginUser(input: LoginInput): Promise<LoginResult> {
  const res = await api.post<ApiSuccess<LoginResult>>("/auth/login", input);
  return res.data.data;
}

/**
 * GET /auth/me: the signed-in user (token from the cookie, see lib/api.ts).
 * @throws ApiError, e.g. UNAUTHORIZED (401) for a missing, invalid or expired token.
 */
export async function getMe(): Promise<PublicUser> {
  const res = await api.get<ApiSuccess<PublicUser>>("/auth/me");
  return res.data.data;
}
