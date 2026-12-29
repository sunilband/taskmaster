import { LogOut } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/utils/backend/session";

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null; // The page itself redirects to the login page.

  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="ghost" className="h-10">
        <Link href="/account">
          <Avatar className="size-7">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials}</AvatarFallback>
          </Avatar>
          <span className="max-sm:sr-only">{user.name}</span>
          <span className="sr-only">, account settings</span>
        </Link>
      </Button>
      <form action={logoutAction}>
        <Button type="submit" variant="ghost">
          <LogOut />
          Log out
        </Button>
      </form>
    </div>
  );
}
