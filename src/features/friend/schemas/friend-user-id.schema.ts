import { z } from "zod";

/**
 * Input of every friend action: the other user's id. The API checks it again
 * (it is the source of truth); this only stops obviously bad input from a
 * direct POST to the action.
 */
export const friendUserIdSchema = z.object({
  userId: z.uuid({ error: "รหัสผู้ใช้ไม่ถูกต้อง" }),
});

export type FriendUserIdInput = z.infer<typeof friendUserIdSchema>;
