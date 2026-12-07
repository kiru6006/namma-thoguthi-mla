import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, IndianRupee, Landmark, TrendingUp } from 'lucide-react';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useDistrictStore } from '../../store/useDistrictStore';

export function ProjectsFundsModule() {
  const { lang, projects, schemes } = useAppStore();
  const { activeAc, getAcLabel } = useDistrictStore();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const scopedProjects = useMemo(
    () => projects.filter((p) => activeAc === 'ALL' || (p.constituency_id ?? 'ac-058') === `ac-${activeAc}`),
    [projects, activeAc]
  );

  const totals = useMemo(() => {
    return scopedProjects.reduce(
      (acc, p) => ({
        est: acc.est + p.estimated_lakhs,
        sanc: acc.sanc + p.sanctioned_lakhs,
        rel: acc.rel + p.released_lakhs,
        spent: acc.spent + p.spent_lakhs,
      }),
      { est: 0, sanc: 0, rel: 0, spent: 0 }
    );
  }, [scopedProjects]);

  const anomalies = useMemo(() => {
    return scopedProjects.filter((p) => {
      if (p.sanctioned_lakhs <= 0) return false;
      const finPct = (p.spent_lakhs / p.sanctioned_lakhs) * 100;
      return finPct - p.physical_pct >= 25;
    });
  }, [scopedProjects]);

  const filtered = scopedProjects.filter((p) => statusFilter === 'ALL' || p.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Fund 360 KPI Row (AC-17: Explicit Released-Unspent vs Unreleased Separation) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Sanctioned</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">₹{totals.sanc.toFixed(1)} L</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Released</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-teal-700">₹{totals.rel.toFixed(1)} L</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Verified Spent</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700">₹{totals.spent.toFixed(1)} L</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Released Unspent</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-amber-700">
            ₹{Math.max(0, totals.rel - totals.spent).toFixed(1)} L
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs col-span-2 lg:col-span-1">
          <p className="text-xs font-semibold text-slate-500">Unreleased Sanction</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-600">
            ₹{Math.max(0, totals.sanc - totals.rel).toFixed(1)} L
          </p>
        </div>
      </div>

      {/* Financial Intelligence Review Alerts (Non-accusatory per BRD Sec 18) */}
      {anomalies.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <AlertCircle className="h-4 w-4 text-amber-700" />
            Financial Intelligence Review Alerts ({anomalies.length}) — For Audit Review Only
          </div>
          {anomalies.map((a) => {
            const finPct = Math.round((a.spent_lakhs / a.sanctioned_lakhs) * 100);
            return (
              <div key={a.id} className="rounded-xl bg-white p-3 border border-amber-200 text-xs text-slate-700">
                <strong className="font-mono text-amber-900">{a.project_code}</strong> · {a.title_en} — Financial
                expenditure is <strong>{finPct}%</strong> while physical completion is <strong>{a.physical_pct}%</strong>.
                Recommended for joint engineering inspection.
              </div>
            );
          })}
        </div>
      )}

      {/* Development Works Ledger */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-teal-700" />
              {lang === 'ta' ? 'வளர்ச்சிப் பணிகள் & நிதி கண்காணிப்பு' : 'Development Works & Fund Traceability'}
            </h2>
            <p className="text-xs text-slate-500">
              Distinguishes MLA-Initiated, MLA-Recommended, and Department-Led works across MLACDS, JJM, PMGSY & SFC.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="ALL">All Works ({projects.length})</option>
            <option value="PROPOSED">Proposed</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const lb = GEO_MASTER.local_bodies.find((b) => b.id === p.local_body_id);
            return (
              <div key={p.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-teal-800">{p.project_code}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {p.initiation_type.replace('_', ' ')}
                      </span>
                      <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                        {p.status}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">
                      {lang === 'ta' ? p.title_ta : p.title_en}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lb?.name_en} · {p.dept_code} · {p.fund_source}
                    </p>
                  </div>
                  {p.status === 'COMPLETED' && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Sanctioned</span>
                    <strong>₹{p.sanctioned_lakhs} L</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Spent</span>
                    <strong className="text-emerald-700">₹{p.spent_lakhs} L</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Households</span>
                    <strong>{p.beneficiary_households}</strong>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold mb-1">
                    <span>Physical Progress</span>
                    <span>{p.physical_pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${p.physical_pct}%` }}
                    />
                  </div>
                </div>

                {p.blocker && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1.5">
                    <strong>Blocker:</strong> {p.blocker}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Schemes Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Landmark className="h-4 w-4 text-teal-700" />
          Verified Government Schemes ({schemes.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {schemes.map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
              <span className="inline-flex items-center gap-1 font-bold text-teal-800">
                <IndianRupee className="h-3 w-3" /> {s.beneficiary_category}
              </span>
              <p className="font-bold text-slate-900">{lang === 'ta' ? s.name_ta : s.name_en}</p>
              <p className="text-slate-600">{s.benefits}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
