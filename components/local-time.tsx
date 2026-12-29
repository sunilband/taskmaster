"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Shows a time in the visitor's own time zone; the server doesn't know it, so it sends the UTC date. */
export function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
    () => iso.slice(0, 10),
  );
  return <time dateTime={iso}>{text}</time>;
}
