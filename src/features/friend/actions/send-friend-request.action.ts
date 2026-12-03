"use server";

import { sendFriendRequest } from "../api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "./friend-action-result";

/** Sends a friend request to `userId`. Input: `{ userId }` of the other user. */
export async function sendFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(input, "sendFriendRequestAction", sendFriendRequest);
}
