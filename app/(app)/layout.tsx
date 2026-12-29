import Link from "next/link";
import { Suspense } from "react";
import { InstallButton } from "@/components/install-button";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-3 z-40 mx-auto mt-3 max-w-6xl px-2 sm:px-3">
        <div className="glass flex h-14 items-center justify-between rounded-2xl px-3">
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
