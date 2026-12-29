"use client";

import { Download } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getInstallMethod, promptInstall, subscribe } from "@/utils/installPrompt";

/** Installs the app. Renders nothing where the browser can't, or when it's already installed. */
export function InstallButton() {
  const method = useSyncExternalStore(subscribe, getInstallMethod, () => null);
  if (!method) return null;

  const label = (
    <>
      <Download />
      <span className="max-sm:sr-only">Install app</span>
    </>
  );

  if (method === "prompt") {
    return (
      <Button variant="outline" onClick={() => promptInstall()}>
        {label}
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">{label}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Install Task Master</DialogTitle>
          <DialogDescription>Add it to your home screen to open it like any other app.</DialogDescription>
        </DialogHeader>
        <ol className="grid list-decimal gap-2 pl-5">
          <li>Tap the Share button in your browser.</li>
          <li>Choose “Add to Home Screen”.</li>
          <li>Tap “Add”.</li>
        </ol>
      </DialogContent>
    </Dialog>
  );
}
