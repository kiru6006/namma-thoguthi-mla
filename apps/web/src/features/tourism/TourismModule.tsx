import { AlertOctagon, ExternalLink, ShieldAlert, Trees } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAtlasStore } from '../../store/useAtlasStore';

export function TourismModule() {
  const { lang } = useAppStore();
  const { attractions, accessNotices } = useAtlasStore();

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 p-4 sm:p-6 text-white shadow-xs">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase text-amber-300">
          <Trees className="h-4 w-4" /> BRD v2.0 · Section 19 · Tourism, Forest & River Economy
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold">
          {lang === 'ta' ? 'ஒகேனக்கல் & பென்னாகரம் சுற்றுலா பாதுகாப்பு வழிகாட்டி' : 'Hogenakkal & Pennagaram Responsible Tourism & Safety'}
        </h1>
        <p className="mt-1 text-xs text-teal-100">
          Safety alerts override promotional content (DIR-13). No unofficial forest trails, wildlife movement routes, or honey collection coordinates are published (DIR-24).
        </p>
      </section>

      {/* Active Safety Notices Banner */}
      {accessNotices.filter((n) => n.is_active).length > 0 && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
            <AlertOctagon className="h-5 w-5 text-rose-700 shrink-0" />
            Active Official Safety / Closure Notices
          </div>
          {accessNotices
            .filter((n) => n.is_active)
            .map((n) => (
              <div key={n.id} className="rounded-xl bg-white p-3 border border-rose-200 text-xs text-rose-950">
                <strong className="uppercase">{n.severity}:</strong> {n.title_en}{' '}
                <span className="text-slate-500">({n.source_ref})</span>
              </div>
            ))}
        </div>
      )}

      {/* Experience Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {attractions.map((a) => {
          const closures = accessNotices.filter(
            (n) => n.facility_id === a.facility_id && n.is_active && n.severity === 'CLOSURE'
          );
          const isClosed = closures.length > 0;
          // DIR-13 & DIR-14: Closure overrides listing; trekking without permit never bookable
          const effectiveStatus = isClosed ? 'CLOSED_BY_AUTHORITY' : a.access_status;
          const canBook = !isClosed && a.bookable && (!a.permit_required || a.permit_verified);

          return (
            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{a.experience_type}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    isClosed
                      ? 'bg-rose-700 text-white'
                      : effectiveStatus === 'PERMIT_REQUIRED_NOT_BOOKABLE'
                      ? 'bg-amber-100 text-amber-950'
                      : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {effectiveStatus.replace(/_/g, ' ')}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">{lang === 'ta' ? a.name_ta : a.name_en}</h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{a.safety_guidance}</p>
              </div>

              {isClosed && (
                <div className="rounded-xl bg-rose-50 border border-rose-300 p-3 text-xs font-bold text-rose-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  Booking & visitor access disabled due to active official closure notice.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <a href={a.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-rose-900 underline">
                  Official Authority Rules <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-[11px] font-semibold text-slate-500">
                  {canBook ? 'Booking Available' : 'Not Bookable Online (Check Authority)'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
