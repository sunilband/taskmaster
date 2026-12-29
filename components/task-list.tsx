import { ArrowDown, ArrowRight, ChevronDown, ChevronUp, CircleCheck, CirclePause, CirclePlay, Flame, Pencil } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LocalTime } from "@/components/local-time";
import { TaskDeleteDialog } from "@/components/task-delete-dialog";
import { TaskFormDialog } from "@/components/task-form-dialog";
import { RowsPerPage } from "@/components/task-toolbar";
import { TaskRow, TaskRows } from "@/components/task-rows";
import { TaskViewDialog } from "@/components/task-view-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { STATUSES, type ITask, type Priority, type Status } from "@/types";
import { cleanHtml, plainText } from "@/utils/backend/richText";
import { getCurrentUser } from "@/utils/backend/session";
import { getTasks } from "@/utils/backend/tasks";
import { COLUMNS, parseTaskQuery, taskHref, type ColumnId, type SearchParams } from "@/utils/taskQuery";

const STATUS_STYLE = {
  Active: { icon: CirclePlay, badge: "tint-ember", tile: "heat-ember", number: "text-ember" },
  Inactive: { icon: CirclePause, badge: "tint-smoke", tile: "heat-smoke", number: "text-smoke" },
  Completed: { icon: CircleCheck, badge: "tint-mirchi", tile: "heat-mirchi", number: "text-mirchi" },
} as const;
const PRIORITY_STYLE = {
  High: { icon: Flame, color: "bg-primary text-primary-foreground" },
  Medium: { icon: ArrowRight, color: "tint-haldi" },
  Low: { icon: ArrowDown, color: "bg-muted" },
};

// Phones get the title, priority and status; everything else is one tap away.
const COLUMN_CLASS: Partial<Record<ColumnId, string>> = {
  desc: "hidden lg:table-cell",
  priority: "hidden sm:table-cell",
  createdAt: "hidden md:table-cell",
  updatedAt: "hidden xl:table-cell",
};

const COLUMN_WIDTH: Partial<Record<ColumnId, string>> = {
  priority: "w-28",
  status: "w-20 sm:w-36",
  createdAt: "w-44",
  updatedAt: "w-44",
};

