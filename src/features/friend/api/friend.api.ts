import "server-only";

import { api, type ApiSuccess } from "@/lib/api";
import type { FriendItem, FriendRequestItem, FriendshipStatus } from "../types";

// One function per endpoint of api/docs/friends/. The token comes from the
// cookie (lib/api.ts). Every function throws ApiError on failure.

const user = (userId: string) => encodeURIComponent(userId);

/** GET /friends/status/:userId → the status from my side. */
export async function getFriendshipStatus(
  userId: string,
): Promise<FriendshipStatus> {
  const res = await api.get<
    ApiSuccess<{ userId: string; status: FriendshipStatus }>
  >(`/friends/status/${user(userId)}`);
  return res.data.data.status;
}

/** POST /friends/requests/:userId */
export async function sendFriendRequest(userId: string): Promise<void> {
  await api.post(`/friends/requests/${user(userId)}`);
}

/** DELETE /friends/requests/:userId (cancel the request I sent). */
export async function cancelFriendRequest(userId: string): Promise<void> {
  await api.delete(`/friends/requests/${user(userId)}`);
}

/** POST /friends/requests/:userId/accept */
export async function acceptFriendRequest(userId: string): Promise<void> {
  await api.post(`/friends/requests/${user(userId)}/accept`);
}

/** POST /friends/requests/:userId/reject */
export async function rejectFriendRequest(userId: string): Promise<void> {
  await api.post(`/friends/requests/${user(userId)}/reject`);
}

/** DELETE /friends/:userId */
export async function unfriend(userId: string): Promise<void> {
  await api.delete(`/friends/${user(userId)}`);
}

/** GET /friends/requests/incoming: pending requests sent to me. */
export async function getIncomingFriendRequests(): Promise<
  FriendRequestItem[]
> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    "/friends/requests/incoming",
  );
  return res.data.data;
}

/** GET /friends/requests/outgoing: pending requests I sent. */
export async function getOutgoingFriendRequests(): Promise<
  FriendRequestItem[]
> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    "/friends/requests/outgoing",
  );
  return res.data.data;
}

/** GET /friends/of/:userId: friends of any user. */
export async function getFriends(userId: string): Promise<FriendItem[]> {
  const res = await api.get<ApiSuccess<FriendItem[]>>(
    `/friends/of/${user(userId)}`,
  );
  return res.data.data;
}
