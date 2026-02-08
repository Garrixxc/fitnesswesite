'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { MapPin, User as UserIcon, Sparkles, Heart, Bell, Calendar, Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { AthleteCard } from './_components/AthleteCard';
import { MySeason } from './_components/MySeason';
import { SavedEventsList } from './_components/SavedEventsList';
import { SportChips } from './_components/SportChips';
import { EventTypeChips } from './_components/EventTypeChips';
import { GoalSelector } from './_components/GoalSelector';
import { FitnessLevelSelector } from './_components/FitnessLevelSelector';
import { NotificationPreferences } from './_components/NotificationPreferences';
import { ProfileCompleteness } from './_components/ProfileCompleteness';

type UserData = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
};

type PreferencesData = {
  displayName: string | null;
  homeCity: string | null;
  sports: string[];
  eventTypesBySport: Record<string, string[]>;
  goal: string | null;
  fitnessLevel: string | null;
  notifications: {
    newEventsInCity: boolean;
    newEventsInSports: boolean;
    featuredEvents: boolean;
  };
  availability: string[];
  mantra: string | null;
  isPublic: boolean;
  publicProfileSlug: string | null;
  trainingFocus: string | null;
  monthIntention: string | null;
};

type SavedEvent = {
  id: string;
  reminderDays: number | null;
  event: {
    id: string;
    slug: string;
    title: string;
    sport: string;
    startDate: string;
    location: string;
    city: string | null;
    coverImage: string | null;
  };
};

type NextEvent = {
  id: string;
  slug: string;
  title: string;
  sport: string;
  startDate: string;
  location: string;
  city: string | null;
  coverImage: string | null;
} | null;

interface ProfilePageClientProps {
  initialUser: UserData;
  initialPreferences: PreferencesData;
  initialSavedEvents: SavedEvent[];
  initialNextEvent: NextEvent;
  initialCompleteness: number;
}

const AVAILABILITY_OPTIONS = ['Weekends', 'Weekdays', 'Early mornings'];

