'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { uploadImage } from '@/lib/client-upload';
import { STAGE_LABEL, VIDEO_KIND_LABEL, formatPoints } from '@/lib/league';

// ── Types passed from the server page ───────────────────────────────────────

type Team = {
  id: string; name: string; shortName: string | null; color: string; logoUrl: string | null;
  ownerName: string | null; ownerPhotoUrl: string | null; ownerBio: string | null; revealed: boolean; sortOrder: number;
};
type Match = {
  id: string; matchNumber: number; stage: string; teamAId: string | null; teamBId: string | null;
  scheduledAt: string | null; overs: number; status: string; youtubeUrl: string | null; resultText: string | null;
  aRuns: number; aWickets: number; bRuns: number; bWickets: number;
};
type Video = { id: string; kind: string; title: string; youtubeId: string; registrationId: string | null; teamId: string | null };
type Player = {
  id: string; name: string; photoUrl: string | null; role: string | null; jerseyNumber: number | null;
  teamId: string | null; points: number | null; isCaptain: boolean;
};

export type ManagerData = {
  event: { id: string; slug: string; title: string; status: string; startDate: string; totalRegistrations: number };
  league: {
    name: string; tagline: string | null; season: number | null; teamCount: number; pointsPerTeam: number; auctionAt: string | null;
    squadsPublished: boolean; liveStreamUrl: string | null; scorerEmails: string[];
  } | null;
  teams: Team[];
  matches: Match[];
  videos: Video[];
  players: Player[];
};

// ── Small helpers ───────────────────────────────────────────────────────────

const input = 'w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm focus:border-charcoal focus:outline-none';
const label = 'mb-1 block text-xs font-bold uppercase tracking-wider text-charcoal/55';
const card = 'rounded-2xl bg-white p-5 shadow-card ring-1 ring-charcoal/5';
const btn = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50';

