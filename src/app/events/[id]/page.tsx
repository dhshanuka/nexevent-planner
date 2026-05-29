import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar as CalendarIcon, Clock, MapPin, Users, User, ArrowLeft, Edit } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import RsvpButton from "@/components/RsvpButton";
import DeleteEventButton from "@/components/DeleteEventButton";

interface EventDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: EventDetailPageProps) {
  const { id } = await params;
  const event = await db.event.findUnique({ where: { id } });
  return {
    title: event ? `${event.title} | NexEvent` : "Event Details | NexEvent",
    description: event?.description || "View event details.",
  };
}

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  // Fetch event with relations
  const event = await db.event.findUnique({
    where: { id },
    include: {
      creator: true,
      rsvps: {
        include: {
          user: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  // RSVP context variables
  const isHost = session?.user?.id === event.creatorId;
  const isInitialRsvpd = session?.user?.id
    ? event.rsvps.some((rsvp) => rsvp.userId === session.user.id)
    : false;

  const totalRsvps = event.rsvps.length;
  const isFull = totalRsvps >= event.capacity;
  const percentFilled = Math.min(100, Math.round((totalRsvps / event.capacity) * 100));
  const seatsRemaining = Math.max(0, event.capacity - totalRsvps);

  // Formatted date string
  const eventDate = new Date(event.date).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500 py-4">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cover Header Graphic */}
          <div className="relative h-60 sm:h-80 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-brand-primary/20 via-brand-secondary/10 to-zinc-900 border border-zinc-800/80 flex items-center justify-center">
            <div className="absolute top-4 right-4 rounded-xl bg-zinc-950/80 px-4 py-1.5 text-sm font-semibold text-brand-glow border border-brand-primary/20 backdrop-blur-md">
              {event.category}
            </div>
            <CalendarIcon className="h-20 w-20 text-zinc-700/60" />
          </div>

          {/* Event Content card */}
          <Card className="glass-effect">
            <div className="space-y-6">
              {/* Core Details */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
                  {event.title}
                </h1>

                {/* Host Badge */}
                <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800/80 pb-5 pt-2">
                  <Avatar name={event.creator.name} size="sm" />
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Hosted by</p>
                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{event.creator.name}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">About this Event</h2>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>

              {/* Attendee Avatars Section */}
              <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-800/80 pt-5">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand-primary dark:text-brand-glow" /> Attendees ({totalRsvps})
                </h2>
                {event.rsvps.length === 0 ? (
                  <p className="text-sm text-zinc-500 italic">No one has registered yet. Be the first!</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {event.rsvps.map((rsvp) => (
                      <div
                        key={rsvp.id}
                        className="flex items-center gap-2 p-2 rounded-xl bg-zinc-100/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-900"
                      >
                        <Avatar name={rsvp.user.name} size="sm" />
                        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate">
                          {rsvp.user.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Info Card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-effect p-6 space-y-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight border-b border-zinc-200 dark:border-zinc-850 pb-3">
              Event Details
            </h2>

            {/* Meta details list */}
            <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
              <div className="flex items-start gap-3">
                <CalendarIcon className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">Date</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{eventDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">Time</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{event.time}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-brand-secondary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">Location</p>
                  {event.location.toLowerCase().startsWith("http") ? (
                    <a
                      href={event.location}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-brand-glow hover:underline truncate block max-w-[200px]"
                    >
                      Join Virtual Link
                    </a>
                  ) : (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{event.location}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Capacity gauge */}
            <div className="space-y-2 border-t border-zinc-800/80 pt-4">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <span>Capacity Gauge</span>
                <span>{percentFilled}% Filled</span>
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-500"
                  style={{ width: `${percentFilled}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-xs text-zinc-400 pt-1">
                <span>{totalRsvps} Registered</span>
                <span className="font-medium text-brand-glow">{seatsRemaining} seats left</span>
              </div>
            </div>

            {/* RSVP / Host Actions CTA */}
            <div className="space-y-3 pt-2">
              {isHost ? (
                <div className="grid grid-cols-2 gap-3">
                  <Link href={`/events/${event.id}/edit`} className="w-full">
                    <Button variant="secondary" className="w-full py-2.5 flex items-center justify-center gap-1.5">
                      <Edit className="h-4.5 w-4.5" /> Edit Details
                    </Button>
                  </Link>
                  <DeleteEventButton eventId={event.id} />
                </div>
              ) : (
                <RsvpButton
                  eventId={event.id}
                  isInitialRsvpd={isInitialRsvpd}
                  isFull={isFull}
                  isAuthenticated={!!session}
                />
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
