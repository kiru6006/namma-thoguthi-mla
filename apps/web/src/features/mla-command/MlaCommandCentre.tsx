import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Download,
  FolderPlus,
  MessageSquare,
  Phone,
  Printer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORIES, GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useDistrictStore } from '../../store/useDistrictStore';
import type { CommitmentItem, Complaint } from '../../types/domain';

const MONTHLY_TREND = [
  { month: 'Jul', received: 185, closed: 126 },
  { month: 'Aug', received: 220, closed: 153 },
  { month: 'Sep', received: 192, closed: 143 },
  { month: 'Oct', received: 257, closed: 185 },
  { month: 'Nov', received: 278, closed: 202 },
  { month: 'Dec', received: 152, closed: 89 },
];

export function MlaCommandCentre() {
  const {
    lang,
    complaints,
    projects,
    outreachLogs,
    commitments,
    resolveOfficialsForComplaint,
    dispatchOutreach,
    updateComplaintStatus,
    convertComplaintToProject,
    addCommitment,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string>(complaints[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [localBodyFilter, setLocalBodyFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [quickMsgSent, setQuickMsgSent] = useState<string>('');
  const [newCommitTitle, setNewCommitTitle] = useState('');
  const [newCommitType, setNewCommitType] = useState<CommitmentItem['type']>('MLA_COMMITMENT');
  const { activeAc, roleDef, getAcLabel, locationReviewQueue } = useDistrictStore();

  const scopedComplaints = useMemo(() => {
    return complaints.filter((c) => {
      // BRD v3.0 Sec 27: Dynamic AC scope filter (ALL = district aggregate; single AC = strict filter)
      if (activeAc !== 'ALL' && c.constituency_id !== `ac-${activeAc}`) return false;
      if (localBodyFilter !== 'ALL' && c.local_body_id !== localBodyFilter) return false;
      if (categoryFilter !== 'ALL' && c.category_code !== categoryFilter) return false;
      if (statusFilter === 'OPEN') return c.status !== 'CLOSED' && c.status !== 'REJECTED';
      if (statusFilter === 'OVERDUE') return c.status !== 'CLOSED' && c.sla_hours_remaining < 0;
      if (statusFilter === 'CRITICAL') return c.priority === 'P0' || c.priority === 'P1';
      return true;
    });
  }, [complaints, activeAc, localBodyFilter, categoryFilter, statusFilter]);

  const selected: Complaint | undefined =
    scopedComplaints.find((c) => c.id === selectedId) ?? scopedComplaints[0] ?? complaints[0];

  const stats = useMemo(() => {
    const total = scopedComplaints.length;
    const closed = scopedComplaints.filter((c) => c.status === 'CLOSED').length;
    const open = total - closed;
    const overdue = scopedComplaints.filter((c) => c.status !== 'CLOSED' && c.sla_hours_remaining < 0).length;
    const critical = scopedComplaints.filter((c) => c.status !== 'CLOSED' && (c.priority === 'P0' || c.priority === 'P1')).length;
    const closureRate = total ? Math.round((closed / total) * 1000) / 10 : 0;
    return { total, open, closed, overdue, critical, closureRate };
  }, [scopedComplaints]);

  const deptChartData = useMemo(() => {
    const map: Record<string, number> = {};
    scopedComplaints.forEach((c) => {
      map[c.assigned_dept_code] = (map[c.assigned_dept_code] ?? 0) + 1;
    });
    return Object.entries(map).map(([dept, count]) => ({ dept, count }));
  }, [scopedComplaints]);

  const scopedProjects = useMemo(
    () => projects.filter((p) => activeAc === 'ALL' || (p.constituency_id ?? 'ac-058') === `ac-${activeAc}`),
    [projects, activeAc]
  );

  const fundPieData = useMemo(() => {
    const sanc = scopedProjects.reduce((s, p) => s + p.sanctioned_lakhs, 0);
    const rel = scopedProjects.reduce((s, p) => s + p.released_lakhs, 0);
    const spent = scopedProjects.reduce((s, p) => s + p.spent_lakhs, 0);
    const releasedUnspent = Math.max(0, Number((rel - spent).toFixed(1)));
    const unreleased = Math.max(0, Number((sanc - rel).toFixed(1)));
    return [
      { name: 'Spent', value: Number(spent.toFixed(1)), color: '#059669' },
      { name: 'Released Unspent', value: releasedUnspent, color: '#eab308' },
      { name: 'Unreleased', value: unreleased, color: '#94a3b8' },
    ];
  }, [scopedProjects]);

  const closurePieData = [
    { name: 'Closed', value: stats.closed, color: '#059669' },
    { name: 'Open', value: stats.open, color: '#881337' },
  ];

  const exportCsv = () => {
    const headers = ['Reference', 'Status', 'Priority', 'Department', 'LocalBody', 'Habitation', 'Created'];
    const rows = scopedComplaints.map((c) => {
      const lb = GEO_MASTER.local_bodies.find((b) => b.id === c.local_body_id)?.name_en ?? c.local_body_id;
      return [c.reference_no, c.status, c.priority, c.assigned_dept_code, lb, c.habitation, c.created_at]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',');
    });
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pennagaram-058-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resolvedChain = selected ? resolveOfficialsForComplaint(selected.category_code) : [];
  const selectedBody = GEO_MASTER.local_bodies.find((b) => b.id === selected?.local_body_id);
  const selectedCat = CATEGORIES.find((c) => c.code === selected?.category_code);
  const complaintLogs = outreachLogs.filter((l) => l.complaint_id === selected?.id);

  return (
    <div className="space-y-5">
      {/* Active AC Context Strip (BRD v3.0 Sec 27) */}
      <div className="rounded-2xl bg-rose-950 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-bold text-amber-300">{getAcLabel(activeAc, lang)}</span>{' '}
          <span className="text-rose-200">· Role: {roleDef.labelEn}</span>
        </div>
        <div className="text-rose-100">
          Pending District Location Review Queue: <strong>{locationReviewQueue.filter((q) => q.status === 'PENDING').length}</strong>
        </div>
      </div>

      {/* Global Filter & Export Bar (MLA-09) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
          <select
            value={localBodyFilter}
            onChange={(e) => setLocalBodyFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All 35 Local Bodies</option>
            {GEO_MASTER.local_bodies.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name_en}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All 28 Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name_en}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All States</option>
            <option value="OPEN">Open Backlog</option>
            <option value="OVERDUE">Overdue Only</option>
            <option value="CRITICAL">Critical P0 / P1</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-900 px-3 py-2 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: lang === 'ta' ? 'மொத்த புகார்கள்' : 'Total Cases', value: stats.total, tone: 'text-slate-900' },
          { label: lang === 'ta' ? 'நிலுவையில்' : 'Open Backlog', value: stats.open, tone: 'text-rose-900' },
          { label: lang === 'ta' ? 'தீர்க்கப்பட்டது' : 'Closed', value: stats.closed, tone: 'text-emerald-700' },
          { label: lang === 'ta' ? 'காலதாமதம்' : 'Overdue SLA', value: stats.overdue, tone: 'text-rose-700' },
          { label: lang === 'ta' ? 'அவசரம் P0/P1' : 'Critical P0/P1', value: stats.critical, tone: 'text-amber-700' },
          { label: lang === 'ta' ? 'தீர்வு விகிதம்' : 'Cohort Closure', value: `${stats.closureRate}%`, tone: 'text-indigo-700' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <p className="text-[11px] font-semibold text-slate-500">{k.label}</p>
            <p className={`mt-1 text-xl sm:text-2xl font-bold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* 4-Chart Analytics Grid (BRD Sec 13.2) */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase text-slate-700 mb-2">Complaints by Department</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dept" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#881337" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase text-slate-700 mb-2">Monthly Received vs Closed Trend (Synthetic)</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="received" stroke="#881337" strokeWidth={2} />
                <Line type="monotone" dataKey="closed" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase text-slate-700 mb-2">Cohort Closure Split</h2>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={closurePieData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={3}>
                  {closurePieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase text-slate-700 mb-2">Sanctioned Fund Disposition (₹ Lakh)</h2>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={fundPieData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={3}>
                  {fundPieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Complaint Queue + Complaint 360 with Instant Official Outreach */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">
            Filtered Queue ({scopedComplaints.length})
          </h2>
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {scopedComplaints.map((c) => {
              const lb = GEO_MASTER.local_bodies.find((b) => b.id === c.local_body_id);
              const active = c.id === selected?.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    setQuickMsgSent('');
                  }}
                  className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                    active ? 'border-rose-900 bg-rose-50/70' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-bold text-rose-900">{c.reference_no}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                      {c.priority} · {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2">
                    {lang === 'ta' ? c.description_ta : c.description_en}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{lb?.name_en} · {c.assigned_dept_code}</span>
                    {c.sla_hours_remaining < 0 && c.status !== 'CLOSED' && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-rose-700">
                        <Clock className="h-3 w-3" /> {Math.abs(c.sla_hours_remaining)}h overdue
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {selected && (
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-rose-900">{selected.reference_no}</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-rose-950">
                    {selectedCat?.name_en} · {selected.priority}
                  </span>
                </div>
                <h3 className="mt-1 text-sm sm:text-base font-bold text-slate-900">
                  {selectedBody?.name_en} — {selected.habitation}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-700">
                  {lang === 'ta' ? selected.description_ta : selected.description_en}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.status !== 'CLOSED' && (
                  <button
                    type="button"
                    onClick={() => convertComplaintToProject(selected, 12.5, 'MLACDS 2025-26')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-900 cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" /> Link Project
                  </button>
                )}
                {selected.status === 'AI_CLASSIFIED' && (
                  <button
                    type="button"
                    onClick={() => updateComplaintStatus(selected.id, 'OFFICE_VERIFIED', 'MLA Office Admin', 'Verified')}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                  </button>
                )}
              </div>
            </div>

            {/* Auto-Resolved Responsible Officials */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-rose-900 flex items-center gap-1.5">
                <AlertOctagon className="h-4 w-4" /> Quick Contact Responsible Officials
              </h4>
              {quickMsgSent && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800">
                  {quickMsgSent}
                </div>
              )}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {resolvedChain.slice(0, 4).map((off, idx) => {
                  const msg = `வணக்கம் ${off.designation_ta || off.designation_en} அவர்களே,\nபுகார்: ${selected.reference_no} (${selected.priority})\nஇடம்: ${selectedBody?.name_ta ?? ''} - ${selected.habitation}\nவிவரம்: ${selected.description_ta}\nஉடனடி நடவடிக்கை எடுத்து தகவல் தெரிவிக்கவும். — பென்னாகரம் MLA அலுவலகம்`;
                  return (
                    <div key={off.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="rounded bg-white px-1.5 py-0.5 font-bold text-rose-900 border border-rose-200">
                          {idx === 0 ? 'Primary Officer' : `Escalation T${off.tier}`}
                        </span>
                        <span className="font-mono text-slate-500">{off.mobile_primary}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-900">{off.designation_en}</p>
                      <p className="text-[11px] text-slate-600">{off.full_name_en}</p>
                      <div className="flex gap-1.5">
                        <a
                          href={`tel:${off.mobile_primary}`}
                          onClick={() => {
                            dispatchOutreach({
                              complaint_id: selected.id,
                              complaint_ref: selected.reference_no,
                              officer_id: off.id,
                              channel: 'CALL',
                              message_snapshot: `Direct call regarding ${selected.reference_no}`,
                            });
                            setQuickMsgSent(`Call logged to ${off.full_name_en}`);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-700 py-2 text-[11px] font-bold text-white"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                        <a
                          href={`https://wa.me/${off.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => {
                            dispatchOutreach({
                              complaint_id: selected.id,
                              complaint_ref: selected.reference_no,
                              officer_id: off.id,
                              channel: 'WHATSAPP',
                              message_snapshot: msg,
                            });
                            setQuickMsgSent(`WhatsApp dispatched & logged to ${off.full_name_en}`);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-green-600 py-2 text-[11px] font-bold text-white"
                        >
                          <MessageSquare className="h-3 w-3" /> Pass Msg <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              Logged outreach messages for this ticket: <strong>{complaintLogs.length}</strong>
            </div>
          </div>
        )}
      </div>

      {/* MLA Commitments, Gram Sabha & Assembly Matters Register (MLA-08) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <BookmarkCheck className="h-4 w-4 text-rose-900" />
          MLA Commitments, Gram Sabha Resolutions & Assembly Matters ({commitments.length})
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCommitTitle.trim()) return;
            addCommitment({
              type: newCommitType,
              local_body_id: 'lb-gp-koothapadi',
              title: newCommitTitle.trim(),
              date: new Date().toISOString().slice(0, 10),
              status: 'OPEN',
              reference_no: `CMT-058-${Date.now().toString().slice(-4)}`,
            });
            setNewCommitTitle('');
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <select
            value={newCommitType}
            onChange={(e) => setNewCommitType(e.target.value as CommitmentItem['type'])}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
          >
            <option value="MLA_COMMITMENT">MLA Public Commitment</option>
            <option value="GRAM_SABHA">Gram Sabha Resolution</option>
            <option value="ASSEMBLY_QUESTION">Assembly Question / Representation</option>
          </select>
          <input
            value={newCommitTitle}
            onChange={(e) => setNewCommitTitle(e.target.value)}
            placeholder="Record new commitment, Gram Sabha resolution, or Assembly representation..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button type="submit" className="rounded-xl bg-rose-900 px-4 py-2 text-xs font-bold text-white cursor-pointer">
            Add Record
          </button>
        </form>
        <div className="grid gap-2.5 md:grid-cols-3">
          {commitments.map((cm) => (
            <div key={cm.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-rose-950">
                  {cm.type.replace('_', ' ')}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{cm.date}</span>
              </div>
              <p className="font-semibold text-slate-900">{cm.title}</p>
              <p className="text-[11px] text-emerald-700 font-bold">{cm.status}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
