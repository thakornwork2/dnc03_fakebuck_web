import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RegisterForm } from "./register-form";

export function RegisterCard() {
  return (
    <Card className="w-full max-w-[432px] shadow-lg">
      <CardHeader className="border-b text-center">
        <CardTitle className="text-2xl font-bold">สร้างบัญชีใหม่</CardTitle>
        <CardDescription>รวดเร็วและง่ายจัดๆ</CardDescription>
      </CardHeader>

      <CardContent>
        <RegisterForm />
      </CardContent>

      <CardFooter className="justify-center">
        <Link href="/login" className="text-sm text-primary hover:underline">
          มีบัญชีอยู่แล้วใช่ไหม?
        </Link>
      </CardFooter>
    </Card>
  );
}
