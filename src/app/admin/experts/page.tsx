import { prisma } from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Award } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { requireAdminPage } from '@/lib/admin-page';

export const dynamic = 'force-dynamic';

export default async function AdminExpertsPage() {
  await requireAdminPage();
  const experts = await prisma.expert.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <>
      <AdminHeader
        title="Experts Management"
        description="Manage fitness experts and coaches"
      />

      <div className="space-y-6 p-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-charcoal/70">
              {experts.length} {experts.length === 1 ? 'expert' : 'experts'} total
            </p>
          </div>
          <Link
            href="/admin/experts/new"
            className="btn-primary-ac flex items-center gap-2 text-sm"
          >
            <Plus className="h-5 w-5" />
            New Expert
          </Link>
        </div>

        {experts.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-charcoal/10 bg-white p-12 text-center shadow-sm">
            <Award className="h-16 w-16 text-charcoal/40" />
            <h3 className="mt-4 font-heading text-xl font-semibold text-charcoal">No experts yet</h3>
            <p className="mt-2 text-charcoal/70">Get started by adding your first expert</p>
            <Link
              href="/admin/experts/new"
              className="btn-primary-ac mt-6 inline-flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add Expert
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {experts.map((expert) => (
              <div
                key={expert.id}
                className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition-colors hover:bg-light-grey/50"
              >
                <div className="mb-4 flex justify-center">
                  {expert.image ? (
                    <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-charcoal/10">
                      <Image
                        src={expert.image}
                        alt={expert.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-charcoal/10 bg-light-grey">
                      <Award className="h-10 w-10 text-charcoal/40" />
                    </div>
                  )}
                </div>

                <h3 className="text-center font-heading text-xl font-semibold text-charcoal">
                  {expert.name}
                </h3>
                <p className="mt-1 text-center text-sm font-medium text-charcoal/70">
                  {expert.title}
                </p>

                {expert.bio && (
                  <p className="mt-3 line-clamp-3 text-sm text-charcoal/70">{expert.bio}</p>
                )}

                {expert.specialties.length > 0 && (
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {expert.specialties.slice(0, 3).map((specialty, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-warm-beige px-2 py-1 text-xs text-charcoal"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/admin/experts/${expert.id}/edit`}
                    className="flex-1 rounded-xl border border-charcoal/20 bg-white px-3 py-2 text-center text-sm font-semibold text-charcoal transition-colors hover:bg-light-grey"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    id={expert.id}
                    endpoint="/api/admin/experts"
                    itemName={expert.name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
