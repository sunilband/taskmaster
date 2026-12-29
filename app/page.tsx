import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InstallButton } from "@/components/install-button";
import { Logo } from "@/components/logo";
import Threads from "@/components/threads";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
    color: "heat-ember",
  },
  {
    title: "See where things stand",
    text: "Counts for active, inactive and completed tasks sit above your list. Click one to see just those.",
    color: "heat-haldi",
  },
  {
    title: "Find anything quickly",
    text: "Search titles and notes, filter by status or priority, and sort by any column.",
    color: "heat-mirchi",
  },
  {
    title: "On your phone too",
    text: "Use it in any browser, or install it to your home screen and open it like an app.",
    color: "heat-smoke",
  },
];

// Fully static. Logged-in visitors never get here: proxy.ts sends them to their tasks.
export default function LandingPage() {
  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 mask-b-from-70% mask-l-from-10% mask-l-to-80% max-lg:opacity-30" aria-hidden="true">
          <Threads color="#ff7a2b" accentColor="#ffd166" parting={0.4} />
        </div>

        <header className="glass mx-2 mt-3 flex h-14 max-w-6xl items-center justify-between rounded-2xl px-3 sm:mx-3 xl:mx-auto">
          <Logo />
          <div className="flex items-center gap-2">
            <InstallButton />
            <Button asChild variant="outline">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </header>

        <section className="mx-auto max-w-6xl px-4 pt-14 pb-56 sm:px-6 sm:pt-20 sm:pb-72">
          <h1 className="max-w-4xl font-heading text-7xl leading-[0.85] text-balance sm:text-9xl">{TAGLINE}</h1>
          <p className="mt-6 max-w-lg text-lg text-pretty">
            Write down what needs doing, add as much detail as you like, and see at a glance what is still open.
          </p>
          <Button asChild size="lg" className="mt-8 h-12 px-6 text-base">
            <Link href="/signup">Create a free account</Link>
          </Button>
        </section>
      </div>

      <main className="relative mx-auto -mt-44 max-w-6xl px-4 pb-24 sm:-mt-56 sm:px-6">
        <div className="glass rounded-3xl p-2 sm:p-3">
          <Image
            src={preview}
            alt="The Task Master task list, with counts by status above a table of tasks"
            preload
            sizes="(min-width: 1152px) 1080px, 100vw"
            className="rounded-2xl max-sm:h-96 max-sm:object-cover max-sm:object-left-top"
          />
        </div>

        <section className="mt-24">
          <h2 className="font-heading text-5xl sm:text-6xl">Simple on purpose</h2>
          <dl className="glass mt-8 grid gap-2 overflow-hidden rounded-3xl p-2 sm:grid-cols-2">
            {FEATURES.map(({ title, text, color }) => (
              <div key={title} className={cn("rounded-2xl p-8 sm:p-10", color)}>
                <dt className="font-heading text-3xl">{title}</dt>
                <dd className="mt-2 max-w-md">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}
