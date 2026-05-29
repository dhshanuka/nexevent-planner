"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Calendar as CalendarIcon, Clock, MapPin, Users, CalendarDays, ArrowRight } from "lucide-react";
import { Card } from "./ui/card";
import { Avatar } from "./ui/avatar";
import { Button } from "./ui/button";

interface EventWithRelations {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  capacity: number;
  creator: {
    name: string | null;
  };
  rsvps: Array<{ id: string }>;
}

interface EventExplorerProps {
  initialEvents: EventWithRelations[];
}

const CATEGORIES = ["All", "Conference", "Workshop", "Meetup", "Social", "Concert", "Sports"];

export default function EventExplorer({ initialEvents }: EventExplorerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Filtering filter logic
  const filteredEvents = initialEvents.filter((event) => {
    const matchesCategory = category === "All" || event.category === category;
    
    const searchLower = search.toLowerCase();
    const matchesSearch =
      event.title.toLowerCase().includes(searchLower) ||
      event.description.toLowerCase().includes(searchLower) ||
      event.location.toLowerCase().includes(searchLower);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-10">
      {/* Search & Filters Widget Bar */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-y border-white/5 py-6">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute top-3.5 left-4 h-4.5 w-4.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search events by title, description or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/30 py-3 pl-11 pr-4 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-brand-primary focus:bg-zinc-900/60"
          />
        </div>

        {/* Categories Pills scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none max-w-full">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                    : "glass-effect text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-20 glass-effect rounded-2xl border border-dashed border-zinc-800 space-y-4">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-zinc-200">No events found</h3>
            <p className="text-sm text-zinc-500 max-w-xs mx-auto">
              We couldn't find any upcoming events matching "{search || category}". Try adjusting your keywords.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const totalRsvps = event.rsvps.length;
            const percentFilled = Math.min(100, Math.round((totalRsvps / event.capacity) * 100));
            const seatsRemaining = Math.max(0, event.capacity - totalRsvps);

            // Formatted date
            const dateStr = new Date(event.date).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            return (
              <Card key={event.id} className="flex flex-col h-full overflow-hidden border-zinc-900 group shadow-lg">
                {/* Header Banner Graphic */}
                <div className="relative h-44 w-full bg-gradient-to-br from-brand-primary/10 via-brand-secondary/5 to-zinc-950 border-b border-zinc-900 flex items-center justify-center">
                  <div className="absolute top-3.5 right-3.5 rounded-lg bg-zinc-950/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-glow border border-brand-primary/20 backdrop-blur-md">
                    {event.category}
                  </div>
                  <CalendarDays className="h-10 w-10 text-zinc-800 group-hover:scale-110 transition-transform duration-500" />
                </div>

                {/* Card Info Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-brand-primary tracking-widest">
                        {event.category}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-600">•</span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{dateStr}</span>
                    </div>

                    <Link href={`/events/${event.id}`}>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight group-hover:text-brand-glow transition-colors line-clamp-1">
                        {event.title}
                      </h3>
                    </Link>
                    
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 min-h-[2rem]">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-zinc-900">
                    {/* Time & Location details */}
                    <div className="grid grid-cols-2 gap-2.5 text-[11px] text-zinc-400">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Clock className="h-3.5 w-3.5 text-brand-primary/70 shrink-0" />
                        <span className="truncate">{event.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="h-3.5 w-3.5 text-brand-secondary/70 shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    {/* Capacity Indicator gauge */}
                    <div className="space-y-1 pt-1">
                      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-300"
                          style={{ width: `${percentFilled}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-zinc-500 font-medium">
                        <span>{totalRsvps} RSVP'd</span>
                        <span className="text-brand-glow">{seatsRemaining} seats left</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-900">
                    <div className="flex items-center gap-2">
                      <Avatar name={event.creator.name} size="sm" className="h-7 w-7 text-[10px]" />
                      <span className="text-[10px] text-zinc-400 font-medium truncate max-w-[80px]">
                        {event.creator.name}
                      </span>
                    </div>

                    <Link href={`/events/${event.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 py-0 px-3 text-[11px] font-semibold text-brand-glow flex items-center gap-1">
                        View Details
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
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
  );
}
