"use client";

import { startTransition, useActionState, useState } from "react";
import { toast } from "sonner";
import { createTaskAction, updateTaskAction } from "@/app/actions/task";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { PRIORITIES, STATUSES, type ITask } from "@/types";
import { confetti } from "@/utils/confetti";
import { haptic } from "@/utils/haptics";

type FormTask = Pick<ITask, "_id" | "task" | "desc" | "priority" | "status">;

/** Adds a task, or edits the one passed in. `children` is the button that opens it. */
export function TaskFormDialog({ task, children }: { task?: FormTask; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "Add a task"}</DialogTitle>
        </DialogHeader>
        <TaskForm task={task} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({ task, onSaved }: { task?: FormTask; onSaved: () => void }) {
  const [error, submit, pending] = useActionState(async (_prev: string | undefined, formData: FormData) => {
    const result = await (task ? updateTaskAction : createTaskAction)(formData);
    if (result.error) {
      haptic("error");
      return result.error;
    }
    toast.success(result.message);
    const completed = formData.get("status") === "Completed" && task?.status !== "Completed";
    haptic(completed ? "complete" : "success");
    if (completed) confetti();
    onSaved();
  }, undefined);

  return (
    <form
      // onSubmit rather than action: React would clear the fields when the server returns an error.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
      className="grid gap-4"
    >
      {task && <input type="hidden" name="id" value={task._id} />}
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="task">Title</FieldLabel>
          <Input id="task" name="task" required defaultValue={task?.task} />
        </Field>
        <Field>
          <FieldTitle>Description</FieldTitle>
          <RichTextEditor name="desc" label="Description" defaultValue={task?.desc} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <ChoiceField name="priority" label="Priority" options={PRIORITIES} defaultValue={task?.priority ?? "Medium"} />
          <ChoiceField name="status" label="Status" options={STATUSES} defaultValue={task?.status ?? "Active"} />
        </div>
        {error && <FieldError>{error}</FieldError>}
      </FieldGroup>
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          {task ? "Save changes" : "Add task"}
        </Button>
      </DialogFooter>
    </form>
  );
}

type ChoiceProps = { name: string; label: string; options: readonly string[]; defaultValue: string };

function ChoiceField({ name, label, options, defaultValue }: ChoiceProps) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Select name={name} defaultValue={defaultValue}>
        <SelectTrigger id={name} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
