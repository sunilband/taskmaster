import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthCard } from "@/components/auth-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Log in", alternates: { canonical: "/login" } };

export default function LoginPage() {
  return (
    <AuthCard title="Log in">
      <AuthForm action={loginAction} fields={["email", "password"]} submitLabel="Log in" />
      <div className="mt-6 flex flex-wrap justify-between gap-2">
        <Button asChild variant="link" className="px-0">
          <Link href="/signup">Create an account</Link>
        </Button>
        <Button asChild variant="link" className="px-0">
          <Link href="/recover">Forgot your password?</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
