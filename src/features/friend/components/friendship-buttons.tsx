"use client";

import {
  ChevronDown,
  type LucideIcon,
  UserCheck,
  UserMinus,
  UserPlus,
  UserX,
} from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { acceptFriendRequestAction } from "../actions/accept-friend-request.action";
import { cancelFriendRequestAction } from "../actions/cancel-friend-request.action";
import type { FriendActionResult } from "../actions/friend-action-result";
import { rejectFriendRequestAction } from "../actions/reject-friend-request.action";
import { sendFriendRequestAction } from "../actions/send-friend-request.action";
import { unfriendAction } from "../actions/unfriend.action";
import type { FriendshipStatus } from "../types";

type FriendAction = "send" | "cancel" | "accept" | "reject" | "unfriend";

const ACTIONS: Record<
  FriendAction,
  (input: { userId: string }) => Promise<FriendActionResult>
> = {
  send: sendFriendRequestAction,
  cancel: cancelFriendRequestAction,
  accept: acceptFriendRequestAction,
  reject: rejectFriendRequestAction,
  unfriend: unfriendAction,
};

const CONNECTION_ERROR = "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง";

/**
 * The friend buttons for one other user, by status (docs/friends.md). Used on
 * profiles and on the cards of /friends.
 *
 * After every answer from an action the page is refreshed, also on failure:
 * a 404/409 means the relationship changed meanwhile (e.g. the other user
 * cancelled), and a 401 already deleted the cookie, so the refresh shows the
 * right buttons or lands on /login.
 */
export function FriendshipButtons({
  userId,
  name,
  status,
  className,
}: {
  userId: string;
  /** Shown in the unfriend dialog. */
  name: string;
  status: FriendshipStatus;
  /** Layout only (e.g. full width on a card). */
  className?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Which button was pressed, so only that one shows the spinner.
  const [pressed, setPressed] = useState<FriendAction | null>(null);
  // Outside the menu: a dialog inside DropdownMenuContent closes with it.
  const [confirmOpen, setConfirmOpen] = useState(false);

  function run(action: FriendAction) {
    setPressed(action);
    startTransition(async () => {
      let result: FriendActionResult;
      try {
        result = await ACTIONS[action]({ userId });
      } catch (error) {
        unstable_rethrow(error);
        // Next server down or another unexpected error.
        console.error(error);
        toast.error(CONNECTION_ERROR);
        return;
      }
      if (!result.ok) {
        toast.error(result.formError);
      }
      // Inside the transition: the spinner stays until the new state shows.
      router.refresh();
    });
  }

  function icon(action: FriendAction, Icon: LucideIcon) {
    return isPending && pressed === action ? (
      <Spinner data-icon="inline-start" />
    ) : (
      <Icon data-icon="inline-start" aria-hidden="true" />
    );
  }

  return (
    <div className={cn("flex gap-2", className)}>
      {status === "NONE" && (
        <Button
          className="flex-1"
          disabled={isPending}
          onClick={() => run("send")}
        >
          {icon("send", UserPlus)}
          เพิ่มเพื่อน
        </Button>
      )}

      {status === "OUTGOING_REQUEST" && (
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isPending}
          onClick={() => run("cancel")}
        >
          {icon("cancel", UserX)}
          ยกเลิกคำขอ
        </Button>
      )}

      {status === "INCOMING_REQUEST" && (
        <>
          <Button
            className="flex-1"
            disabled={isPending}
            onClick={() => run("accept")}
          >
            {isPending && pressed === "accept" && (
              <Spinner data-icon="inline-start" />
            )}
            ยืนยัน
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={isPending}
            onClick={() => run("reject")}
          >
            {isPending && pressed === "reject" && (
              <Spinner data-icon="inline-start" />
            )}
            ลบคำขอ
          </Button>
        </>
      )}

      {status === "FRIENDS" && (
        <>
          {/* modal={false}: a modal menu that opens a dialog can leave the
              page without pointer events after both close. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                className="flex-1"
                disabled={isPending}
              >
                {icon("unfriend", UserCheck)}
                เพื่อน
                <ChevronDown data-icon="inline-end" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setConfirmOpen(true)}>
                <UserMinus aria-hidden="true" />
                เลิกเป็นเพื่อน
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>เลิกเป็นเพื่อนกับ {name} ใช่ไหม</AlertDialogTitle>
                <AlertDialogDescription>
                  ถ้าจะเป็นเพื่อนกันอีกต้องส่งคำขอใหม่
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => run("unfriend")}
                >
                  ยืนยัน
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
