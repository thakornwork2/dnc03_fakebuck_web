import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LoginForm } from "./login-form";

export function LoginCard() {
  return (
    <Card className="w-full max-w-[396px] shadow-lg">
      <CardContent>
        <LoginForm />
      </CardContent>

      <CardFooter className="flex-col gap-6 border-t-0 bg-card">
        <Separator />
        <Button
          asChild
          className="h-12 bg-success px-4 text-base font-bold text-success-foreground hover:bg-success/90"
        >
          <Link href="/register">สร้างบัญชีใหม่</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
