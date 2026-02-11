import EventCreateForm from "./partials/event-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create Event | AthleteCult" };

export default async function CreateEventPage() {
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
            Create <span className="font-handwriting text-primary text-5xl md:text-6xl">Event</span>
          </h1>
          <p className="mt-2 text-lg text-charcoal/60">Share your event with the community</p>
        </header>

        <div className="rounded-[2.5rem] border border-charcoal/10 bg-white p-8 shadow-2xl md:p-12">
          <EventCreateForm userRole={user?.role} />
        </div>
      </div>
    </main>
  );
}
