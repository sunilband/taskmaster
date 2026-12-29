"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteTaskAction, restoreTaskAction } from "@/app/actions/task";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ITask } from "@/types";
import { haptic } from "@/utils/haptics";

async function restore(task: ITask) {
  const result = await restoreTaskAction(task);
  haptic(result.error ? "error" : "success");
  if (result.error) toast.error(result.error);
  else toast.success(result.message);
}

export function TaskDeleteDialog({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const remove = (formData: FormData) =>
    startTransition(async () => {
      const { error, message, task } = await deleteTaskAction(formData);
      haptic(task ? "remove" : "error");
      if (!task) {
        toast.error(error);
        return;
      }
      toast.success(message, { duration: 10_000, action: { label: "Undo", onClick: () => restore(task) } });
      setOpen(false);
    });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Delete ${title}`} className="hover:text-destructive">
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this task?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            You can undo this for 10 seconds after deleting “{title}”.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={remove}>
          <input type="hidden" name="id" value={id} />
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Keep task</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending && <Spinner />}
              Delete task
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
