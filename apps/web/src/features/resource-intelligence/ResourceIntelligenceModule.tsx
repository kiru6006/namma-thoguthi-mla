import { useMemo, useState } from 'react';
import { BarChart3, Building2, ExternalLink, Info, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useAtlasStore } from '../../store/useAtlasStore';

export function ResourceIntelligenceModule() {
  const { complaints, projects, setPortal } = useAppStore();
  const { facilities, corrections, setPrefillFacility } = useAtlasStore();
  const [selectedFacId, setSelectedFacId] = useState<string>(facilities[0]?.id ?? '');

  // DIR-03: Outside-AC referrals explicitly separated from inside-AC counts
  const insideAc = facilities.filter((f) => f.coverage_scope === 'INSIDE_AC');
  const outsideAc = facilities.filter((f) => f.coverage_scope === 'OUTSIDE_REFERRAL');
  const unvalidated = facilities.filter((f) => f.coverage_scope === 'UNVALIDATED');
  const verified = insideAc.filter((f) => ['FIELD_VERIFIED', 'PUBLISHED'].includes(f.verification_status));
  const pendingCorrections = corrections.filter((c) => c.moderation_status === 'PENDING');

  const chartData = useMemo(() => {
    const groups: Record<string, { domain: string; verified: number; unverified: number }> = {};
    insideAc.forEach((f) => {
      if (!groups[f.category_code]) {
        groups[f.category_code] = { domain: f.category_code.slice(0, 10), verified: 0, unverified: 0 };
      }
      if (['FIELD_VERIFIED', 'PUBLISHED'].includes(f.verification_status)) groups[f.category_code].verified++;
      else groups[f.category_code].unverified++;
    });
    return Object.values(groups);
  }, [insideAc]);

  // DIR-12: Institution 360 linking Facility -> Complaints -> Projects -> Funds -> Source
  const fac = facilities.find((f) => f.id === selectedFacId) ?? facilities[0];
  const facLb = GEO_MASTER.local_bodies.find((b) => b.id === fac?.local_body_id);
  const linkedComplaints = complaints.filter(
    (c) => c.local_body_id === fac?.local_body_id && c.category_code === fac?.complaint_category_code
  );
  const linkedProjects = projects.filter(
    (p) => p.local_body_id === fac?.local_body_id && p.dept_code === fac?.dept_code
  );

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <span className="text-[11px] font-bold uppercase text-rose-900">BRD v2.0 · Section 21 · Resource Intelligence</span>
        <h1 className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
          AC 058 Service Coverage, Verification & Institution 360°
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Missing records are never inferred as service absence. Coverage % remains explicitly <strong>Unknown</strong> until official department census denominators are imported (DIR-11).
        </p>
      </section>

      {/* KPI Strip (DIR-03 & DIR-11) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Inside-AC Seeded</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{insideAc.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Field Verified</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{verified.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Boundary Unvalidated</p>
          <p className="mt-1 text-xl font-bold text-amber-700">{unvalidated.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Outside-AC Referrals</p>
          <p className="mt-1 text-xl font-bold text-sky-700">{outsideAc.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Census Coverage %</p>
          <p className="mt-1 text-xl font-bold text-slate-500">Unknown</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] text-slate-500">Pending Corrections</p>
          <p className="mt-1 text-xl font-bold text-rose-800">{pendingCorrections.length}</p>
        </div>
      </div>

      {/* Validation Status Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-rose-900" />
          Directory Verification Status by Domain (Inside-AC Records Only)
        </h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="domain" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="verified" name="Verified" stackId="a" fill="#059669" />
              <Bar dataKey="unverified" name="Source-Listed / Pending" stackId="a" fill="#eab308" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* DIR-12: Institution 360° */}
      {fac && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-rose-900" />
              Institution 360° — Facility → Complaints → Projects → Source
            </h2>
            <select
              value={fac.id}
              onChange={(e) => setSelectedFacId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name_en} ({f.verification_status})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
              <p className="font-bold text-slate-900">{fac.name_en}</p>
              <p className="text-slate-600">{fac.name_ta}</p>
              <p><strong>Scope:</strong> {fac.coverage_scope}</p>
              <p><strong>Locality:</strong> {facLb?.name_en ?? 'Unvalidated'}</p>
              <p><strong>Verification:</strong> {fac.verification_status} ({fac.source_date})</p>
              <a href={fac.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-rose-900 underline pt-1">
                Verify Source <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-2">
              <p className="font-bold text-slate-900">Linked Complaints ({linkedComplaints.length})</p>
              {linkedComplaints.length === 0 ? (
                <p className="text-slate-500">No active complaints linked to this facility.</p>
              ) : (
                linkedComplaints.map((c) => (
                  <div key={c.id} className="rounded bg-white p-2 border border-slate-200">
                    <span className="font-mono font-bold text-rose-900">{c.reference_no}</span> · {c.status}
                    <p className="text-slate-600 line-clamp-1">{c.description_en}</p>
                  </div>
                ))
              )}
              <button
                type="button"
                onClick={() => {
                  setPrefillFacility(fac);
                  setPortal('citizen');
                }}
                className="rounded-lg bg-rose-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
              >
                + Log Facility Complaint
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-2">
              <p className="font-bold text-slate-900">Linked Works & Funds ({linkedProjects.length})</p>
              {linkedProjects.length === 0 ? (
                <p className="text-slate-500">No development works linked yet.</p>
              ) : (
                linkedProjects.map((p) => (
                  <div key={p.id} className="rounded bg-white p-2 border border-slate-200">
                    <span className="font-mono font-bold text-emerald-800">{p.project_code}</span> · ₹{p.sanctioned_lakhs}L
                    <p className="text-slate-600 line-clamp-1">{p.title_en}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
            <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Stewardship Action Queue:</strong> 192 Pennagaram taluk Fair Price Shops (TNPDS) and UDISE+ school records await official CSV export before AC-level totals can be certified.
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