export async function TaskList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const query = parseTaskQuery(params);
  const { tasks, counts, total, page, pages } = await getTasks(user.id, query);

  if (Object.keys(counts).length === 0) {
    return (
      <Empty className="glass py-20">
        <EmptyHeader>
          <EmptyTitle className="text-2xl font-normal">No tasks yet</EmptyTitle>
          <EmptyDescription>Add the first thing on your mind. You can fill in the details later.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <TaskFormDialog>
            <Button>Add a task</Button>
          </TaskFormDialog>
        </EmptyContent>
      </Empty>
    );
  }

  const columns = COLUMNS.filter(({ id }) => !query.hide.includes(id));

  return (
    <div className="grid gap-4">
      <StatusBar counts={counts} selected={query.status} params={params} />

      {tasks.length === 0 ? (
        <Empty className="glass py-16">
          <EmptyHeader>
            <EmptyTitle className="text-2xl font-normal">No tasks match</EmptyTitle>
            <EmptyDescription>Try a different search, or show everything again.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild variant="outline">
              {/* A full load, so the search box is cleared too. */}
              <a href="/tasks">Show all tasks</a>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="glass overflow-hidden rounded-2xl [--card:var(--card-dense)]">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {columns.map(({ id, label }) => (
                  <SortHeader key={id} id={id} label={label} sort={query.sort} descending={query.descending} params={params} />
                ))}
                <TableHead className="w-24">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TaskRows view={JSON.stringify(query)}>
              {tasks.map((task) => (
                <TaskRow key={task._id}>
                  {columns.map(({ id }) => (
                    <TableCell key={id} className={cn("h-14 px-4", COLUMN_CLASS[id])}>
                      <Cell task={task} column={id} />
                    </TableCell>
                  ))}
                  <TableCell className="px-4 text-right whitespace-nowrap">
                    <TaskFormDialog task={task}>
                      <Button variant="ghost" size="icon" aria-label={`Edit ${task.task}`}>
                        <Pencil />
                      </Button>
                    </TaskFormDialog>
                    <TaskDeleteDialog id={task._id} title={task.task} />
                  </TableCell>
                </TaskRow>
              ))}
            </TaskRows>
          </Table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          {total} {total === 1 ? "task" : "tasks"}
          {pages > 1 && `, page ${page} of ${pages}`}
        </p>
        <nav aria-label="Pages" className="flex items-center gap-2">
          <RowsPerPage />
          <PageButton label="Previous" page={page - 1} enabled={page > 1} params={params} />
          <PageButton label="Next" page={page + 1} enabled={page < pages} params={params} />
        </nav>
      </div>
    </div>
  );
}

type StatusBarProps = { counts: Partial<Record<Status, number>>; selected: Status[]; params: SearchParams };

/** Shows how the work splits by status; each segment filters the list to that status. */
function StatusBar({ counts, selected, params }: StatusBarProps) {
  return (
    <nav aria-label="Filter by status" className="flex gap-2">
      {STATUSES.filter((status) => counts[status]).map((status) => {
        const on = selected.length === 1 && selected[0] === status;
        return (
          <Link
            key={status}
            href={taskHref(params, { status: on ? "" : status, page: "" })}
            scroll={false}
            aria-current={on ? "true" : undefined}
            style={{ flexGrow: counts[status] }}
            className={cn(
              "flex min-w-24 basis-0 flex-col rounded-xl border-2 px-3 pt-2 pb-3 sm:px-4 transition-[flex-grow,translate] duration-300 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
              STATUS_STYLE[status].tile,
              // Pressed in while it filters the list.
              selected.includes(status) ? "translate-y-0.5 border-foreground" : "shadow-lg shadow-black/40 hover:-translate-y-0.5",
            )}
          >
            {/* The key restarts the animation when the count changes. */}
            <span key={counts[status]} className={cn("animate-in font-heading text-5xl leading-none tabular-nums duration-300 fade-in slide-in-from-bottom-2", STATUS_STYLE[status].number)}>
              {counts[status]}
            </span>
            <span className="text-sm">{status}</span>
          </Link>
        );
      })}
    </nav>
  );
}

type SortHeaderProps = { id: ColumnId; label: string; sort: ColumnId; descending: boolean; params: SearchParams };

function SortHeader({ id, label, sort, descending, params }: SortHeaderProps) {
  const active = sort === id;
  const Icon = descending ? ChevronDown : ChevronUp;
  return (
    <TableHead
      className={cn("px-4", COLUMN_CLASS[id], COLUMN_WIDTH[id])}
      aria-sort={active ? (descending ? "descending" : "ascending") : undefined}
    >
      <Button asChild variant="ghost" size="sm" className="-ml-2.5">
        <Link href={taskHref(params, { sort: active && !descending ? `-${id}` : id, page: "" })} scroll={false}>
          {label}
          {active && <Icon />}
        </Link>
      </Button>
    </TableHead>
  );
}

function Cell({ task, column }: { task: ITask; column: ColumnId }) {
  switch (column) {
    case "task":
      return (
        <TaskViewDialog
          title={task.task}
          description={
            plainText(task.desc) || task.desc.includes("<img") ? (
              <div className="ql-snow">
                <div className="ql-editor rich-text" dangerouslySetInnerHTML={{ __html: cleanHtml(task.desc) }} />
              </div>
            ) : (
              <p className="text-muted-foreground">No description</p>
            )
          }
          details={
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
              <StatusBadge status={task.status} />
              <PriorityLabel priority={task.priority} />
              <span>
                Created <LocalTime iso={task.createdAt} />
              </span>
              {task.updatedAt !== task.createdAt && (
                <span>
                  Updated <LocalTime iso={task.updatedAt} />
                </span>
              )}
            </div>
          }
        />
      );
    case "desc":
      return <p className="truncate text-muted-foreground">{plainText(task.desc)}</p>;
    case "priority":
      return <PriorityLabel priority={task.priority} />;
    case "status":
      return <StatusBadge status={task.status} compact />;
    case "createdAt":
      return <LocalTime iso={task.createdAt} />;
    case "updatedAt":
      return task.updatedAt === task.createdAt ? (
        <span className="text-muted-foreground">Never</span>
      ) : (
        <LocalTime iso={task.updatedAt} />
      );
  }
}

/** `compact` leaves only the icon on phones, where the title needs the room. */
function StatusBadge({ status, compact = false }: { status: Status; compact?: boolean }) {
  const { icon: Icon, badge } = STATUS_STYLE[status];
  return (
    <Badge variant="ghost" className={badge}>
      <Icon />
      <span className={cn(compact && "max-sm:sr-only")}>{status}</span>
    </Badge>
  );
}

function PriorityLabel({ priority }: { priority: Priority }) {
  const { icon: Icon, color } = PRIORITY_STYLE[priority];
  return (
    <span className={cn("flex items-center gap-1.5", priority === "High" && "font-semibold text-foreground")}>
      <span className={cn("rounded-full p-0.5", color)}>
        <Icon className="size-3.5" />
      </span>
      {priority}
    </span>
  );
}

type PageButtonProps = { label: string; page: number; enabled: boolean; params: SearchParams };

function PageButton({ label, page, enabled, params }: PageButtonProps) {
  if (!enabled) {
    return (
      <Button variant="outline" disabled>
        {label}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline">
      <Link href={taskHref(params, { page })} scroll={false}>
        {label}
      </Link>
    </Button>
  );
}

export function TaskListSkeleton() {
  return (
    <div className="grid gap-4" role="status" aria-label="Loading tasks">
      <div className="flex gap-2">
        {STATUSES.map((status) => (
          <Skeleton key={status} className="h-23 flex-1 rounded-xl" />
        ))}
      </div>
      <div className="glass overflow-hidden rounded-2xl [--card:var(--card-dense)]">
        {Array.from({ length: 8 }, (_, row) => (
          <div key={row} className="flex h-14 items-center gap-6 border-b px-4 last:border-b-0">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1 max-lg:hidden" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
