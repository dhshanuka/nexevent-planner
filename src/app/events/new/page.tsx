import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import EventForm from "@/components/EventForm";

export const metadata = {
  title: "Host Event | NexEvent",
  description: "Create and publish your upcoming virtual or physical events.",
};

export default async function NewEventPage() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/auth/signin?callbackUrl=/events/new");
  }

  return (
    <div className="max-w-7xl mx-auto py-4">
      <EventForm />
    </div>
  );
}
