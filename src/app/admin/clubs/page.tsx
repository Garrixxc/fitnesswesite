'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { DeleteButton } from '@/components/admin/DeleteButton';
import {
  Plus, Search, MapPin, Building2, ExternalLink,
  CheckCircle2, Trophy, Users, Calendar, Filter,
  ShieldCheck, AlertTriangle
} from 'lucide-react';
import { Sport, ClubType, DataQualityStatus } from '@/generated/client';

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  const fetchClubs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clubs?page=${page}&search=${search}`);
      const data = await res.json();
      setClubs(data.clubs || []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      console.error('Error fetching clubs:', error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClubs(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchClubs]);

  const getStatusColor = (status: DataQualityStatus) => {
    switch (status) {
      case 'COMPLETE': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
      case 'PARTIAL': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'NEEDS_INPUT': return 'bg-red-500/10 text-red-600 border-red-500/20';
      default: return 'bg-charcoal/5 text-charcoal/50 border-charcoal/10';
    }
  };

  return (
    <div className="min-h-screen bg-warm-beige/10">
      <AdminHeader
        title="Manage Clubs"
        description="Monitor and curate the global directory of athlete communities"
      />

      <div className="p-8">
        {/* Filters and Actions */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <input
              type="text"
              placeholder="Search by name, city or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-charcoal/10 bg-white py-3 pl-11 pr-4 outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/5"
            />
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin/clubs/new"
              className="flex items-center gap-2 rounded-2xl bg-charcoal px-6 py-3 font-bold text-white transition-all hover:bg-primary shadow-lg shadow-charcoal/10"
            >
              <Plus className="h-5 w-5" />
              Add Club
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-3xl bg-white/50 border border-charcoal/5" />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-charcoal/20 bg-white/50 py-20">
            <Building2 className="mb-4 h-12 w-12 text-charcoal/20" />
            <h3 className="text-xl font-bold text-charcoal/40">No clubs found</h3>
            <p className="text-charcoal/30">Try adjusting your search or add a new club.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {clubs.map((club) => (
                <div
                  key={club.id}
                  className="group relative overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white p-6 transition-all hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5"
                >
                  {/* Badges Overlay */}
                  <div className="absolute right-6 top-6 flex flex-col items-end gap-2">
                    {club.verified && (
                      <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 border border-blue-500/20">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </div>
                    )}
                    <div className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(club.dataQualityStatus)}`}>
                      {club.dataQualityStatus}
                    </div>
                  </div>

                  <div className="flex items-start gap-6">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-light-grey/50 border border-charcoal/5">
                      {club.logo ? (
                        <Image
                          src={club.logo}
                          alt={club.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Building2 className="h-8 w-8 text-charcoal/20" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 pr-16">
                      <h3 className="line-clamp-1 font-heading text-xl font-bold text-charcoal group-hover:text-primary transition-colors">
                        {club.name}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-sm text-charcoal/40 font-medium">
                        {club.tagline || club.city || club.location || 'No location set'}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-lg bg-charcoal/5 px-2 py-1 text-[10px] font-bold text-charcoal/60 uppercase tracking-tighter">
                          {club.primarySport}
                        </span>
                        <span className="rounded-lg bg-charcoal/5 px-2 py-1 text-[10px] font-bold text-charcoal/60 uppercase tracking-tighter">
                          {club.clubType.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-charcoal/5 pt-6">
                    <div className="flex gap-2">
                      {club.website && (
                        <a href={club.website} target="_blank" rel="noopener noreferrer" className="rounded-xl p-2 text-charcoal/30 hover:bg-light-grey hover:text-primary transition-all">
                          <Globe className="h-4 w-4" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/clubs/${club.id}/edit`}
                        className="rounded-xl bg-light-grey px-4 py-2 text-xs font-bold text-charcoal transition-all hover:bg-charcoal hover:text-white"
                      >
                        Edit Detail
                      </Link>
                      <DeleteButton
                        id={club.id}
                        endpoint="/api/admin/clubs"
                        itemName={club.name}
                        onSuccess={() => fetchClubs(pagination.page)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => fetchClubs(i + 1)}
                    className={`h-10 w-10 rounded-xl font-bold transition-all ${pagination.page === i + 1
                      ? 'bg-charcoal text-white shadow-lg'
                      : 'bg-white text-charcoal hover:bg-light-grey'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Globe({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
