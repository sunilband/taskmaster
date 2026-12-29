"use client";

import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { TableBody, TableRow } from "@/components/ui/table";

const MotionRow = motion.create(TableRow);

/** Animates tasks being added, removed or moved. A new `view` (page, filter, sort) swaps the rows with one fade instead. */
export function TaskRows({ view, children }: { view: string; children: React.ReactNode }) {
  return (
    <MotionConfig transition={{ duration: 0.2, ease: "easeOut" }}>
      <TableBody key={view} className="animate-in duration-200 fade-in">
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </TableBody>
    </MotionConfig>
  );
}

export function TaskRow({ children }: { children: React.ReactNode }) {
  // MotionConfig's reducedMotion setting still lets layout animations through.
  const reduced = useReducedMotion();
  return (
    <MotionRow layout={reduced ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {children}
    </MotionRow>
  );
}
