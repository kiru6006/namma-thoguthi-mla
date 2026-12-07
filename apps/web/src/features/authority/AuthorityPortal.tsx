import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Play,
  Send,
} from 'lucide-react';
import { DEPARTMENTS, GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';

export function AuthorityPortal() {
  const { lang, complaints, officials, updateComplaintStatus, dispatchOutreach } = useAppStore();
  const [activeDept, setActiveDept] = useState<string>('ALL');
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [escalatedMsg, setEscalatedMsg] = useState<string>('');

  const deptComplaints = complaints.filter(
    (c) => (activeDept === 'ALL' || c.assigned_dept_code === activeDept) && c.status !== 'CLOSED'
  );
  const overdue = deptComplaints.filter((c) => c.sla_hours_remaining < 0);

  const collector = officials.find((o) => o.dept_code === 'COLLECTORATE');

  return (
    <div className="space-y-6">
      {/* Authority Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800 border border-indigo-200">
            Department Accountability & Action Portal
          </span>
          <h1 className="mt-1.5 text-xl font-bold text-slate-900">
            {lang === 'ta' ? 'துறை அலுவலர் பணியிடம்' : 'Authority & Department Officer Workspace'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Distinguishes MLA Office Referrals from Department Acceptance, Field Inspection, and Verified Resolution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Department View:</label>
          <select
            value={activeDept}
            onChange={(e) => setActiveDept(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All Departments ({complaints.filter((c) => c.status !== 'CLOSED').length} open)</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.code} value={d.code}>
                {d.name_en}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* SLA Escalation Banner */}
      {overdue.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5 text-rose-900">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold">
                SLA Escalation Alert: {overdue.length} Overdue Cases Requiring Immediate Action
              </p>
              <p className="text-xs text-rose-800">
                Cases past internal monitoring target can be escalated directly to the District Head / Collector.
              </p>
            </div>
          </div>
          {collector && (
            <button
              type="button"
              onClick={() => {
                dispatchOutreach({
                  officer_id: collector.id,
                  channel: 'WHATSAPP',
                  message_snapshot: `Escalation Summary: ${overdue.length} overdue grievances in Pennagaram AC 058 (${overdue
                    .map((o) => o.reference_no)
                    .join(', ')}) awaiting departmental action.`,
                });
                setEscalatedMsg(`Escalation brief logged to ${collector.designation_en}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-800 shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Escalate to Collector
            </button>
          )}
        </div>
      )}

      {escalatedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {escalatedMsg}
        </div>
      )}

      {/* Active Department Cases */}
      <div className="grid gap-4 lg:grid-cols-2">
        {deptComplaints.map((c) => {
          const lb = GEO_MASTER.local_bodies.find((b) => b.id === c.local_body_id);
          const note = noteById[c.id] ?? '';
          return (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-800">{c.reference_no}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {c.assigned_dept_code}
                    </span>
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                      {c.status}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {lb?.name_en} · {c.habitation}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{lang === 'ta' ? c.description_ta : c.description_en}</p>
                </div>
                {c.sla_hours_remaining < 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-800 shrink-0">
                    <Clock className="h-3 w-3" /> {Math.abs(c.sla_hours_remaining)}h Overdue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 shrink-0">
                    <Clock className="h-3 w-3" /> {c.sla_hours_remaining}h SLA left
                  </span>
                )}
              </div>

              <input
                value={note}
                onChange={(e) => setNoteById({ ...noteById, [c.id]: e.target.value })}
                placeholder="Enter inspection findings, action taken report (ATR), or transfer reason..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />

              <div className="flex flex-wrap gap-2">
                {['REGISTERED', 'AI_CLASSIFIED', 'OFFICE_VERIFIED', 'REFERRED', 'REOPENED'].includes(c.status) && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaintStatus(
                          c.id,
                          'ACKNOWLEDGED',
                          `${c.assigned_dept_code} Nodal Officer`,
                          note || 'Referral accepted by responsible department'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" /> Accept Referral
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaintStatus(
                          c.id,
                          'OFFICE_VERIFIED',
                          `${c.assigned_dept_code} Officer`,
                          note || 'Jurisdiction correction requested — returned to MLA Office'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" /> Request Transfer
                    </button>
                  </>
                )}

                {c.status === 'ACKNOWLEDGED' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(
                        c.id,
                        'INSPECTION_PLANNED',
                        `${c.assigned_dept_code} Field Officer`,
                        note || 'Site inspection scheduled with panchayat secretary',
                        { inspection_note: note || 'Site inspection scheduled' }
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" /> Schedule Inspection
                  </button>
                )}

                {c.status === 'INSPECTION_PLANNED' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(
                        c.id,
                        'IN_PROGRESS',
                        `${c.assigned_dept_code} Field Officer`,
                        note || 'Field repair / execution work started'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" /> Mark Work In Progress
                  </button>
                )}

                {c.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(
                        c.id,
                        'RESOLUTION_SUBMITTED',
                        `${c.assigned_dept_code} Officer`,
                        note || 'Action Taken Report & after-repair photo uploaded',
                        { resolution_note: note || 'Completed with photographic evidence' }
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <FileCheck2 className="h-3.5 w-3.5" /> Submit ATR & Evidence
                  </button>
                )}

                {c.status === 'RESOLUTION_SUBMITTED' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(
                        c.id,
                        'CLOSED',
                        'Independent Verification',
                        note || 'Field verified & closed with citizen confirmation'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verify & Close
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
