import { CheckCircle2, FileSpreadsheet, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function AdminAuditModule() {
  const { auditLogs, projects, updateProjectPublishState, resetDemoData } = useAppStore();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase text-rose-900">Governance Administration & Immutable Audit</span>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">Content Approval, Master Data & Audit Trail</h1>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-900 hover:bg-rose-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </div>

      {/* PUB-04: Public Content Reviewer Approval Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          Public Works Publishing Workflow (Draft → Review → Published)
        </h2>
        <div className="divide-y divide-slate-100">
          {projects.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
              <div>
                <span className="font-mono font-bold text-rose-900">{p.project_code}</span> ·{' '}
                <strong className="text-slate-900">{p.title_en}</strong>
                <p className="text-[11px] text-slate-500">Current State: {p.publish_state ?? 'DRAFT'}</p>
              </div>
              <div className="flex gap-1.5">
                {(['DRAFT', 'REVIEW', 'PUBLISHED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateProjectPublishState(p.id, st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      p.publish_state === st
                        ? 'bg-rose-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GEO-06: CSV Geographic Import Contract */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-rose-900" />
          Certified LGD / Electoral Crosswalk CSV Import Schema (GEO-06)
        </h2>
        <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-[11px] text-emerald-300 font-mono">
          location_code,code_system,location_type,parent_code,name_en,name_ta,aliases,source_url,verified_at,effective_from,effective_to
        </pre>
      </section>

      {/* Immutable Audit Log Viewer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-rose-900" />
          Append-Only Audit Log ({auditLogs.length} events)
        </h2>
        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {auditLogs.map((ev) => (
            <div key={ev.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
              <div>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                  {ev.action}
                </span>{' '}
                <strong className="text-slate-900">{ev.entity_ref}</strong> ·{' '}
                <span className="text-slate-600">{ev.actor}</span>
                <p className="text-slate-500 mt-0.5">{ev.note}</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                {new Date(ev.at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
