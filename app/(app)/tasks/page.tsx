import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TaskFormDialog } from "@/components/task-form-dialog";
import { TaskList, TaskListSkeleton } from "@/components/task-list";
import { TaskToolbar } from "@/components/task-toolbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Tasks" };

// Everything outside <Suspense> is prerendered at build time and served instantly.
export default function TasksPage({ searchParams }: PageProps<"/tasks">) {
  return (
    <main className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:px-6">
      <div className="mb-2 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <TaskFormDialog>
          <Button>
            <Plus />
            Add task
          </Button>
        </TaskFormDialog>
      </div>
      <Suspense fallback={<Skeleton className="h-8" />}>
        <TaskToolbar />
      </Suspense>
      <Suspense fallback={<TaskListSkeleton />}>
        <TaskList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
