"use client";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export default function ErrorPage() {
  return (
    <Empty className="min-h-dvh">
      <EmptyHeader>
        <EmptyTitle className="text-5xl leading-none">This page didn&apos;t load</EmptyTitle>
        <EmptyDescription className="text-base text-foreground">Your tasks are safe. Check your connection, then reload.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </EmptyContent>
    </Empty>
  );
}
