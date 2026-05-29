"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, CalendarCheck, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { toggleRsvp } from "@/app/actions/events";

interface RsvpButtonProps {
  eventId: string;
  isInitialRsvpd: boolean;
  isFull: boolean;
  isAuthenticated: boolean;
}

export default function RsvpButton({
  eventId,
  isInitialRsvpd,
  isFull,
  isAuthenticated,
}: RsvpButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRsvpd, setIsRsvpd] = useState(isInitialRsvpd);

  const handleRsvp = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/signin?callbackUrl=/events/${eventId}`);
      return;
    }

    startTransition(async () => {
      try {
        const res = await toggleRsvp(eventId);
        if (res?.error) {
          alert(res.error);
        } else if (res?.success) {
          setIsRsvpd(!!res.isRsvpd);
          router.refresh();
        }
      } catch (err) {
        console.error(err);
        alert("An error occurred. Please try again.");
      }
    });
  };

  if (isRsvpd) {
    return (
      <Button
        variant="secondary"
        onClick={handleRsvp}
        disabled={isPending}
        className="w-full py-3.5 border border-emerald-500/25 bg-emerald-500/10 hover:bg-red-500/10 hover:border-red-500/30 text-emerald-400 hover:text-red-400 group/rsvp"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <>
            <span className="flex items-center justify-center gap-1.5 group-hover/rsvp:hidden">
              <Check className="h-4 w-4" /> Going (Attending)
            </span>
            <span className="hidden group-hover/rsvp:flex items-center justify-center gap-1.5">
              <X className="h-4 w-4" /> Cancel Reservation
            </span>
          </>
        )}
      </Button>
    );
  }

  if (isFull) {
    return (
      <Button variant="outline" disabled className="w-full py-3.5 border-zinc-800 text-zinc-500 bg-zinc-950/20">
        Fully Booked
      </Button>
    );
  }

  return (
    <Button
      variant="primary"
      onClick={handleRsvp}
      disabled={isPending}
      className="w-full py-3.5 bg-gradient-to-r from-brand-primary via-brand-glow to-brand-secondary text-white font-semibold"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
      ) : (
        <span className="flex items-center gap-2">
          <CalendarCheck className="h-5 w-5" />
          RSVP for this Event
        </span>
      )}
    </Button>
  );
}