/** ISO → value for <input type="datetime-local"> in India time. */
function toIstInput(iso: string | null): string {
  if (!iso) return '';
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour === '24' ? '00' : p.hour}:${p.minute}`;
}
/** <input type="datetime-local"> value (India time) → ISO with offset. */
const fromIstInput = (v: string) => (v ? `${v}:00+05:30` : '');

function useApi() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  async function call(key: string, url: string, method: string, body?: unknown, success?: string) {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message || 'Something went wrong');
        return false;
      }
      if (success) setNotice(success);
      router.refresh();
      return true;
    } catch {
      setError('Network error');
      return false;
    } finally {
      setBusy(null);
    }
  }
  return { call, busy, error, notice, setError };
}

function ImageField({ value, onChange, text }: { value: string | null; onChange: (url: string | null) => void; text: string }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-3">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-light-grey ring-1 ring-charcoal/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img src={value} alt="" className="h-full w-full object-cover" />}
      </div>
      <label className={`${btn} cursor-pointer ring-1 ring-charcoal/15`}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {value ? 'Change' : text}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setUploading(true);
            setErr(null);
            try { onChange(await uploadImage(f, 'league')); } catch (x: any) { setErr(x.message); } finally { setUploading(false); }
          }} />
      </label>
      {value && <button type="button" className="text-xs text-charcoal/50 underline" onClick={() => onChange(null)}>Remove</button>}
      {err && <span className="text-xs text-red-600">{err}</span>}
    </div>
  );
}

function Alerts({ error, notice }: { error: string | null; notice: string | null }) {
  if (error) return <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>;
  if (notice) return <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">{notice}</p>;
  return null;
}

// ── Settings ────────────────────────────────────────────────────────────────

function SettingsTab({ data }: { data: ManagerData }) {
  const api = useApi();
  const l = data.league;
  const [f, setF] = useState({
    name: l?.name ?? data.event.title,
    tagline: l?.tagline ?? '',
    season: l?.season?.toString() ?? '',
    teamCount: l?.teamCount ?? 4,
    pointsPerTeam: l?.pointsPerTeam ?? 1000,
    auctionAt: toIstInput(l?.auctionAt ?? null),
    squadsPublished: l?.squadsPublished ?? false,
    liveStreamUrl: l?.liveStreamUrl ?? '',
    scorerEmails: (l?.scorerEmails ?? []).join(', '),
  });
  const set = (k: keyof typeof f, v: any) => setF((s) => ({ ...s, [k]: v }));

  return (
    <form className={`${card} space-y-4`} onSubmit={(e) => {
      e.preventDefault();
      api.call('settings', `/api/admin/league/${data.event.id}`, 'PUT', {
        ...f,
        auctionAt: fromIstInput(f.auctionAt),
        scorerEmails: f.scorerEmails.split(/[\s,]+/).filter(Boolean),
      }, l ? 'Saved' : 'League created — the hub is now live for this event');
    }}>
      {!l && <p className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">This event has no league yet. Save these settings to switch on the league hub.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label}>League name</label><input className={input} value={f.name} onChange={(e) => set('name', e.target.value)} required /></div>
        <div className="sm:col-span-2"><label className={label}>Tagline</label><input className={input} value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="4 owners. 1 auction. 1 trophy." /></div>
        <div><label className={label}>Season</label><input type="number" min={1} max={99} className={input} value={f.season} onChange={(e) => set('season', e.target.value)} placeholder="3" /></div>
        <div><label className={label}>Number of owners / teams</label><input type="number" min={2} max={16} className={input} value={f.teamCount} onChange={(e) => set('teamCount', e.target.value)} /></div>
        <div><label className={label}>Auction points per team {Number(f.pointsPerTeam) >= 100000 ? `(${formatPoints(Number(f.pointsPerTeam))})` : ''}</label><input type="number" min={10} className={input} value={f.pointsPerTeam} onChange={(e) => set('pointsPerTeam', e.target.value)} /></div>
        <div><label className={label}>Auction date & time (IST)</label><input type="datetime-local" className={input} value={f.auctionAt} onChange={(e) => set('auctionAt', e.target.value)} /></div>
        <div><label className={label}>YouTube channel / live link</label><input className={input} value={f.liveStreamUrl} onChange={(e) => set('liveStreamUrl', e.target.value)} placeholder="https://youtube.com/@..." /></div>
        <div className="sm:col-span-2">
          <label className={label}>Scorer emails (Google accounts that can run the live scorer)</label>
          <input className={input} value={f.scorerEmails} onChange={(e) => set('scorerEmails', e.target.value)} placeholder="friend@gmail.com, another@gmail.com" />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-charcoal sm:col-span-2">
          <input type="checkbox" checked={f.squadsPublished} onChange={(e) => set('squadsPublished', e.target.checked)} className="h-4 w-4" />
          Publish squads (show auction results, teams on player cards)
        </label>
      </div>
      <Alerts error={api.error} notice={api.notice} />
      <button className={`${btn} bg-charcoal text-white`} disabled={!!api.busy}>
        {api.busy && <Loader2 className="h-4 w-4 animate-spin" />} {l ? 'Save settings' : 'Create league'}
      </button>
    </form>
  );
}

// ── Owners & teams ──────────────────────────────────────────────────────────

const PALETTE = ['#1e3a8a', '#b91c1c', '#047857', '#7c3aed', '#c2410c', '#0e7490', '#be185d', '#4d7c0f'];

function TeamEditor({ eventId, team, index, onDone }: { eventId: string; team: Team | null; index: number; onDone?: () => void }) {
  const api = useApi();
  const [f, setF] = useState({
    name: team?.name ?? '',
    shortName: team?.shortName ?? '',
    color: team?.color ?? PALETTE[index % PALETTE.length],
    logoUrl: team?.logoUrl ?? null as string | null,
    ownerName: team?.ownerName ?? '',
    ownerPhotoUrl: team?.ownerPhotoUrl ?? null as string | null,
    ownerBio: team?.ownerBio ?? '',
    revealed: team?.revealed ?? false,
    sortOrder: team?.sortOrder ?? index,
  });
  const set = (k: keyof typeof f, v: any) => setF((s) => ({ ...s, [k]: v }));
  const payload = { ...f, logoUrl: f.logoUrl ?? '', ownerPhotoUrl: f.ownerPhotoUrl ?? '' };

  return (
    <form className={`${card} space-y-3`} style={{ borderTop: `4px solid ${f.color}` }} onSubmit={async (e) => {
      e.preventDefault();
      const ok = team
        ? await api.call('save', `/api/admin/league/${eventId}/teams/${team.id}`, 'PATCH', payload, 'Saved')
        : await api.call('save', `/api/admin/league/${eventId}/teams`, 'POST', payload, 'Team added');
      if (ok && !team) onDone?.();
    }}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-charcoal/50">Owner #{index + 1}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${f.revealed ? 'bg-emerald-50 text-emerald-700' : 'bg-charcoal text-amber-300'}`}>
          {f.revealed ? 'Revealed' : 'Hidden (mystery card)'}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_90px_70px]">
        <div><label className={label}>Team name</label><input className={input} value={f.name} onChange={(e) => set('name', e.target.value)} required /></div>
        <div><label className={label}>Short</label><input className={input} value={f.shortName} maxLength={5} onChange={(e) => set('shortName', e.target.value.toUpperCase())} /></div>
        <div><label className={label}>Colour</label><input type="color" className="h-[38px] w-full rounded-xl border border-charcoal/15" value={f.color} onChange={(e) => set('color', e.target.value)} /></div>
      </div>
      <div><label className={label}>Owner name</label><input className={input} value={f.ownerName} onChange={(e) => set('ownerName', e.target.value)} /></div>
      <div><label className={label}>Owner photo</label><ImageField value={f.ownerPhotoUrl} onChange={(v) => set('ownerPhotoUrl', v)} text="Upload photo" /></div>
      <div><label className={label}>Team logo (optional)</label><ImageField value={f.logoUrl} onChange={(v) => set('logoUrl', v)} text="Upload logo" /></div>
      <div><label className={label}>About the owner</label><textarea rows={2} className={input} value={f.ownerBio} onChange={(e) => set('ownerBio', e.target.value)} /></div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" className="h-4 w-4" checked={f.revealed} onChange={(e) => set('revealed', e.target.checked)} />
        Reveal this owner publicly
      </label>
      <Alerts error={api.error} notice={api.notice} />
      <div className="flex items-center gap-2">
        <button className={`${btn} bg-charcoal text-white`} disabled={!!api.busy}>
          {api.busy === 'save' && <Loader2 className="h-4 w-4 animate-spin" />}{team ? 'Save' : 'Add team'}
        </button>
        {team && (
          <button type="button" className={`${btn} text-red-600`} disabled={!!api.busy}
            onClick={() => confirm(`Delete ${team.name}? Its players go back to the unsold pool.`) && api.call('del', `/api/admin/league/${eventId}/teams/${team.id}`, 'DELETE')}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        )}
        {!team && onDone && <button type="button" className={`${btn}`} onClick={onDone}>Cancel</button>}
      </div>
    </form>
  );
}

