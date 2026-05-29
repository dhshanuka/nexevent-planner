import { db } from "@/lib/db";
import EventExplorer from "@/components/EventExplorer";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export const revalidate = 0; // Disable server caching for live capacity counts

export default async function HomePage() {
  // Query all events with hosts and RSVPs count
  const events = await db.event.findMany({
    include: {
      creator: {
        select: {
          name: true,
        },
      },
      rsvps: {
        select: {
          id: true,
        },
      },
    },
    orderBy: {
      date: "asc",
    },
  });

  // Serialize Date objects to plain strings for the Server-to-Client border
  const serializedEvents = events.map((event) => ({
    ...event,
    date: event.date.toISOString(),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-12 pb-16">
      {/* Premium Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-16 text-center space-y-6 glass-effect glow-purple border-brand-primary/10">
        {/* Soft atmospheric gradient circles */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-brand-primary/15 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-brand-secondary/15 blur-3xl" />

        <div className="relative max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary/10 px-3 py-1 text-xs font-semibold tracking-wider text-brand-glow uppercase border border-brand-primary/25 animate-pulse-slow">
            ★ Orchestrate Seamless Gatherings
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
            Discover & Host <br />
            <span className="bg-gradient-to-r from-brand-primary via-brand-glow to-brand-secondary bg-clip-text text-transparent">
              Unforgettable Events
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Create immersive event invitations, manage real-time registrations, and RSVP to physical venues or virtual meetups with style.
          </p>
        </div>

        <div className="relative flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/events/new">
            <Button variant="primary" size="lg" className="flex items-center gap-2">
              <Plus className="h-5 w-5" /> Host an Event
            </Button>
          </Link>
          <a href="#explore">
            <Button variant="secondary" size="lg">
              Explore Schedule
            </Button>
          </a>
        </div>
      </section>

      {/* Main explorer component anchor */}
      <section id="explore" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Upcoming Gatherings</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Explore and secure your seat for outstanding conferences, meetups, and workshops.</p>
        </div>

        <EventExplorer initialEvents={serializedEvents} />
      </section>
    </div>
  );
}
