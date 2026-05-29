"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CalendarCheck, CalendarDays, Plus, Eye, Edit, Trash2, CalendarX, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import DeleteEventButton from "./DeleteEventButton";

interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  capacity: number;
  rsvps: Array<{ id: string }>;
  creator?: {
    name: string | null;
  };
}

interface RsvpItem {
  id: string;
  event: EventItem;
}

interface DashboardTabsProps {
  hostedEvents: EventItem[];
  attendingRsvps: RsvpItem[];
}

export default function DashboardTabs({ hostedEvents, attendingRsvps }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<"attending" | "hosting">("attending");

  return (
    <div className="space-y-6">
      {/* Dynamic Tab Switchers */}
      <div className="flex border-b border-zinc-800/80">
        <button
          onClick={() => setActiveTab("attending")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all cursor-pointer ${
            activeTab === "attending"
              ? "border-brand-primary text-brand-glow"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <CalendarCheck className="h-4 w-4" />
          Events Attending ({attendingRsvps.length})
        </button>

        <button
          onClick={() => setActiveTab("hosting")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all cursor-pointer ${
            activeTab === "hosting"
              ? "border-brand-primary text-brand-glow"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Events Hosting ({hostedEvents.length})
        </button>
      </div>

      {/* Attending Tab Panel */}
      {activeTab === "attending" && (
        <div>
          {attendingRsvps.length === 0 ? (
            <div className="text-center py-16 glass-effect rounded-2xl border border-dashed border-zinc-800 space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500">
                <CalendarX className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-zinc-200">Not attending any events yet</h3>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Browse the explore page to find conferences, socials, or workshops, and RSVP to secure your seat.
                </p>
              </div>
              <Link href="/">
                <Button variant="secondary" size="sm" className="mt-2 text-xs">
                  Discover Events
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendingRsvps.map(({ id: rsvpId, event }) => {
                const dateStr = new Date(event.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });

                return (
                  <Card key={event.id} className="flex flex-col justify-between border-zinc-900 shadow-md p-5 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="rounded-lg bg-zinc-950 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-brand-glow border border-brand-primary/10">
                          {event.category}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{dateStr}</span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {event.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-zinc-900">
                      <div className="flex justify-between items-center text-[10px] text-zinc-400">
                        <span>Time: {event.time}</span>
                        <span>Location: {event.location}</span>
                      </div>

                      <div className="flex gap-2">
                        <Link href={`/events/${event.id}`} className="w-1/2">
                          <Button variant="outline" size="sm" className="w-full text-xs py-2">
                            <Eye className="h-3.5 w-3.5 mr-1" /> View Detail
                          </Button>
                        </Link>
                        
                        <Link href={`/events/${event.id}`} className="w-1/2">
                          <Button variant="secondary" size="sm" className="w-full text-xs py-2 text-red-400 hover:bg-red-500/10">
                            Cancel RSVP
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Hosting Tab Panel */}
      {activeTab === "hosting" && (
        <div>
          {hostedEvents.length === 0 ? (
            <div className="text-center py-16 glass-effect rounded-2xl border border-dashed border-zinc-800 space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500">
                <Plus className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-zinc-200">You are not hosting any events</h3>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Organize physical meetings or online webinars, and invite attendees to register.
                </p>
              </div>
              <Link href="/events/new">
                <Button variant="primary" size="sm" className="mt-2 text-xs">
                  Create First Event
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hostedEvents.map((event) => {
                const dateStr = new Date(event.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                
                const percentFilled = Math.min(100, Math.round((event.rsvps.length / event.capacity) * 100));

                return (
                  <Card key={event.id} className="flex flex-col justify-between border-zinc-900 shadow-md p-5 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="rounded-lg bg-zinc-950 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-brand-glow border border-brand-primary/10">
                          {event.category}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{dateStr}</span>
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {event.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-zinc-900">
                      {/* Live capacity meter */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                          <span>Registrations</span>
                          <span>{percentFilled}% Filled</span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-zinc-900 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-300"
                            style={{ width: `${percentFilled}%` }}
                          />
                        </div>
                        <div className="text-[9px] text-zinc-500 text-right">
                          {event.rsvps.length} / {event.capacity} seats filled
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <Link href={`/events/${event.id}`} className="w-full">
                          <Button variant="outline" size="sm" className="w-full text-[10px] px-0 h-8">
                            <Eye className="h-3 w-3 mr-0.5" /> View
                          </Button>
                        </Link>

                        <Link href={`/events/${event.id}/edit`} className="w-full">
                          <Button variant="secondary" size="sm" className="w-full text-[10px] px-0 h-8 border border-zinc-800">
                            <Edit className="h-3 w-3 mr-0.5" /> Edit
                          </Button>
                        </Link>
                        
                        <DeleteEventButton eventId={event.id} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
