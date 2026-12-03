"use server";

import { rejectFriendRequest } from "../api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "./friend-action-result";

/** Rejects the request `userId` sent me. Input: `{ userId }` of the other user. */
export async function rejectFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(
    input,
    "rejectFriendRequestAction",
    rejectFriendRequest,
  );
}
