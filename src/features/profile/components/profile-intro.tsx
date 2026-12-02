import { Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** "Joined Dec 2026", with the Gregorian year (th-TH defaults to Buddhist). */
const joinedFormat = new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
  month: "short",
  year: "numeric",
});

interface ProfileIntroProps {
  bio: string | null;
  /** ISO date string. */
  createdAt: string;
}

/** The "แนะนำตัว" (Intro) card on a profile page. */
export function ProfileIntro({ bio, createdAt }: ProfileIntroProps) {
  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold">แนะนำตัว</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {bio && <p className="text-center whitespace-pre-line">{bio}</p>}
        <p className="flex items-center gap-3 text-muted-foreground">
          <Clock className="size-5 shrink-0" aria-hidden="true" />
          <span>
            เข้าร่วมเมื่อ{" "}
            <time dateTime={createdAt}>
              {joinedFormat.format(new Date(createdAt))}
            </time>
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
