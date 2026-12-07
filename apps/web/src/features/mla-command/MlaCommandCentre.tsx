import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderPlus,
  MessageSquare,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORIES, GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import type { Complaint } from '../../types/domain';

export function MlaCommandCentre() {
  const {
    lang,
    complaints,
    projects,
    outreachLogs,
    resolveOfficialsForComplaint,
    dispatchOutreach,
    updateComplaintStatus,
    convertComplaintToProject,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string>(complaints[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [quickMsgSent, setQuickMsgSent] = useState<string>('');

  const selected: Complaint | undefined = complaints.find((c) => c.id === selectedId) ?? complaints[0];

  const stats = useMemo(() => {
    const total = complaints.length;
    const closed = complaints.filter((c) => c.status === 'CLOSED').length;
    const open = total - closed;
    const overdue = complaints.filter((c) => c.status !== 'CLOSED' && c.sla_hours_remaining < 0).length;
    const critical = complaints.filter((c) => c.status !== 'CLOSED' && (c.priority === 'P0' || c.priority === 'P1')).length;
    const closureRate = total ? Math.round((closed / total) * 1000) / 10 : 0;
    return { total, open, closed, overdue, critical, closureRate };
  }, [complaints]);

  const deptChartData = useMemo(() => {
    const map: Record<string, number> = {};
    complaints.forEach((c) => {
      map[c.assigned_dept_code] = (map[c.assigned_dept_code] ?? 0) + 1;
    });
    return Object.entries(map).map(([dept, count]) => ({ dept, count }));
  }, [complaints]);

  const fundTotals = useMemo(() => {
    return projects.reduce(
      (acc, p) => ({
        sanctioned: acc.sanctioned + p.sanctioned_lakhs,
        released: acc.released + p.released_lakhs,
        spent: acc.spent + p.spent_lakhs,
      }),
      { sanctioned: 0, released: 0, spent: 0 }
    );
  }, [projects]);

  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter === 'OPEN') return c.status !== 'CLOSED';
    if (statusFilter === 'OVERDUE') return c.status !== 'CLOSED' && c.sla_hours_remaining < 0;
    if (statusFilter === 'CRITICAL') return c.priority === 'P0' || c.priority === 'P1';
    return true;
  });

  const resolvedChain = selected ? resolveOfficialsForComplaint(selected.category_code) : [];
  const selectedBody = GEO_MASTER.local_bodies.find((b) => b.id === selected?.local_body_id);
  const selectedCat = CATEGORIES.find((c) => c.code === selected?.category_code);
  const complaintLogs = outreachLogs.filter((l) => l.complaint_id === selected?.id);

  return (
    <div className="space-y-6">
      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: lang === 'ta' ? 'மொத்த புகார்கள்' : 'Total Complaints', value: stats.total, tone: 'text-slate-900' },
          { label: lang === 'ta' ? 'நிலுவையில்' : 'Open', value: stats.open, tone: 'text-teal-700' },
          { label: lang === 'ta' ? 'தீர்க்கப்பட்டது' : 'Closed', value: stats.closed, tone: 'text-emerald-700' },
          { label: lang === 'ta' ? 'காலதாமதம்' : 'Overdue (SLA)', value: stats.overdue, tone: 'text-rose-700' },
          { label: lang === 'ta' ? 'அவசரம் (P0/P1)' : 'Critical P0/P1', value: stats.critical, tone: 'text-amber-700' },
          { label: lang === 'ta' ? 'தீர்வு விகிதம்' : 'Closure Rate', value: `${stats.closureRate}%`, tone: 'text-indigo-700' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-[11px] font-semibold text-slate-500">{k.label}</p>
            <p className={`mt-1 text-2xl font-bold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            {lang === 'ta' ? 'துறை வாரியான புகார்கள்' : 'Complaints by Responsible Department'}
          </h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {lang === 'ta' ? 'வளர்ச்சி நிதி சுருக்கம்' : 'Development Fund Overview'}
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Sanctioned</span>
                <strong className="text-slate-900">₹{fundTotals.sanctioned.toFixed(1)} L</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Released</span>
                <strong className="text-teal-700">₹{fundTotals.released.toFixed(1)} L</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expenditure</span>
                <strong className="text-emerald-700">₹{fundTotals.spent.toFixed(1)} L</strong>
              </div>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            <div className="font-bold flex items-center gap-1">
              <ShieldAlert className="h-4 w-4" />
              Requires MLA Intervention
            </div>
            <p className="mt-1">
              {stats.overdue} overdue complaints & 1 financial/physical progress mismatch flagged for review.
            </p>
          </div>
        </div>
      </div>

      {/* Complaint Queue + Complaint 360 with Instant Official Outreach */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Queue */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              {lang === 'ta' ? 'புகார் வரிசை' : 'Constituency Grievance Queue'}
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
            >
              <option value="ALL">All ({complaints.length})</option>
              <option value="OPEN">Open ({stats.open})</option>
              <option value="OVERDUE">Overdue ({stats.overdue})</option>
              <option value="CRITICAL">Critical P0/P1 ({stats.critical})</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {filteredComplaints.map((c) => {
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
                    active ? 'border-teal-600 bg-teal-50/60' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-bold text-teal-800">{c.reference_no}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        c.priority === 'P0'
                          ? 'bg-rose-100 text-rose-800'
                          : c.priority === 'P1'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {c.priority} · {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2">
                    {lang === 'ta' ? c.description_ta : c.description_en}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{lb?.name_en} · {c.assigned_dept_code}</span>
                    {c.sla_hours_remaining < 0 && c.status !== 'CLOSED' && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-rose-600">
                        <Clock className="h-3 w-3" /> {Math.abs(c.sla_hours_remaining)}h overdue
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Complaint 360 + Rapid Official Contact */}
        {selected && (
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-teal-800">{selected.reference_no}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold">
                    {selectedCat?.name_en} · {selected.priority}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  {selectedBody?.name_en} ({selectedBody?.name_ta}) — {selected.habitation}
                </h3>
                <p className="mt-1 text-sm text-slate-700">
                  {lang === 'ta' ? selected.description_ta : selected.description_en}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.status !== 'CLOSED' && (
                  <button
                    type="button"
                    onClick={() =>
                      convertComplaintToProject(selected, 12.5, 'MLACDS 2025-26')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    Convert to Project
                  </button>
                )}
                {selected.status === 'AI_CLASSIFIED' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(selected.id, 'OFFICE_VERIFIED', 'MLA Office Admin', 'Verified location & priority')
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verify
                  </button>
                )}
              </div>
            </div>

            {/* Auto-Resolved Responsible Officials — 1-Click Pass Message */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wide text-teal-800 flex items-center gap-1.5">
                  <AlertOctagon className="h-4 w-4" />
                  Auto-Matched Responsible Officials — Quick Contact & Pass Message
                </h4>
                <span className="text-[11px] text-slate-400">Dept: {selected.assigned_dept_code}</span>
              </div>

              {quickMsgSent && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
                  {quickMsgSent}
                </div>
              )}

              <div className="grid gap-2.5 sm:grid-cols-2">
                {resolvedChain.slice(0, 4).map((off, idx) => {
                  const msg = `வணக்கம் ${off.designation_ta || off.designation_en} அவர்களே,\nபுகார்: ${selected.reference_no} (${selected.priority})\nஇடம்: ${selectedBody?.name_ta ?? ''} - ${selected.habitation}\nவிவரம்: ${selected.description_ta}\nஉடனடி நடவடிக்கை எடுத்து தகவல் தெரிவிக்கவும். — பென்னாகரம் MLA அலுவலகம்`;
                  return (
                    <div key={off.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-teal-800 border border-teal-200">
                          {idx === 0 ? 'Primary Officer' : `Escalation Tier ${off.tier}`}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">{off.mobile_primary}</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{off.designation_en}</p>
                        <p className="text-[11px] text-slate-600">{off.full_name_en}</p>
                      </div>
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
                            setQuickMsgSent(`Call logged to ${off.full_name_en} (${off.designation_en})`);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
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
                            setQuickMsgSent(`WhatsApp message dispatched & logged to ${off.full_name_en}`);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-green-600 py-1.5 text-[11px] font-bold text-white hover:bg-green-700"
                        >
                          <MessageSquare className="h-3 w-3" /> Pass Msg
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complaint Outreach & Lifecycle History */}
            <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2">10-Stage Lifecycle History</h4>
                <div className="space-y-2 border-l-2 border-teal-600 pl-3 text-xs">
                  {selected.history.map((h, i) => (
                    <div key={i}>
                      <span className="font-bold text-slate-900">{h.status}</span>{' '}
                      <span className="text-slate-400">· {h.by}</span>
                      <p className="text-slate-600">{h.note}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2">
                  Outreach Log ({complaintLogs.length})
                </h4>
                {complaintLogs.length === 0 ? (
                  <p className="text-xs text-slate-400">No messages dispatched yet. Click Call or Pass Msg above.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {complaintLogs.map((l) => (
                      <div key={l.id} className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                        <div className="font-bold text-teal-800">
                          {l.channel} → {l.officer_name}
                        </div>
                        <p className="text-slate-600 line-clamp-2 mt-0.5">{l.message_snapshot}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
