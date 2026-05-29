import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import EventForm from "@/components/EventForm";

interface EditEventPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Edit Event | NexEvent",
  description: "Modify your event details and capacity properties.",
};

export default async function EditEventPage({ params }: EditEventPageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/auth/signin");
  }

  const { id } = await params;

  const event = await db.event.findUnique({
    where: { id },
  });

  if (!event) {
    notFound();
  }

  // Prevent editing other host's events
  if (event.creatorId !== session.user.id) {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-7xl mx-auto py-4">
      <EventForm initialData={event} isEditing={true} />
    </div>
  );
}
