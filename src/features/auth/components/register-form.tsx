import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "./password-input";

export function RegisterForm() {
  return (
    <form>
      <FieldGroup className="gap-3">
        <Field>
          <FieldLabel htmlFor="displayName" className="sr-only">
            ชื่อที่แสดง
          </FieldLabel>
          <Input
            id="displayName"
            name="displayName"
            placeholder="ชื่อที่แสดง"
            autoComplete="name"
            className="h-11"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email" className="sr-only">
            อีเมล
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="อีเมล"
            autoComplete="email"
            className="h-11"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password" className="sr-only">
            รหัสผ่านใหม่
          </FieldLabel>
          <PasswordInput
            id="password"
            name="password"
            placeholder="รหัสผ่านใหม่"
            autoComplete="new-password"
          />
          <FieldDescription>
            อย่างน้อย 8 ตัว ใช้ได้เฉพาะ A-Z, a-z, 0-9, *, _ และ !
          </FieldDescription>
        </Field>

        <Button
          type="submit"
          className="mx-auto mt-2 h-10 w-48 bg-success text-base font-bold text-success-foreground hover:bg-success/90"
        >
          สมัคร
        </Button>
      </FieldGroup>
    </form>
  );
}
