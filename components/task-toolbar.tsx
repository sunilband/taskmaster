"use client";

import { ChevronDown, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useRef, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { PRIORITIES, STATUSES } from "@/types";
import { COLUMNS, parseTaskQuery, ROWS_PER_PAGE, taskHref } from "@/utils/taskQuery";

/** The view lives in the URL; changing a param makes the server send the matching rows. */
function useView() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const params = Object.fromEntries(useSearchParams());

  const setParam = (name: string, value: string | number, optimistic?: () => void) =>
    startTransition(() => {
      optimistic?.();
      // Read the address bar: a delayed search must not undo a filter picked meanwhile.
      const current = Object.fromEntries(new URLSearchParams(window.location.search));
      router.replace(taskHref(current, { [name]: value, page: "" }), { scroll: false });
    });

  return { query: parseTaskQuery(params), pending, setParam };
}

export function TaskToolbar() {
  const { query, pending, setParam } = useView();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <div className="flex flex-wrap gap-2">
      <InputGroup className="basis-full sm:max-w-xs sm:basis-auto">
        <InputGroupAddon>{pending ? <Spinner /> : <Search />}</InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks"
          defaultValue={query.q}
          onChange={(event) => {
            const { value } = event.target;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setParam("q", value.trim()), 300);
          }}
        />
      </InputGroup>
      <FilterMenu name="status" label="Status" options={STATUSES.map((id) => ({ id, label: id }))} selected={query.status} />
      <FilterMenu name="priority" label="Priority" options={PRIORITIES.map((id) => ({ id, label: id }))} selected={query.priority} />
      <FilterMenu name="hide" label="Columns" options={COLUMNS.filter(({ id }) => id !== "task")} selected={query.hide} inverted />
    </div>
  );
}

type FilterMenuProps = {
  name: string;
  label: string;
  options: readonly { id: string; label: string }[];
  selected: string[];
  /** Checked means "not in the URL", for the hidden-columns param. */
  inverted?: boolean;
};

function FilterMenu({ name, label, options, selected, inverted = false }: FilterMenuProps) {
  const { setParam } = useView();
  const [values, setValues] = useOptimistic(selected);

  const toggle = (id: string) => {
    const next = values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
    setParam(name, next.join(","), () => setValues(next));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          {label}
          {values.length > 0 && <Badge>{inverted ? options.length - values.length : values.length}</Badge>}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.id}
            checked={values.includes(option.id) !== inverted}
            onCheckedChange={() => toggle(option.id)}
            onSelect={(event) => event.preventDefault()}
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RowsPerPage() {
  const { query, setParam } = useView();
  return (
    <Select value={String(query.rows)} onValueChange={(rows) => setParam("rows", rows)}>
      <SelectTrigger aria-label="Rows per page">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ROWS_PER_PAGE.map((rows) => (
          <SelectItem key={rows} value={String(rows)}>
            {rows} per page
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
