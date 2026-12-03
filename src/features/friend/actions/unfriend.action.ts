"use server";

import { unfriend } from "../api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "./friend-action-result";

/** Ends the friendship with `userId`. Input: `{ userId }` of the other user. */
export async function unfriendAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(input, "unfriendAction", unfriend);
}
