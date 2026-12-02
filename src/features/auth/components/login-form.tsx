"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  loginAction,
  type LoginActionResult,
} from "../actions/login.action";
import {
  loginSchema,
  type LoginFormValues,
  type LoginInput,
} from "../schemas/login.schema";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  // isPending stays true until the action (and the redirect it starts) ends.
  const [isPending, startTransition] = useTransition();
  // Error for the whole form (e.g. wrong email or password).
  const [formError, setFormError] = useState<string>();

  const form = useForm<LoginFormValues, unknown, LoginInput>({
    resolver: zodResolver(loginSchema),
    // Show an error after leaving a field, then re-check on every change.
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: LoginInput) {
    setFormError(undefined);
    startTransition(async () => {
      let result: LoginActionResult;
      try {
        result = await loginAction(values);
      } catch (error) {
        // On success the action calls redirect(), which reaches the client as
        // a rejected promise. Let Next handle it (navigate) instead of
        // treating it as a failure.
        unstable_rethrow(error);
        // The Next server could not run the action: it is down or
        // unreachable, or the action threw an unexpected error.
        console.error("login: server action failed", error);
        setFormError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
        return;
      }

      // Only failures come back here; on success the action redirects to /.
      setFormError(result.formError);
      for (const [field, message] of Object.entries(result.fieldErrors)) {
        if (message) {
          form.setError(field as keyof LoginFormValues, { message });
        }
      }
    });
  }

  return (
    // noValidate: let the schema show its messages instead of the browser's.
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {/* disabled: lock every input while the request is running. */}
      <fieldset disabled={isPending} className="min-w-0">
        <FieldGroup className="gap-3">
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email" className="sr-only">
                  อีเมล
                </FieldLabel>
                <Input
                  {...field}
                  id="email"
                  type="email"
                  placeholder="อีเมล"
                  autoComplete="email"
                  autoFocus
                  aria-invalid={fieldState.invalid}
                  className="h-12 text-base"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password" className="sr-only">
                  รหัสผ่าน
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id="password"
                  placeholder="รหัสผ่าน"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                  className="h-12 text-base"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {formError && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>เข้าสู่ระบบไม่สำเร็จ</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isPending}
            className="h-12 w-full text-lg font-bold"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
