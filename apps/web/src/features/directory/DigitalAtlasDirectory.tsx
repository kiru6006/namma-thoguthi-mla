import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Flag,
  List,
  Map as MapIcon,
  MapPin,
  MessageSquareWarning,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useAtlasStore, type AtlasFacility } from '../../store/useAtlasStore';

const STATUS_BADGE: Record<string, string> = {
  FIELD_VERIFIED: 'bg-emerald-100 text-emerald-900',
  PUBLISHED: 'bg-emerald-100 text-emerald-900',
  SOURCE_LISTED: 'bg-sky-100 text-sky-900',
  HISTORICAL: 'bg-amber-100 text-amber-900',
  CANDIDATE: 'bg-slate-100 text-slate-700',
};

export function DigitalAtlasDirectory() {
  const { lang, setPortal, complaints } = useAppStore();
  const { categories, facilities, accessNotices, submitCorrection, setPrefillFacility } = useAtlasStore();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [publicOnly, setPublicOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selected, setSelected] = useState<AtlasFacility | null>(null);
  const [correctionNote, setCorrectionNote] = useState('');
  const [correctionSent, setCorrectionSent] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (catFilter !== 'ALL' && f.category_code !== catFilter) return false;
      if (publicOnly && f.ownership !== 'PUBLIC') return false;
      if (verifiedOnly && !['FIELD_VERIFIED', 'PUBLISHED'].includes(f.verification_status)) return false;
      if (!q) return true;
      return (
        f.name_en.toLowerCase().includes(q) ||
        f.name_ta.toLowerCase().includes(q) ||
        f.aliases.some((a) => a.toLowerCase().includes(q)) ||
        f.category_code.toLowerCase().includes(q)
      );
    });
  }, [facilities, query, catFilter, publicOnly, verifiedOnly]);

  const geocodedCount = filtered.filter((f) => f.latitude !== null && f.longitude !== null).length;

  return (
    <div className="space-y-5">
      {/* Atlas Header */}
      <section className="rounded-2xl bg-gradient-to-r from-rose-950 via-rose-900 to-slate-900 p-4 sm:p-6 text-white shadow-xs">
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            BRD v2.0 · Section 18 · Constituency Digital Atlas
          </span>
          <h1 className="text-xl sm:text-2xl font-bold">
            {lang === 'ta' ? 'பென்னாகரம் பொது சேவை & நிறுவனங்கள் பட்டியல்' : 'Pennagaram Public Service Directory & Digital Atlas'}
          </h1>
          <p className="text-xs text-rose-100">
            {facilities.length} official seed entities across {categories.length} taxonomy domains. Unknown hours & GPS are explicitly marked unverified — never fabricated.
          </p>
        </div>

        {/* Search & View Controls */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'ta' ? 'மருத்துவமனை / காவல் / ஒகேனக்கல் / கல்லூரி தேடுக...' : 'Search hospital, police, Hogenakkal, college, forest...'}
              className="w-full rounded-xl bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                viewMode === 'list' ? 'bg-amber-400 text-rose-950' : 'bg-white/10 text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                viewMode === 'map' ? 'bg-amber-400 text-rose-950' : 'bg-white/10 text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map ({geocodedCount})
            </button>
            <button
              type="button"
              onClick={() => setPublicOnly((v) => !v)}
              className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                publicOnly ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white'
              }`}
            >
              Public Only
            </button>
            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                verifiedOnly ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white'
              }`}
            >
              Verified Only
            </button>
          </div>
        </div>
      </section>

      {/* 32-Domain Horizontal Category Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('ALL')}
          className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
            catFilter === 'ALL' ? 'bg-rose-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          All ({facilities.length})
        </button>
        {categories.map((c) => {
          const count = facilities.filter((f) => f.category_code === c.code).length;
          return (
            <button
              key={c.code}
              type="button"
              onClick={() => setCatFilter(c.code)}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${
                catFilter === c.code
                  ? 'bg-rose-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-rose-300'
              }`}
            >
              {lang === 'ta' ? c.name_ta : c.name_en} {count > 0 ? `(${count})` : ''}
            </button>
          );
        })}
      </div>

      {/* Map View Guardrail (DIR-04: Unknown coords NEVER produce fake pins) */}
      {viewMode === 'map' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <MapPin className="h-4 w-4 text-amber-700" />
            Geospatial Integrity Notice (DIR-04): {geocodedCount} of {filtered.length} records have verified coordinates
          </div>
          <p>
            Per BRD v2.0 Section 18.3, facilities without field-verified GPS coordinates are <strong>never</strong> plotted as fabricated map pins. Use the accessible list view below until PostGIS field verification populates `latitude`/`longitude`.
          </p>
        </div>
      )}

      {/* Facility Cards Grid */}
      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((f) => {
          const lb = GEO_MASTER.local_bodies.find((b) => b.id === f.local_body_id);
          const notices = accessNotices.filter((n) => n.facility_id === f.id && n.is_active);
          const linkedCount = complaints.filter((c) => c.local_body_id === f.local_body_id && c.category_code === f.complaint_category_code).length;

          return (
            <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className={`rounded px-2 py-0.5 ${STATUS_BADGE[f.verification_status] ?? 'bg-slate-100'}`}>
                    {f.verification_status.replace('_', ' ')}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">{f.ownership}</span>
                  {f.coverage_scope === 'OUTSIDE_REFERRAL' && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">Outside-AC Referral</span>
                  )}
                  {f.coverage_scope === 'UNVALIDATED' && (
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800">Boundary Unvalidated</span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900">{lang === 'ta' ? f.name_ta : f.name_en}</h3>
                <p className="text-[11px] text-slate-500">
                  {lb?.name_en} · Hours: {f.hours ?? 'Not verified'} · GPS: {f.latitude ? `${f.latitude}, ${f.longitude}` : 'Unverified'}
                </p>

                {notices.length > 0 && (
                  <div className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-800 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {notices[0].severity}: {notices[0].title_en}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400">Source: {f.source_date} · Linked cases: {linkedCount}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(f);
                      setCorrectionNote('');
                      setCorrectionSent(false);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefillFacility(f);
                      setPortal('citizen');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-900 px-2.5 py-1.5 font-bold text-white hover:bg-rose-800 cursor-pointer"
                  >
                    <MessageSquareWarning className="h-3 w-3" /> Report Issue
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Facility Detail & Moderated Correction Drawer (DIR-08, DIR-18) */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[selected.verification_status]}`}>
                  {selected.verification_status} · {selected.coverage_scope}
                </span>
                <h2 className="mt-1 text-base font-bold text-slate-900">{selected.name_en}</h2>
                <p className="text-xs text-slate-600">{selected.name_ta}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
              <div><strong>Operating Status:</strong> {selected.operating_status}</div>
              <div><strong>Verified Hours:</strong> {selected.hours ?? 'Not verified (check official source)'}</div>
              <div><strong>Public Desk Contact:</strong> {selected.public_contact ?? 'Not verified (staff personal numbers excluded per DIR-08)'}</div>
              <div><strong>Coordinates:</strong> {selected.latitude ? `${selected.latitude}, ${selected.longitude}` : 'Not validated (null)'}</div>
              <div className="flex items-center gap-1 pt-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span>Source Checked: {selected.source_date}</span>
                <a href={selected.source_url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 font-bold text-rose-900 underline">
                  Official Source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Moderated Public Correction Form (DIR-18) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (correctionNote.trim().length < 5) return;
                submitCorrection(selected.id, 'details', correctionNote.trim());
                setCorrectionSent(true);
                setCorrectionNote('');
              }}
              className="space-y-2 border-t border-slate-100 pt-3"
            >
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Flag className="h-3.5 w-3.5 text-amber-700" />
                Report a Data Correction (Moderated — Never Overwrites Directly)
              </label>
              <textarea
                rows={2}
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
                placeholder="e.g. Verified hours are 9 AM–4 PM, or updated public office landline..."
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
              {correctionSent && (
                <p className="text-xs font-bold text-emerald-700">
                  Correction submitted to Admin Moderation Queue!
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Submit Correction for Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
