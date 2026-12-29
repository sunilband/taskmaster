import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InstallButton } from "@/components/install-button";
import { Logo } from "@/components/logo";
import Threads from "@/components/threads";
import { Button } from "@/components/ui/button";
import { TAGLINE } from "@/utils/site";
import preview from "./app-preview.png";

export const metadata: Metadata = {
  title: { absolute: "Task Master: a simple task and notes app" },
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    title: "Room for real notes",
    text: "Every task can hold headings, checklists, links and code, so the details stay with the work.",
  },
  {
    title: "See where things stand",
    text: "Counts for active, inactive and completed tasks sit above your list. Click one to see just those.",
  },
  {
    title: "Find anything quickly",
    text: "Search titles and notes, filter by status or priority, and sort by any column.",
  },
  {
    title: "On your phone too",
    text: "Use it in any browser, or install it to your home screen and open it like an app.",
  },
];

// Fully static. Logged-in visitors never get here: proxy.ts sends them to their tasks.
export default function LandingPage() {
  return (
    <div className="relative isolate overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[48rem] mask-b-from-60%" aria-hidden="true">
        <Threads color="#0a0a0a" opacity={0.3} parting={0.4} />
      </div>

      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <InstallButton />
          <Button asChild variant="outline">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <section className="py-16 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">{TAGLINE}</h1>
          <p className="mt-6 max-w-lg text-lg text-pretty text-foreground/70">
            Write down what needs doing, add as much detail as you like, and see at a glance what is still open.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11 px-5 text-base">
              <Link href="/signup">Create a free account</Link>
            </Button>
          </div>
        </section>

        <Image
          src={preview}
          alt="The Task Master task list, with counts by status above a table of tasks"
          preload
          sizes="(min-width: 1152px) 1104px, 100vw"
          className="rounded-xl border shadow-2xl shadow-black/10 max-sm:h-96 max-sm:object-cover max-sm:object-left-top"
        />

        <section className="mt-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Simple on purpose</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {FEATURES.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="mt-1 max-w-md text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
