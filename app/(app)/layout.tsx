import Link from "next/link";
import { Suspense } from "react";
import { InstallButton } from "@/components/install-button";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/tasks">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <InstallButton />
            <Suspense fallback={<Skeleton className="h-8 w-32" />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
