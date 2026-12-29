import { PRIORITIES, STATUSES } from "../types/index.ts";

export const COLUMNS = [
  { id: "task", label: "Task" },
  { id: "desc", label: "Description" },
  { id: "priority", label: "Priority" },
  { id: "status", label: "Status" },
  { id: "createdAt", label: "Created" },
  { id: "updatedAt", label: "Updated" },
] as const;

export const ROWS_PER_PAGE = [10, 25, 50];

export type ColumnId = (typeof COLUMNS)[number]["id"];
export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

const pick = <T extends string>(value: string, allowed: readonly T[]) =>
  allowed.filter((option) => value.split(",").includes(option));

/** Turns untrusted URL params into a query that only holds known values. */
export function parseTaskQuery(params: SearchParams) {
  const sort = first(params.sort) || "-createdAt";
  const column = COLUMNS.find(({ id }) => id === sort.replace(/^-/, ""))?.id;
  const rows = Number(first(params.rows));
  const page = Number(first(params.page));

  return {
    q: first(params.q).trim().slice(0, 200),
    status: pick(first(params.status), STATUSES),
    priority: pick(first(params.priority), PRIORITIES),
    // The task column carries the link that opens a task, so it always stays visible.
    hide: pick(first(params.hide), COLUMNS.map(({ id }) => id)).filter((id): boolean => id !== "task"),
    sort: column ?? ("createdAt" as ColumnId),
    descending: column ? sort.startsWith("-") : true,
    rows: ROWS_PER_PAGE.includes(rows) ? rows : ROWS_PER_PAGE[0],
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export type TaskQuery = ReturnType<typeof parseTaskQuery>;

/** Builds a link to the current view with some params changed; empty values are removed. */
export function taskHref(params: SearchParams, changes: Record<string, string | number>) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    const text = String(Array.isArray(value) ? value[0] : (value ?? ""));
    if (text) next.set(key, text);
  }
  const query = next.toString();
  return query ? `/tasks?${query}` : "/tasks";
}
