"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { registerAction } from "../actions/register.action";
import {
  registerSchema,
  type RegisterFormValues,
  type RegisterInput,
} from "../schemas/register.schema";
import { PasswordInput } from "./password-input";

export function RegisterForm() {
  // isPending stays true until the action (and any navigation it starts) ends.
  const [isPending, startTransition] = useTransition();

  const form = useForm<RegisterFormValues, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
    // Show an error after leaving a field, then re-check on every change.
    mode: "onTouched",
    defaultValues: { displayName: "", email: "", password: "" },
  });

  function onSubmit(values: RegisterInput) {
    startTransition(async () => {
      const result = await registerAction(values);
      // TODO: show fieldErrors / formError and handle success.
      console.log("register", result);
    });
  }

  return (
    // noValidate: let the schema show its messages instead of the browser's.
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {/* disabled: lock every input while the request is running. */}
      <fieldset disabled={isPending} className="min-w-0">
        <FieldGroup className="gap-3">
          <Controller
            name="displayName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="displayName" className="sr-only">
                  ชื่อที่แสดง
                </FieldLabel>
                <Input
                  {...field}
                  id="displayName"
                  placeholder="ชื่อที่แสดง"
                  autoComplete="name"
                  aria-invalid={fieldState.invalid}
                  className="h-11"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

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
                  aria-invalid={fieldState.invalid}
                  className="h-11"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password" className="sr-only">
                  รหัสผ่านใหม่
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id="password"
                  placeholder="รหัสผ่านใหม่"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    อย่างน้อย 8 ตัว ใช้ได้เฉพาะ A-Z, a-z, 0-9, *, _ และ !
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            className="mx-auto mt-2 h-10 w-48 bg-success text-base font-bold text-success-foreground hover:bg-success/90"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? "กำลังสมัคร..." : "สมัคร"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
