"use server";

import { cancelFriendRequest } from "../api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "./friend-action-result";

/** Cancels the request I sent to `userId`. Input: `{ userId }` of the other user. */
export async function cancelFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(
    input,
    "cancelFriendRequestAction",
    cancelFriendRequest,
  );
}
