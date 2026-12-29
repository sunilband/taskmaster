import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { changePasswordAction, deleteAccountAction, updateNameAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/utils/backend/session";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-6 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Account</h1>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Your details</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-36" />}>
            <Details />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Password</h2>
          </CardTitle>
          <CardDescription>Changing it logs you out on your other devices.</CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm
            action={changePasswordAction}
            fields={["currentPassword", "newPassword", "confirmPassword"]}
            submitLabel="Change password"
            repeatable
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Delete account</h2>
          </CardTitle>
          <CardDescription>Removes your account and every task in it. This can&apos;t be undone.</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete account</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your account and all your tasks will be gone for good. Enter your password to confirm.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AuthForm action={deleteAccountAction} fields={["currentPassword"]} submitLabel="Delete account" destructive />
              <AlertDialogCancel>Keep account</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </main>
  );
}

async function Details() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="grid gap-5">
      <p className="text-muted-foreground">You log in with {user.email}.</p>
      <AuthForm action={updateNameAction} fields={["name"]} name={user.name} submitLabel="Save name" repeatable />
    </div>
  );
}
