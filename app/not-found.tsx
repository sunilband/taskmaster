import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty className="min-h-dvh">
      <EmptyHeader>
        <EmptyTitle className="text-5xl leading-none">Page not found</EmptyTitle>
        <EmptyDescription className="text-base text-foreground">The link may be old or mistyped. Your tasks are safe.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          {/* Sends logged-in people to their tasks and everyone else to the front page. */}
          <Link href="/">Go to Task Master</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
