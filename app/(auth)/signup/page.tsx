import type { Metadata } from "next";
import Link from "next/link";
import { signupAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthCard } from "@/components/auth-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free Task Master account to organise your tasks and notes by status and priority.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthCard title="Create an account">
      <AuthForm
        action={signupAction}
        fields={["name", "email", "firstPassword", "confirmPassword"]}
        submitLabel="Create account"
      />
      <Button asChild variant="link" className="mt-6 px-0">
        <Link href="/login">Log in to an existing account</Link>
      </Button>
    </AuthCard>
  );
}
