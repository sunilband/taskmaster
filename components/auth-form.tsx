"use client";

import { useActionState, useEffect, useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResponse } from "@/types";
import { haptic } from "@/utils/haptics";

const NEW_PASSWORD = {
  name: "password",
  label: "Password",
  type: "password",
  autoComplete: "new-password",
  hint: "At least 6 characters",
  minLength: 6,
};

const FIELDS = {
  name: { name: "name", label: "Name", type: "text", autoComplete: "name" },
  email: { name: "email", label: "Email", type: "email", autoComplete: "email" },
  password: { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
  currentPassword: { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
  firstPassword: NEW_PASSWORD,
  newPassword: { ...NEW_PASSWORD, label: "New password" },
  confirmPassword: { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password", minLength: 6 },
};

type Props = {
  action: (prev: ActionResponse, formData: FormData) => Promise<ActionResponse>;
  fields: (keyof typeof FIELDS)[];
  submitLabel: string;
  /** Sent along with the form, for password resets. */
  token?: string;
  /** The name to start with. */
  name?: string;
  /** Keep the form on screen after it succeeds. */
  repeatable?: boolean;
  destructive?: boolean;
};

export function AuthForm({ action, fields, submitLabel, token, name: initialName, repeatable, destructive }: Props) {
  const formId = useId();
  const [state, submit, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.error) haptic("error");
    else if (state.message) haptic("success");
  }, [state]);

  if (state.message && !repeatable) return <p role="status" className="text-lg">{state.message}</p>;

  return (
    <form action={submit}>
      {token && <input type="hidden" name="token" value={token} />}
      <FieldGroup>
        {fields.map((key) => {
          const { label, hint, ...input } = { hint: undefined, ...FIELDS[key] };
          const id = `${formId}-${key}`;
          const values = { name: initialName, ...state.values };
          return (
            <Field key={key}>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              <Input
                id={id}
                required
                className="h-10"
                defaultValue={values[input.name as "name" | "email"]}
                aria-describedby={hint && `${id}-hint`}
                {...input}
              />
              {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
            </Field>
          );
        })}
        {state.error && <FieldError className="animate-in fade-in slide-in-from-top-1">{state.error}</FieldError>}
        {state.message && <p role="status" className="animate-in text-sm fade-in slide-in-from-top-1">{state.message}</p>}
        <Button type="submit" size="lg" className="h-10" variant={destructive ? "destructive" : "default"} disabled={pending}>
          {pending && <Spinner />}
          {submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
}
