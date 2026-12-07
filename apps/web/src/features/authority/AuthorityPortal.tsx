import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Ban,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  PauseCircle,
  Play,
  Send,
} from 'lucide-react';
import { DEPARTMENTS, GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useDistrictStore } from '../../store/useDistrictStore';
import type { BlockerReason } from '../../types/domain';

const BLOCKER_REASONS: Array<{ code: BlockerReason; label: string }> = [
  { code: 'CITIZEN_INFO_NEEDED', label: 'Citizen information needed' },
  { code: 'WRONG_JURISDICTION', label: 'Wrong jurisdiction' },
  { code: 'DEPT_DEPENDENCY', label: 'Department dependency' },
  { code: 'FUNDING_UNAVAILABLE', label: 'Funding unavailable' },
  { code: 'LAND_LEGAL_APPROVAL', label: 'Land / legal / statutory approval' },
  { code: 'PROCUREMENT_SANCTION', label: 'Procurement / technical sanction' },
  { code: 'WEATHER_FIELD_CONSTRAINTS', label: 'Weather / field constraints' },
];

export function AuthorityPortal() {
  const { lang, complaints, officials, updateComplaintStatus, dispatchOutreach } = useAppStore();
  const { activeAc, getAcLabel } = useDistrictStore();
  const [activeDept, setActiveDept] = useState<string>('ALL');
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [blockerById, setBlockerById] = useState<Record<string, BlockerReason>>({});
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [escalatedMsg, setEscalatedMsg] = useState<string>('');

  const deptComplaints = complaints.filter(
    (c) =>
      (activeAc === 'ALL' || c.constituency_id === `ac-${activeAc}`) &&
      (activeDept === 'ALL' || c.assigned_dept_code === activeDept) &&
      c.status !== 'CLOSED' &&
      c.status !== 'REJECTED'
  );
  const overdue = deptComplaints.filter((c) => c.sla_hours_remaining < 0);
  const collector = officials.find((o) => o.dept_code === 'COLLECTORATE');

  return (
    <div className="space-y-5">
      {/* Authority Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-900 border border-rose-200">
            Department Accountability & Evidence Gates (AC-11 / AC-14)
          </span>
          <h1 className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900">
            {lang === 'ta' ? 'துறை அலுவலர் பணியிடம்' : 'Authority & Department Officer Workspace'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Distinguishes unconfirmed MLA referrals from department acceptance. Closure requires evidence/ATR note.
          </p>
        </div>

        <select
          value={activeDept}
          onChange={(e) => setActiveDept(e.target.value)}
          className="w-full md:w-auto rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Departments ({deptComplaints.length} open)</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name_en}
            </option>
          ))}
        </select>
      </section>

      {/* SLA Escalation Banner */}
      {overdue.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5 text-rose-900">
            <AlertTriangle className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold">SLA Escalation Alert: {overdue.length} Overdue Cases</p>
              <p className="text-xs text-rose-800">Escalate directly to District Head / Collector with case list.</p>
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-800 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-rose-900 shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Escalate to Collector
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
          const blocker = blockerById[c.id] ?? 'DEPT_DEPENDENCY';
          const err = errorById[c.id];

          return (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-rose-900">{c.reference_no}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {c.assigned_dept_code}
                    </span>
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-rose-950">
                      {c.status}
                    </span>
                    {c.referral_channel_mode === 'EXTERNAL_UNCONFIRMED' && c.status === 'REFERRED' && (
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                        External / Unconfirmed
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {lb?.name_en} · {c.habitation}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{lang === 'ta' ? c.description_ta : c.description_en}</p>
                  {c.blocker_reason && (
                    <p className="mt-1 text-[11px] font-semibold text-amber-800">
                      Blocker: {c.blocker_reason.replace(/_/g, ' ')} {c.pending_next_review ? `· Next review: ${c.pending_next_review}` : ''}
                    </p>
                  )}
                </div>

                {c.sla_hours_remaining < 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-800 shrink-0">
                    <Clock className="h-3 w-3" /> {Math.abs(c.sla_hours_remaining)}h Overdue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 shrink-0">
                    <Clock className="h-3 w-3" /> {c.sla_hours_remaining}h left
                  </span>
                )}
              </div>

              <input
                value={note}
                onChange={(e) => {
                  setNoteById({ ...noteById, [c.id]: e.target.value });
                  setErrorById({ ...errorById, [c.id]: '' });
                }}
                placeholder="Required for transfer/closure: enter ATR evidence, inspection findings, or reason..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />

              {err && <p className="text-xs font-bold text-rose-700">{err}</p>}

              {/* Blocker Selector for Pending State (BRD Sec 7) */}
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={blocker}
                  onChange={(e) => setBlockerById({ ...blockerById, [c.id]: e.target.value as BlockerReason })}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium"
                >
                  {BLOCKER_REASONS.map((b) => (
                    <option key={b.code} value={b.code}>
                      Blocker: {b.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const nextRev = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
                    updateComplaintStatus(
                      c.id,
                      'PENDING',
                      `${c.assigned_dept_code} Officer`,
                      note || `Marked Pending (${blocker})`,
                      { blocker_reason: blocker, pending_next_review: nextRev }
                    );
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer"
                >
                  <PauseCircle className="h-3.5 w-3.5" /> Mark Pending
                </button>
              </div>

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
                          note || 'Referral accepted by responsible department',
                          { referral_channel_mode: 'ONBOARDED_PORTAL' }
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!note.trim()) {
                          setErrorById({ ...errorById, [c.id]: 'Reason required to return jurisdiction (AC-13).' });
                          return;
                        }
                        updateComplaintStatus(c.id, 'OFFICE_VERIFIED', `${c.assigned_dept_code} Officer`, note);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" /> Return Jurisdiction
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!note.trim()) {
                          setErrorById({ ...errorById, [c.id]: 'Rejection / duplicate reason required.' });
                          return;
                        }
                        updateComplaintStatus(c.id, 'REJECTED', 'MLA Office Triage', note);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <Ban className="h-3.5 w-3.5" /> Reject / Dup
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
                        note || 'Site inspection scheduled',
                        { inspection_note: note || 'Site inspection scheduled' }
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" /> Schedule Inspection
                  </button>
                )}

                {(c.status === 'INSPECTION_PLANNED' || c.status === 'PENDING') && (
                  <button
                    type="button"
                    onClick={() =>
                      updateComplaintStatus(
                        c.id,
                        'IN_PROGRESS',
                        `${c.assigned_dept_code} Field Officer`,
                        note || 'Field execution resumed / started',
                        { blocker_reason: undefined }
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" /> In Progress
                  </button>
                )}

                {c.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!note.trim()) {
                        setErrorById({ ...errorById, [c.id]: 'Action Taken Report (ATR) & evidence summary required.' });
                        return;
                      }
                      updateComplaintStatus(
                        c.id,
                        'RESOLUTION_SUBMITTED',
                        `${c.assigned_dept_code} Officer`,
                        note,
                        { resolution_note: note }
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <FileCheck2 className="h-3.5 w-3.5" /> Submit ATR & Evidence
                  </button>
                )}

                {c.status === 'RESOLUTION_SUBMITTED' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!c.resolution_note && !note.trim()) {
                        setErrorById({ ...errorById, [c.id]: 'Closure blocked (AC-14): evidence or approved exception required.' });
                        return;
                      }
                      updateComplaintStatus(
                        c.id,
                        'CLOSED',
                        'Independent Verification',
                        note || 'Verified resolution evidence & closed'
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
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
