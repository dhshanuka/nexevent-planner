"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { deleteEvent } from "@/app/actions/events";

interface DeleteEventButtonProps {
  eventId: string;
}

export default function DeleteEventButton({ eventId }: DeleteEventButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you absolutely sure you want to cancel and delete this event? This action is permanent and will cancel all active RSVPs."
    );

    if (!confirmed) return;

    startTransition(async () => {
      try {
        const res = await deleteEvent(eventId);
        if (res?.error) {
          alert(res.error);
        } else if (res?.success) {
          router.push("/dashboard");
          router.refresh();
        }
      } catch (err) {
        console.error(err);
        alert("An error occurred while deleting the event.");
      }
    });
  };

  return (
    <Button
      variant="outline"
      onClick={handleDelete}
      disabled={isPending}
      className="border-red-500/20 text-red-400 hover:bg-red-500/10 hover:border-red-500/30 flex items-center justify-center gap-1.5"
    >
      {isPending ? (
        <Loader2 className="h-4.5 w-4.5 animate-spin mr-1.5" />
      ) : (
        <Trash2 className="h-4.5 w-4.5 mr-1.5" />
      )}
      Delete Event
    </Button>
  );
}
