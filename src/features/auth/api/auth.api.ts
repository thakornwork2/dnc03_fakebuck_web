import "server-only";

import { api, type ApiSuccess } from "@/lib/api";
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
