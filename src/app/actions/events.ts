"use server";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Zod Event Schema
const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  location: z.string().min(3, "Location details or a virtual link is required"),
  category: z.string().min(1, "Category is required"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1 seat"),
});

export async function createEvent(prevState: any, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return { error: "You must be signed in to host an event." };
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const dateVal = formData.get("date") as string;
  const time = formData.get("time") as string;
  const location = formData.get("location") as string;
  const category = formData.get("category") as string;
  const capacityVal = formData.get("capacity") as string;

  const result = eventSchema.safeParse({
    title,
    description,
    date: dateVal,
    time,
    location,
    category,
    capacity: capacityVal,
  });

  if (!result.success) {
    return { error: result.error.issues[0]?.message || "Validation failed" };
  }

  try {
    const newEvent = await db.event.create({
      data: {
        title: result.data.title,
        description: result.data.description,
        date: new Date(result.data.date),
        time: result.data.time,
        location: result.data.location,
        category: result.data.category,
        capacity: result.data.capacity,
        creatorId: session.user.id,
      },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    return { success: true, eventId: newEvent.id };
  } catch (err) {
    console.error("Create event error:", err);
    return { error: "Failed to create event. Please try again." };
  }
}

export async function updateEvent(eventId: string, prevState: any, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return { error: "You must be signed in to modify an event." };
  }

  const event = await db.event.findUnique({
    where: { id: eventId },
  });

  if (!event || event.creatorId !== session.user.id) {
    return { error: "You are not authorized to update this event." };
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const dateVal = formData.get("date") as string;
  const time = formData.get("time") as string;
  const location = formData.get("location") as string;
  const category = formData.get("category") as string;
  const capacityVal = formData.get("capacity") as string;

  const result = eventSchema.safeParse({
    title,
    description,
    date: dateVal,
    time,
    location,
    category,
    capacity: capacityVal,
  });

  if (!result.success) {
    return { error: result.error.issues[0]?.message || "Validation failed" };
  }

  try {
    await db.event.update({
      where: { id: eventId },
      data: {
        title: result.data.title,
        description: result.data.description,
        date: new Date(result.data.date),
        time: result.data.time,
        location: result.data.location,
        category: result.data.category,
        capacity: result.data.capacity,
      },
    });

    revalidatePath("/");
    revalidatePath(`/events/${eventId}`);
    revalidatePath("/dashboard");
    return { success: true, eventId };
  } catch (err) {
    console.error("Update event error:", err);
    return { error: "Failed to update event. Please try again." };
  }
}

export async function deleteEvent(eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return { error: "You must be signed in to delete this event." };
  }

  const event = await db.event.findUnique({
    where: { id: eventId },
  });

  if (!event || event.creatorId !== session.user.id) {
    return { error: "You are not authorized to delete this event." };
  }

  try {
    await db.event.delete({
      where: { id: eventId },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete event error:", err);
    return { error: "Failed to delete the event." };
  }
}

export async function toggleRsvp(eventId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return { error: "You must be signed in to RSVP." };
  }

  const userId = session.user.id;

  try {
    const event = await db.event.findUnique({
      where: { id: eventId },
      include: { rsvps: true },
    });

    if (!event) {
      return { error: "Event not found." };
    }

    const existingRsvp = await db.rsvp.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (existingRsvp) {
      // User is already going, cancel RSVP
      await db.rsvp.delete({
        where: {
          userId_eventId: {
            userId,
            eventId,
          },
        },
      });
      revalidatePath(`/events/${eventId}`);
      revalidatePath("/dashboard");
      return { success: true, isRsvpd: false };
    } else {
      // Enforce capacity bounds
      if (event.rsvps.length >= event.capacity) {
        return { error: "This event is currently full!" };
      }

      await db.rsvp.create({
        data: {
          userId,
          eventId,
          status: "GOING",
        },
      });
      
      revalidatePath(`/events/${eventId}`);
      revalidatePath("/dashboard");
      return { success: true, isRsvpd: true };
    }
  } catch (err) {
    console.error("RSVP toggler error:", err);
    return { error: "Failed to process RSVP request." };
  }
}
