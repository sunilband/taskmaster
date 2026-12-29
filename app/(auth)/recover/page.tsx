import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { resetPasswordAction, sendRecoveryEmailAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthCard } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function RecoverPage({ searchParams }: PageProps<"/recover">) {
  return (
    <AuthCard title="Reset your password">
      <Suspense fallback={<Skeleton className="h-28" />}>
        <RecoverForm searchParams={searchParams} />
      </Suspense>
      <Button asChild variant="link" className="mt-6 px-0">
        <Link href="/login">Back to log in</Link>
      </Button>
    </AuthCard>
  );
}

async function RecoverForm({ searchParams }: Pick<PageProps<"/recover">, "searchParams">) {
  const { verifyToken } = await searchParams;

  if (typeof verifyToken === "string") {
    return (
      <AuthForm
        key="reset"
        action={resetPasswordAction}
        fields={["newPassword", "confirmPassword"]}
        submitLabel="Save new password"
        token={verifyToken}
      />
    );
  }
  return <AuthForm key="request" action={sendRecoveryEmailAction} fields={["email"]} submitLabel="Email me a reset link" />;
}
