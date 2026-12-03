"use server";

import { acceptFriendRequest } from "../api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "./friend-action-result";

/** Accepts the request `userId` sent me. Input: `{ userId }` of the other user. */
export async function acceptFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(
    input,
    "acceptFriendRequestAction",
    acceptFriendRequest,
  );
}
