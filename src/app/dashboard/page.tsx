import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { CalendarCheck, CalendarDays, Users, Flame } from "lucide-react";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import DashboardTabs from "@/components/DashboardTabs";

export const metadata = {
  title: "Dashboard | NexEvent",
  description: "Manage your hosted gatherings and upcoming RSVPs in style.",
};

export const revalidate = 0; // Ensure live dashboard calculations are bypass-cached

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    redirect("/auth/signin?callbackUrl=/dashboard");
  }

  const userId = session.user.id;

  // 1. Query events self-hosted
  const hostedEvents = await db.event.findMany({
    where: { creatorId: userId },
    include: {
      rsvps: true,
    },
    orderBy: {
      date: "asc",
    },
  });

  // 2. Query RSVPs attending
  const attendingRsvps = await db.rsvp.findMany({
    where: { userId },
    include: {
      event: {
        include: {
          rsvps: true,
          creator: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 3. Compute statistics metrics
  const totalAttending = attendingRsvps.length;
  const totalHosting = hostedEvents.length;
  const totalGuestBookings = hostedEvents.reduce((acc, event) => acc + event.rsvps.length, 0);

  // Serialize Date objects to plain strings for the Server-to-Client border
  const serializedHostedEvents = hostedEvents.map((event) => ({
    ...event,
    date: event.date.toISOString(),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  }));

  const serializedAttendingRsvps = attendingRsvps.map((rsvp) => ({
    ...rsvp,
    event: {
      ...rsvp.event,
      date: rsvp.event.date.toISOString(),
      createdAt: rsvp.event.createdAt.toISOString(),
      updatedAt: rsvp.event.updatedAt.toISOString(),
    },
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 py-4">
      {/* Header section */}
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-brand-glow">
          <Flame className="h-3 w-3 fill-brand-glow animate-pulse" /> Live Metrics Portal
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
          Welcome back, {session.user.name || "User"}
        </h1>
        <p className="text-sm text-zinc-650 dark:text-zinc-400">
          Manage your schedule, coordinate RSVPs, and track your hosted event analytics.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Stat 1 */}
        <Card className="glass-effect p-5 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-brand-primary/5 blur-xl group-hover:bg-brand-primary/10 transition-colors" />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Events Attending</p>
            <p className="text-3xl font-extrabold text-zinc-900 dark:text-white">{totalAttending}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-glow">
            <CalendarCheck className="h-5 w-5" />
          </div>
        </Card>

        {/* Stat 2 */}
        <Card className="glass-effect p-5 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-brand-secondary/5 blur-xl group-hover:bg-brand-secondary/10 transition-colors" />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Events Hosting</p>
            <p className="text-3xl font-extrabold text-zinc-900 dark:text-white">{totalHosting}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-secondary/10 border border-brand-secondary/20 text-brand-secondary">
            <CalendarDays className="h-5 w-5" />
          </div>
        </Card>

        {/* Stat 3 */}
        <Card className="glass-effect p-5 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-pink-500/5 blur-xl group-hover:bg-pink-550/10 transition-colors" />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Guest RSVPs Received</p>
            <p className="text-3xl font-extrabold text-zinc-900 dark:text-white">{totalGuestBookings}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
            <Users className="h-5 w-5" />
          </div>
        </Card>
      </div>

      {/* Tabs list and dashboard panels */}
      <DashboardTabs hostedEvents={serializedHostedEvents} attendingRsvps={serializedAttendingRsvps} />
    </div>
  );
}
