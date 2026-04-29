import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canManageEvent } from "@/lib/auth";
import EditEventForm from "./partials/edit-form";

export const dynamic = "force-dynamic";

interface EditEventPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditEventPage(props: EditEventPageProps) {
  const params = await props.params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/signin?callbackUrl=/events/${params.slug}/edit`);
  }

  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    include: {
      registrationTypes: { orderBy: { price: 'asc' } },
    }
  }) as any;

  if (!event || event.deletedAt) {
    return notFound();
  }

  if (!canManageEvent(user, event.organizerId)) {
    redirect(`/events/${params.slug}`);
  }

  return (
    <main className="min-h-screen bg-white text-charcoal">
      <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
            Edit <span className="font-handwriting text-primary text-5xl md:text-6xl">Event</span>
          </h1>
          <p className="mt-2 text-lg text-charcoal/60">Update your event details</p>
        </header>

        <div className="rounded-[2.5rem] border border-charcoal/10 bg-white p-8 shadow-2xl md:p-12">
          <EditEventForm event={event} />
        </div>
      </div>
    </main>
  );
}
