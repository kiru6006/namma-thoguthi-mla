import { useState } from 'react';
import { CheckCircle2, Globe, Landmark, ShieldCheck } from 'lucide-react';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useDistrictStore } from '../../store/useDistrictStore';

export function PublicTransparencyPortal() {
  const { lang, projects, complaints, schemes, commitments } = useAppStore();
  const { activeAc, getAcLabel } = useDistrictStore();
  const [tab, setTab] = useState<'ALL' | 'COMPLETED' | 'ONGOING' | 'PROPOSED'>('ALL');

  // Strict PUB-04 / AC-20: Only reviewer-approved PUBLISHED works appear publicly; zero citizen PII
  const scopedProjects = projects.filter(
    (p) => activeAc === 'ALL' || (p.constituency_id ?? 'ac-058') === `ac-${activeAc}`
  );
  const publishedWorks = scopedProjects.filter(
    (p) => p.publish_state === 'PUBLISHED' && (tab === 'ALL' || p.status === tab)
  );
  const closedCount = complaints.filter(
    (c) => (activeAc === 'ALL' || c.constituency_id === `ac-${activeAc}`) && c.status === 'CLOSED'
  ).length;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-800 p-5 text-white shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-200">
          <Globe className="h-4 w-4" /> Public Transparency Portal (PUB-01 – PUB-05)
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold">
          {getAcLabel(activeAc, lang)} — {lang === 'ta' ? 'வளர்ச்சிப் பணிகள் & சாதனைகள்' : 'Verified Public Works'}
        </h1>
        <p className="mt-1 text-xs text-emerald-100 flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Anonymised aggregate progress only — zero citizen names, phones, tokens, or private incident pins exposed.
        </p>
      </section>

      {/* Aggregate Anonymised Public Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Published Works</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{projects.filter((p) => p.publish_state === 'PUBLISHED').length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Grievances Resolved</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{closedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Verified Schemes</p>
          <p className="mt-1 text-2xl font-bold text-rose-900">{schemes.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Assembly & Commitments</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">{commitments.length}</p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'COMPLETED', 'ONGOING', 'PROPOSED'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              tab === t ? 'bg-rose-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Published Works Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {publishedWorks.map((p) => {
          const lb = GEO_MASTER.local_bodies.find((b) => b.id === p.local_body_id);
          return (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-900">{p.status}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                      {p.initiation_type.replace('_', ' ')}
                    </span>
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-rose-950">{p.dept_code}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    {lang === 'ta' ? p.title_ta : p.title_en}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lb?.name_en} ({lb?.name_ta}) · Funding: {p.fund_source}
                  </p>
                </div>
                {p.status === 'COMPLETED' && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Sanctioned</span>
                  <strong>₹{p.sanctioned_lakhs} L</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Progress</span>
                  <strong className="text-emerald-700">{p.physical_pct}%</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Beneficiaries</span>
                  <strong>~{p.beneficiary_households} HH</strong>
                </div>
              </div>
              {p.go_sanction_ref && (
                <p className="text-[11px] font-mono text-slate-500">Ref: {p.go_sanction_ref}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Public Assembly & Commitments Showcase */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Landmark className="h-4 w-4 text-rose-900" />
          Verified Assembly Participation & Public Commitments
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {commitments.map((c) => (
            <div key={c.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <span className="text-[10px] font-bold text-rose-900">{c.type.replace('_', ' ')}</span>
              <p className="font-semibold text-slate-900">{c.title}</p>
              <p className="text-[11px] text-slate-500">{c.date} · {c.status}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
