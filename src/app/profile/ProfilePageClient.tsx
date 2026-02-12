'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { MapPin, User as UserIcon, Sparkles, Heart, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { CultCard } from './_components/CultCard';
import { SportChips } from './_components/SportChips';
import { EventTypeChips } from './_components/EventTypeChips';
import { GoalSelector } from './_components/GoalSelector';
import { FitnessLevelSelector } from './_components/FitnessLevelSelector';
import { ProfileCompleteness } from './_components/ProfileCompleteness';
import { MyRegistrations } from './_components/MyRegistrations';

type UserData = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  nationality: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  emergencyContactRelation: string | null;
  bloodGroup: string | null;
  medicalConditions: string | null;
  allergies: string | null;
  medications: string | null;
  idProofType: string | null;
  idProofNumber: string | null;
  tshirtSize: string | null;
  runningCategory: string | null;
  occupation: string | null;
  organization: string | null;
};

type PreferencesData = {
  // Original Preferences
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
} & Omit<UserData, 'id' | 'email' | 'name' | 'image'>;

type Registration = {
  id: string;
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'WAITLISTED';
  createdAt: string;
  registrationOption: {
    name: string;
  } | null;
  event: {
    id: string;
    slug: string;
    title: string;
    startDate: string;
    city: string | null;
    location: string;
    sport: string;
    coverImage: string | null;
  };
};

interface ProfilePageClientProps {
  initialUser: UserData;
  initialPreferences: PreferencesData;
  initialCompleteness: number;
  registrations: Registration[];
}

const AVAILABILITY_OPTIONS = ['Weekends', 'Weekdays', 'Early mornings'];

export function ProfilePageClient({
  initialUser,
  initialPreferences,
  initialCompleteness,
  registrations,
}: ProfilePageClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [completeness, setCompleteness] = useState(initialCompleteness);

  const [formData, setFormData] = useState<PreferencesData>({
    ...initialPreferences,
    phone: initialUser.phone,
    dateOfBirth: initialUser.dateOfBirth,
    gender: initialUser.gender,
    nationality: initialUser.nationality,
    addressLine1: initialUser.addressLine1,
    addressLine2: initialUser.addressLine2,
    city: initialUser.city,
    state: initialUser.state,
    country: initialUser.country,
    pincode: initialUser.pincode,
    emergencyContactName: initialUser.emergencyContactName,
    emergencyContactPhone: initialUser.emergencyContactPhone,
    emergencyContactRelation: initialUser.emergencyContactRelation,
    bloodGroup: initialUser.bloodGroup,
    medicalConditions: initialUser.medicalConditions,
    allergies: initialUser.allergies,
    medications: initialUser.medications,
    idProofType: initialUser.idProofType,
    idProofNumber: initialUser.idProofNumber,
    tshirtSize: initialUser.tshirtSize,
    runningCategory: initialUser.runningCategory,
    occupation: initialUser.occupation,
    organization: initialUser.organization,
  });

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

  const toggleAvailability = (option: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.includes(option)
        ? prev.availability.filter((a) => a !== option)
        : [...prev.availability, option],
    }));
  };

  return (
    <div className="min-h-screen bg-[#f6f6f3] pb-32 md:pb-0">
      {/* Hero Header */}
      <section className="border-b border-charcoal/10 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:py-12">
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

      {/* My Registrations Section */}
      <section className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="mb-6 text-2xl font-bold text-charcoal md:text-3xl">
          My <span className="font-handwriting text-primary text-3xl md:text-4xl">Registrations</span>
        </h2>
        <MyRegistrations registrations={registrations} />
      </section>

      {/* Main Content - 2 Column Layout */}
      <section className="mx-auto max-w-7xl px-6 py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr,400px]">
          {/* Left Column - Preferences */}
          <div className="space-y-8">
            <div>
              <h2 className="mb-6 text-xl font-bold text-charcoal md:text-2xl">
                Set your <span className="font-handwriting text-primary text-2xl md:text-3xl">preferences</span>
              </h2>

              <div className="grid gap-6">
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

                {/* Card 4: Optional Preferences */}
                <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold text-charcoal">Optional Preferences</h3>
                  </div>

                  <div className="space-y-6">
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

                  </div>
                </div>
              </div>

              {/* Card 5: Personal & Location */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Personal & Address</h3>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91..."
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Nationality</label>
                    <input
                      type="text"
                      value={formData.nationality || ''}
                      onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                      placeholder="e.g., Indian"
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Address Line 1</label>
                    <input
                      type="text"
                      value={formData.addressLine1 || ''}
                      onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">State</label>
                    <input
                      type="text"
                      value={formData.state || ''}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Pincode</label>
                    <input
                      type="text"
                      value={formData.pincode || ''}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              </div>

              {/* Card 6: Medical & Emergency */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                    <Heart className="h-5 w-5 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Medical & Safety</h3>
                </div>

                <div className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Blood Group</label>
                      <select
                        value={formData.bloodGroup || ''}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                        className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select...</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Allergies</label>
                      <input
                        type="text"
                        value={formData.allergies || ''}
                        onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                        placeholder="e.g., Penicillin, Nuts"
                        className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Emergency Contact Name</label>
                    <input
                      type="text"
                      value={formData.emergencyContactName || ''}
                      onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Emergency Phone</label>
                      <input
                        type="tel"
                        value={formData.emergencyContactPhone || ''}
                        onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                        className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Relation</label>
                      <input
                        type="text"
                        value={formData.emergencyContactRelation || ''}
                        onChange={(e) => setFormData({ ...formData, emergencyContactRelation: e.target.value })}
                        placeholder="e.g., Spouse, Parent"
                        className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 7: Gear & Info */}
              <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">Competition & Gear</h3>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">T-Shirt Size</label>
                    <select
                      value={formData.tshirtSize || ''}
                      onChange={(e) => setFormData({ ...formData, tshirtSize: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Select...</option>
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Occupation</label>
                    <input
                      type="text"
                      value={formData.occupation || ''}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Organization</label>
                    <input
                      type="text"
                      value={formData.organization || ''}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      placeholder="Club, Company, or College"
                      className="mt-2 w-full rounded-xl border border-charcoal/10 bg-white px-4 py-3 text-charcoal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
        </div>

        {/* Right Column - CultCard Preview (Sticky on desktop) */}
        <div className="lg:sticky lg:top-8 lg:h-fit">
          <h2 className="mb-6 text-xl font-bold text-charcoal md:text-2xl lg:hidden">
            Your <span className="font-handwriting text-primary text-2xl md:text-3xl">CultCard</span>
          </h2>
          <div className="mx-auto max-w-md lg:max-w-none">
            <CultCard
              displayName={formData.displayName}
              homeCity={formData.homeCity}
              sports={formData.sports}
              eventTypesBySport={formData.eventTypesBySport}
              goal={formData.goal}
              fitnessLevel={formData.fitnessLevel}
              availability={formData.availability}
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
      </section>

      {/* Sticky Save Button - Mobile */}
      <div className="sticky bottom-0 left-0 right-0 z-50 mt-8 border-t border-charcoal/10 bg-white p-4 shadow-lg md:hidden" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="w-full rounded-full bg-charcoal py-4 font-bold text-white shadow-xl transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
}