function TeamsTab({ data }: { data: ManagerData }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-sm text-charcoal/60">
        Add each owner now and keep them hidden — the public page shows a mystery card until you tick “Reveal”.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {data.teams.map((t, i) => <TeamEditor key={t.id} eventId={data.event.id} team={t} index={i} />)}
        {adding && <TeamEditor eventId={data.event.id} team={null} index={data.teams.length} onDone={() => setAdding(false)} />}
      </div>
      {!adding && (
        <button className={`${btn} bg-charcoal text-white`} onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add owner / team</button>
      )}
    </div>
  );
}

// ── Auction ─────────────────────────────────────────────────────────────────

function AuctionRow({ eventId, player, teams }: { eventId: string; player: Player; teams: Team[] }) {
  const api = useApi();
  const [teamId, setTeamId] = useState(player.teamId ?? '');
  const [points, setPoints] = useState(player.points?.toString() ?? '');
  const [captain, setCaptain] = useState(player.isCaptain);
  const dirty = teamId !== (player.teamId ?? '') || points !== (player.points?.toString() ?? '') || captain !== player.isCaptain;

  return (
    <tr className="border-b border-charcoal/5 last:border-0">
      <td className="px-3 py-2">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-light-grey">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {player.photoUrl && <img src={player.photoUrl} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold text-charcoal">{player.name}</div>
            <div className="text-xs text-charcoal/50">{player.role ?? '—'}{player.jerseyNumber !== null ? ` · #${player.jerseyNumber}` : ''}</div>
          </div>
        </div>
      </td>
      <td className="px-3 py-2">
        <select className={input} value={teamId} onChange={(e) => setTeamId(e.target.value)}>
          <option value="">Unsold</option>
          {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </td>
      <td className="px-3 py-2"><input type="number" min={0} className={`${input} w-32`} value={points} disabled={!teamId} onChange={(e) => setPoints(e.target.value)} placeholder="pts" /></td>
      <td className="px-3 py-2 text-center"><input type="checkbox" className="h-4 w-4" checked={captain} disabled={!teamId} onChange={(e) => setCaptain(e.target.checked)} /></td>
      <td className="px-3 py-2">
        <button className={`${btn} ${dirty ? 'bg-charcoal text-white' : 'ring-1 ring-charcoal/10 text-charcoal/40'}`} disabled={!dirty || !!api.busy}
          onClick={() => api.call('sell', `/api/admin/league/${eventId}/auction`, 'POST', {
            registrationId: player.id, teamId: teamId || null, points: teamId ? Number(points || 0) : null, isCaptain: !!teamId && captain,
          })}>
          {api.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : teamId ? 'Sold' : 'Save'}
        </button>
        {api.error && <div className="mt-1 max-w-[180px] text-xs text-red-600">{api.error}</div>}
      </td>
    </tr>
  );
}

function AuctionTab({ data }: { data: ManagerData }) {
  const [filter, setFilter] = useState<'all' | 'unsold' | string>('all');
  const purse = data.league?.pointsPerTeam ?? 0;
  const summary = useMemo(() => data.teams.map((t) => {
    const squad = data.players.filter((p) => p.teamId === t.id);
    const spent = squad.reduce((s, p) => s + (p.points ?? 0), 0);
    return { team: t, count: squad.length, spent, left: purse - spent };
  }), [data.teams, data.players, purse]);
  const players = data.players.filter((p) => filter === 'all' || (filter === 'unsold' ? !p.teamId : p.teamId === filter));

  if (!data.teams.length) return <p className={card}>Add owners/teams first, then run the auction here.</p>;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.team.id} className={card} style={{ borderLeft: `5px solid ${s.team.color}` }}>
            <div className="truncate font-semibold text-charcoal">{s.team.name}</div>
            <div className="mt-1 text-xs text-charcoal/55">{s.count} players · {formatPoints(s.spent)} spent</div>
            <div className={`mt-1 font-heading text-2xl font-black ${s.left < 0 ? 'text-red-600' : 'text-charcoal'}`}>{formatPoints(s.left)} <span className="text-sm font-semibold text-charcoal/50">pts left</span></div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select className={`${input} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All players ({data.players.length})</option>
          <option value="unsold">Unsold ({data.players.filter((p) => !p.teamId).length})</option>
          {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <span className="text-xs text-charcoal/50">Only payment-verified players are listed. Captain is optional (one per team).</span>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-charcoal/5">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-charcoal/5 text-left text-[11px] font-bold uppercase tracking-wider text-charcoal/50">
              <th className="px-3 py-3">Player</th><th className="px-3 py-3">Team</th><th className="px-3 py-3">Points</th><th className="px-3 py-3">Capt.</th><th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {players.map((p) => <AuctionRow key={`${p.id}-${p.teamId}-${p.points}-${p.isCaptain}`} eventId={data.event.id} player={p} teams={data.teams} />)}
            {!players.length && <tr><td colSpan={5} className="px-3 py-8 text-center text-charcoal/50">No players here.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Matches ─────────────────────────────────────────────────────────────────

function MatchForm({ eventId, teams, match, nextNumber, onDone }: { eventId: string; teams: Team[]; match: Match | null; nextNumber: number; onDone?: () => void }) {
  const api = useApi();
  const [f, setF] = useState({
    matchNumber: match?.matchNumber ?? nextNumber,
    stage: match?.stage ?? 'LEAGUE',
    teamAId: match?.teamAId ?? '',
    teamBId: match?.teamBId ?? '',
    scheduledAt: toIstInput(match?.scheduledAt ?? null),
    overs: match?.overs ?? 6,
    youtubeUrl: match?.youtubeUrl ?? '',
  });
  const set = (k: keyof typeof f, v: any) => setF((s) => ({ ...s, [k]: v }));
  const body = { ...f, teamAId: f.teamAId || null, teamBId: f.teamBId || null, scheduledAt: fromIstInput(f.scheduledAt) };

  return (
    <form className="grid gap-3 sm:grid-cols-[70px_130px_1fr_1fr_180px_70px]" onSubmit={async (e) => {
      e.preventDefault();
      const ok = match
        ? await api.call('save', `/api/admin/league/${eventId}/matches/${match.id}`, 'PATCH', body, 'Saved')
        : await api.call('save', `/api/admin/league/${eventId}/matches`, 'POST', body, 'Fixture added');
      if (ok && !match) onDone?.();
    }}>
      <div><label className={label}>No.</label><input type="number" min={1} className={input} value={f.matchNumber} onChange={(e) => set('matchNumber', e.target.value)} /></div>
      <div><label className={label}>Stage</label>
        <select className={input} value={f.stage} onChange={(e) => set('stage', e.target.value)}>
          {Object.entries(STAGE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div><label className={label}>Team A</label>
        <select className={input} value={f.teamAId} onChange={(e) => set('teamAId', e.target.value)}>
          <option value="">TBA</option>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div><label className={label}>Team B</label>
        <select className={input} value={f.teamBId} onChange={(e) => set('teamBId', e.target.value)}>
          <option value="">TBA</option>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div><label className={label}>Start (IST)</label><input type="datetime-local" className={input} value={f.scheduledAt} onChange={(e) => set('scheduledAt', e.target.value)} /></div>
      <div><label className={label}>Overs</label><input type="number" min={1} max={50} className={input} value={f.overs} onChange={(e) => set('overs', e.target.value)} /></div>
      <div className="sm:col-span-4"><label className={label}>YouTube live / video link for this match</label><input className={input} value={f.youtubeUrl} onChange={(e) => set('youtubeUrl', e.target.value)} placeholder="https://youtube.com/live/..." /></div>
      <div className="flex items-end gap-2 sm:col-span-2">
        <button className={`${btn} bg-charcoal text-white`} disabled={!!api.busy}>{api.busy === 'save' && <Loader2 className="h-4 w-4 animate-spin" />}{match ? 'Save' : 'Add fixture'}</button>
        {match && (
          <button type="button" className={`${btn} text-red-600`} disabled={!!api.busy}
            onClick={() => confirm(`Delete match ${match.matchNumber}${match.status !== 'SCHEDULED' ? ' and its score' : ''}?`) && api.call('del', `/api/admin/league/${eventId}/matches/${match.id}`, 'DELETE')}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
        {!match && onDone && <button type="button" className={btn} onClick={onDone}>Cancel</button>}
      </div>
      {(api.error || api.notice) && <div className="sm:col-span-6"><Alerts error={api.error} notice={api.notice} /></div>}
    </form>
  );
}

function MatchesTab({ data }: { data: ManagerData }) {
  const [adding, setAdding] = useState(data.matches.length === 0);
  const nextNumber = Math.max(0, ...data.matches.map((m) => m.matchNumber)) + 1;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-charcoal/60">Create fixtures here. Scores are entered on the live scorer screen (works on a phone).</p>
        <Link href={`/events/${data.event.slug}/league/scorer`} target="_blank" className={`${btn} bg-red-600 text-white`}>
          Open live scorer <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
      {data.matches.map((m) => (
        <div key={m.id} className={card}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/50">
            <span>Match {m.matchNumber} · {m.status.replace('_', ' ')}</span>
            {m.status !== 'SCHEDULED' && <span className="normal-case tracking-normal text-charcoal">{m.aRuns}/{m.aWickets} vs {m.bRuns}/{m.bWickets}{m.resultText ? ` — ${m.resultText}` : ''}</span>}
          </div>
          <MatchForm eventId={data.event.id} teams={data.teams} match={m} nextNumber={nextNumber} />
        </div>
      ))}
      {adding ? (
        <div className={card}><MatchForm eventId={data.event.id} teams={data.teams} match={null} nextNumber={nextNumber} onDone={() => setAdding(false)} /></div>
      ) : (
        <button className={`${btn} bg-charcoal text-white`} onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add fixture</button>
      )}
    </div>
  );
}

// ── Videos ──────────────────────────────────────────────────────────────────

function VideosTab({ data }: { data: ManagerData }) {
  const api = useApi();
  const [f, setF] = useState({ kind: 'INTERVIEW', title: '', url: '', registrationId: '', teamId: '' });
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const playerName = new Map(data.players.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-4">
      <form className={`${card} grid gap-3 sm:grid-cols-2`} onSubmit={async (e) => {
        e.preventDefault();
        const ok = await api.call('add', `/api/admin/league/${data.event.id}/videos`, 'POST', {
          ...f, registrationId: f.registrationId || null, teamId: f.teamId || null,
        }, 'Video added');
        if (ok) setF((s) => ({ ...s, title: '', url: '', registrationId: '' }));
      }}>
        <div><label className={label}>Type</label>
          <select className={input} value={f.kind} onChange={(e) => set('kind', e.target.value)}>
            {Object.entries(VIDEO_KIND_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div><label className={label}>YouTube link</label><input className={input} value={f.url} onChange={(e) => set('url', e.target.value)} placeholder="https://youtu.be/..." required /></div>
        <div className="sm:col-span-2"><label className={label}>Title</label><input className={input} value={f.title} onChange={(e) => set('title', e.target.value)} required /></div>
        <div><label className={label}>Featured player (optional)</label>
          <select className={input} value={f.registrationId} onChange={(e) => set('registrationId', e.target.value)}>
            <option value="">—</option>{data.players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div><label className={label}>Team (optional)</label>
          <select className={input} value={f.teamId} onChange={(e) => set('teamId', e.target.value)}>
            <option value="">—</option>{data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2 space-y-3">
          <Alerts error={api.error} notice={api.notice} />
          <button className={`${btn} bg-charcoal text-white`} disabled={!!api.busy}>{api.busy && <Loader2 className="h-4 w-4 animate-spin" />}Add video</button>
        </div>
      </form>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.videos.map((v) => (
          <div key={v.id} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-charcoal/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" className="aspect-video w-full object-cover" />
            <div className="flex items-start justify-between gap-2 p-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase text-charcoal/45">{VIDEO_KIND_LABEL[v.kind]}</div>
                <div className="truncate text-sm font-semibold">{v.title}</div>
                {v.registrationId && <div className="text-xs text-charcoal/50">{playerName.get(v.registrationId)}</div>}
              </div>
              <button className="text-red-600" title="Delete" onClick={() => confirm('Delete this video?') && api.call('del', `/api/admin/league/${data.event.id}/videos/${v.id}`, 'DELETE')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Shell ───────────────────────────────────────────────────────────────────

const TABS = [
  { key: 'settings', label: 'Settings' },
  { key: 'teams', label: 'Owners & Teams' },
  { key: 'auction', label: 'Auction' },
  { key: 'matches', label: 'Matches' },
  { key: 'videos', label: 'Videos' },
] as const;

export function LeagueManager({ data }: { data: ManagerData }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>(data.league ? 'teams' : 'settings');
  const hub = `/events/${data.event.slug}/league`;
  const pending = data.event.totalRegistrations - data.players.length;

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/league" className="text-xs font-semibold text-charcoal/50 hover:text-charcoal">← All leagues</Link>
          <h1 className="mt-1 font-heading text-2xl font-bold text-charcoal">{data.league?.name ?? data.event.title}</h1>
          <p className="text-sm text-charcoal/60">
            {data.players.length} confirmed players{pending > 0 ? ` · ${pending} awaiting payment check` : ''} · {data.teams.length} teams · {data.matches.length} matches
          </p>
        </div>
        {data.league && (
          <Link href={hub} target="_blank" className={`${btn} ring-1 ring-charcoal/15`}>View public hub <ExternalLink className="h-4 w-4" /></Link>
        )}
      </div>
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-charcoal/10">
        {TABS.map((t) => {
          const disabled = !data.league && t.key !== 'settings';
          return (
            <button key={t.key} disabled={disabled} onClick={() => setTab(t.key)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold disabled:opacity-30 ${tab === t.key ? 'border-charcoal text-charcoal' : 'border-transparent text-charcoal/50 hover:text-charcoal'}`}>
              {t.label}
            </button>
          );
        })}
      </div>
      {tab === 'settings' && <SettingsTab data={data} />}
      {tab === 'teams' && <TeamsTab data={data} />}
      {tab === 'auction' && <AuctionTab data={data} />}
      {tab === 'matches' && <MatchesTab data={data} />}
      {tab === 'videos' && <VideosTab data={data} />}
    </div>
  );
}