export function ProfilePageClient({
  initialUser,
  initialPreferences,
  initialSavedEvents,
  initialNextEvent,
  initialCompleteness,
}: ProfilePageClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [completeness, setCompleteness] = useState(initialCompleteness);

  const [formData, setFormData] = useState<PreferencesData>(initialPreferences);
  const [savedEvents, setSavedEvents] = useState<SavedEvent[]>(initialSavedEvents);
  const [nextEvent, setNextEvent] = useState<NextEvent>(initialNextEvent);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to save preferences');

      const data = await res.json();
      setCompleteness(data.completeness);

      // Update public profile slug if it was generated
      if (data.preferences.publicProfileSlug) {
        setFormData((prev) => ({
          ...prev,
          publicProfileSlug: data.preferences.publicProfileSlug,
        }));
      }

      toast.success('Preferences saved successfully!');
      router.refresh();
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    router.refresh();
  };

  const toggleAvailability = (option: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.includes(option)
        ? prev.availability.filter((a) => a !== option)
        : [...prev.availability, option],
    }));
  };

  return (
    <div className="min-h-screen bg-[#f6f6f3]">
      {/* Hero Header */}
      <section className="border-b border-charcoal/10 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8 md:py-12">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            {/* Avatar + Name */}
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-white shadow-lg md:h-24 md:w-24">
                {initialUser.image ? (
                  <Image
                    src={initialUser.image}
                    alt={formData.displayName || initialUser.name || 'Athlete'}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-light-grey text-2xl font-bold text-charcoal md:text-3xl">
                    {(formData.displayName || initialUser.name || initialUser.email).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-charcoal md:text-3xl">
                  {formData.displayName || initialUser.name || 'Athlete'}
                </h1>
                <p className="mt-1 text-sm text-charcoal/60">{initialUser.email}</p>
                {formData.homeCity && (
                  <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/70">
                    <MapPin className="h-3.5 w-3.5" />
                    {formData.homeCity}
                  </p>
                )}
              </div>
            </div>

            {/* Title */}
            <div className="text-left md:text-right">
              <p className="text-xs uppercase tracking-widest text-charcoal/40">Your Athlete</p>
              <p className="mt-1 font-handwriting text-4xl text-charcoal md:text-5xl">
                Profile
              </p>
            </div>
          </div>

          {/* Profile Completeness */}
          <div className="mt-8">
            <ProfileCompleteness percentage={completeness} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-6 py-8 md:py-12">
        <div className="space-y-12">
          {/* Shareable AthleteCard */}
          <div>
            <h2 className="mb-6 text-xl font-bold text-charcoal md:text-2xl">
              Your <span className="font-handwriting text-primary text-2xl md:text-3xl">AthleteCard</span>
            </h2>
            <div className="mx-auto max-w-md">
              <AthleteCard
                displayName={formData.displayName}
                homeCity={formData.homeCity}
                sports={formData.sports}
                goal={formData.goal}
                mantra={formData.mantra}
                image={initialUser.image}
                isPublic={formData.isPublic}
                publicProfileSlug={formData.publicProfileSlug}
                onTogglePublic={(isPublic) => {
                  setFormData({ ...formData, isPublic });
                  // Auto-save when toggling public
                  setTimeout(handleSave, 100);
                }}
              />
            </div>
          </div>

          {/* My Season */}
          <div>
            <h2 className="mb-6 text-xl font-bold text-charcoal md:text-2xl">
              My <span className="font-handwriting text-primary text-2xl md:text-3xl">Season</span>
            </h2>
            <MySeason
              nextEvent={nextEvent}
              trainingFocus={formData.trainingFocus}
              monthIntention={formData.monthIntention}
              onTrainingFocusChange={(focus) => setFormData({ ...formData, trainingFocus: focus })}
              onMonthIntentionChange={(intention) => setFormData({ ...formData, monthIntention: intention })}
            />
          </div>

          {/* Preferences */}
          <div>
            <h2 className="mb-6 text-xl font-bold text-charcoal md:text-2xl">
              Set your <span className="font-handwriting text-primary text-2xl md:text-3xl">preferences</span>
            </h2>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Card 1: Basic Info */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <UserIcon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Basic Info</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={formData.displayName || ''}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      placeholder="How should we call you?"
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Email (Read-only)
                    </label>
                    <input
                      type="email"
                      value={initialUser.email}
                      disabled
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-light-grey/50 px-4 py-3 text-charcoal/60"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Home City
                    </label>
                    <input
                      type="text"
                      value={formData.homeCity || ''}
                      onChange={(e) => setFormData({ ...formData, homeCity: e.target.value })}
                      placeholder="e.g., Bangalore"
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Sports & Event Types */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Sports & Events</h3>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Sports you're into
                    </label>
                    <div className="mt-3">
                      <SportChips
                        selected={formData.sports}
                        onChange={(sports) => setFormData({ ...formData, sports })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Preferred event types
                    </label>
                    <div className="mt-3">
                      <EventTypeChips
                        selectedSports={formData.sports}
                        eventTypesBySport={formData.eventTypesBySport}
                        onChange={(eventTypesBySport) => setFormData({ ...formData, eventTypesBySport })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Goals & Fitness Level */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Goals & Level</h3>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      What's your goal?
                    </label>
                    <div className="mt-3">
                      <GoalSelector
                        selected={formData.goal}
                        onChange={(goal) => setFormData({ ...formData, goal })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Fitness Level
                    </label>
                    <div className="mt-3">
                      <FitnessLevelSelector
                        selected={formData.fitnessLevel}
                        onChange={(fitnessLevel) => setFormData({ ...formData, fitnessLevel })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 4: Notifications */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Bell className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Notifications</h3>
                </div>

                <NotificationPreferences
                  notifications={formData.notifications}
                  onChange={(notifications) => setFormData({ ...formData, notifications })}
                />
              </div>

              {/* Card 5: Optional Preferences */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8 lg:col-span-2">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Optional Preferences</h3>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      When are you usually available?
                    </label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {AVAILABILITY_OPTIONS.map((option) => {
                        const isSelected = formData.availability.includes(option);
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => toggleAvailability(option)}
                            className={`
                              flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-medium transition-all
                              ${isSelected
                                ? 'bg-charcoal text-white'
                                : 'border border-charcoal/15 bg-white text-charcoal hover:bg-light-grey'
                              }
                            `}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">
                      Your mantra or inspiration
                    </label>
                    <input
                      type="text"
                      value={formData.mantra || ''}
                      onChange={(e) => setFormData({ ...formData, mantra: e.target.value })}
                      placeholder="e.g., One step at a time"
                      className="mt-3 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal placeholder:text-charcoal/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button - Desktop */}
            <div className="mt-8 hidden justify-end md:flex">
              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="rounded-full bg-charcoal px-10 py-4 font-bold text-white shadow-lg transition-all hover:bg-charcoal/90 active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </div>

          {/* Saved Events */}
          <div>
            <div className="mb-6 flex items-center gap-3">
              <h2 className="text-xl font-bold text-charcoal md:text-2xl">
                Saved <span className="font-handwriting text-primary text-2xl md:text-3xl">Events</span>
              </h2>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <span className="text-sm font-bold text-primary">{savedEvents.length}</span>
              </div>
            </div>
            <SavedEventsList savedEvents={savedEvents} onRefresh={handleRefresh} />
          </div>
        </div>
      </section>

      {/* Sticky Save Button - Mobile */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-charcoal/10 bg-white p-4 shadow-lg md:hidden">
        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="w-full rounded-full bg-charcoal py-4 font-bold text-white transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
}
