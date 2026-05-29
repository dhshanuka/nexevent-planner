"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon, Clock, MapPin, Users, Tag, AlignLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createEvent, updateEvent } from "@/app/actions/events";

interface EventFormProps {
  initialData?: {
    id: string;
    title: string;
    description: string;
    date: Date;
    time: string;
    location: string;
    category: string;
    capacity: number;
  };
  isEditing?: boolean;
}

const CATEGORIES = ["Conference", "Workshop", "Meetup", "Social", "Concert", "Sports"];

export default function EventForm({ initialData, isEditing = false }: EventFormProps) {
  const router = useRouter();

  // Local Form States
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [date, setDate] = useState(
    initialData?.date ? new Date(initialData.date).toISOString().split("T")[0] : ""
  );
  const [time, setTime] = useState(initialData?.time || "");
  const [location, setLocation] = useState(initialData?.location || "");
  const [category, setCategory] = useState(initialData?.category || CATEGORIES[0]);
  const [capacity, setCapacity] = useState(initialData?.capacity || 50);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !date || !time || !location || !category || !capacity) {
      setError("Please fill out all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("date", date);
      formData.append("time", time);
      formData.append("location", location);
      formData.append("category", category);
      formData.append("capacity", String(capacity));

      let res;
      if (isEditing && initialData?.id) {
        res = await updateEvent(initialData.id, null, formData);
      } else {
        res = await createEvent(null, formData);
      }

      if (res?.error) {
        setError(res.error);
      } else if (res?.success && res.eventId) {
        router.push(`/events/${res.eventId}`);
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* Inputs Form (8 cols on large screens) */}
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            {isEditing ? "Modify Your Event" : "Host a New Gathering"}
          </h2>
          <p className="text-sm text-zinc-400">
            Provide the details below to publish your event.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-effect p-6 sm:p-8 rounded-2xl space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Title */}
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Event Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Next.js Architecture Masterclass"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 px-4 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-brand-primary"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Category *
              </label>
              <div className="relative">
                <Tag className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 outline-none transition-colors focus:border-brand-primary cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900 text-zinc-100">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Capacity */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Max Capacity (Attendees) *
              </label>
              <div className="relative">
                <Users className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <input
                  type="number"
                  min="1"
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 outline-none transition-colors focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Event Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 outline-none transition-colors focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Time */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Start Time *
              </label>
              <div className="relative">
                <Clock className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 outline-none transition-colors focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Location */}
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Location Details (or Video Link for Virtual Events) *
              </label>
              <div className="relative">
                <MapPin className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Zoom link or 5th Avenue, NYC"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Description */}
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Detailed Description *
              </label>
              <div className="relative">
                <AlignLeft className="absolute top-3.5 left-3.5 h-4 w-4 text-zinc-500 pointer-events-none" />
                <textarea
                  required
                  rows={5}
                  placeholder="Tell people what your event is about, what they will learn, and what they need to prepare..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-brand-primary resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
              className="w-1/3 py-3"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="w-2/3 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary"
            >
              {isEditing ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </form>
      </div>

      {/* Live Preview Column (5 cols on large screens) */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-brand-glow">
            Live Preview
          </h2>
          <p className="text-xs text-zinc-400">
            This is how your event card will appear on the explore page.
          </p>
        </div>

        {/* Mock Event Card */}
        <Card className="overflow-hidden border-zinc-800 shadow-xl group">
          {/* Custom Header Graphic */}
          <div className="relative h-44 w-full bg-gradient-to-br from-brand-primary/20 via-brand-secondary/10 to-zinc-900 border-b border-zinc-800/60 flex items-center justify-center">
            <div className="absolute top-3 right-3 rounded-lg bg-zinc-950/80 px-3 py-1 text-xs font-semibold text-brand-glow border border-brand-primary/20">
              {category || "Category"}
            </div>
            <CalendarIcon className="h-12 w-12 text-zinc-600/70 group-hover:scale-110 transition-transform duration-500" />
          </div>

          {/* Body Content */}
          <div className="p-5 space-y-4">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white tracking-tight line-clamp-1">
                {title || "Your Event Title Here"}
              </h3>
              <p className="text-xs text-zinc-400 line-clamp-2 min-h-[2rem]">
                {description || "Provide an inviting description of your event. Keep it descriptive, engaging, and clear."}
              </p>
            </div>

            {/* Event Meta Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs text-zinc-400 border-t border-zinc-800/80 pt-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-brand-primary/70 shrink-0" />
                <span className="truncate">
                  {date ? new Date(date).toLocaleDateString(undefined, { dateStyle: "medium" }) : "May 29, 2026"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-primary/70 shrink-0" />
                <span className="truncate">{time || "12:00 PM"}</span>
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <MapPin className="h-4 w-4 text-brand-secondary/70 shrink-0" />
                <span className="truncate">{location || "Virtual or Location Address"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-brand-glow/70 shrink-0" />
                <span className="truncate">0 / {capacity} seats filled</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
