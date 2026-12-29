"use client";

import { Copy } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Props = {
  title: string;
  /** Rendered on the server, so the sanitizer never ships to the browser. */
  description: React.ReactNode;
  details: React.ReactNode;
};

export function TaskViewDialog({ title, description, details }: Props) {
  const body = useRef<HTMLDivElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body.current?.innerText ?? "");
      toast.success("Description copied");
    } catch {
      toast.error("Your browser blocked copying. Select the text and copy it instead.");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="h-auto max-w-full justify-start p-0 text-left text-foreground">
          <span className="line-clamp-2 whitespace-normal wrap-anywhere">{title}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="pr-8 leading-snug wrap-anywhere">{title}</DialogTitle>
        </DialogHeader>
        {details}
        <div ref={body}>{description}</div>
        <Button variant="outline" size="sm" className="justify-self-start" onClick={copy}>
          <Copy />
          Copy description
        </Button>
      </DialogContent>
    </Dialog>
  );
}
