import { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAtlasStore } from '../../store/useAtlasStore';
import { DISTRICT_ACS, useDistrictStore, type AcCode } from '../../store/useDistrictStore';

const SAMPLE_CSV = `source_system,external_id,name_en,name_ta,category,subcategory,ownership,district_code,ac_code,lgd_code
TNPDS,FPS-058-001,Koothapadi Fair Price Shop 1,கூத்தப்பாடி நியாயவிலைக் கடை 1,FOOD_SECURITY,Full-time,PUBLIC,630,058,221508
UDISE,SCH-058-102,Government High School Koothapadi,அரசு உயர்நிலைப் பள்ளி கூத்தப்பாடி,EDUCATION,High School,PUBLIC,630,058,221508`;

export function AdminAuditModule() {
  const { auditLogs, projects, updateProjectPublishState, resetDemoData } = useAppStore();
  const {
    facilities,
    corrections,
    importBatches,
    accessNotices,
    verifyFacility,
    moderateCorrection,
    stageImportCsv,
    validateAndPublishBatch,
    publishAccessNotice,
    toggleNoticeActive,
  } = useAtlasStore();

  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [importMsg, setImportMsg] = useState('');
  const [noticeFacId, setNoticeFacId] = useState('fac-tour-hog');
  const [noticeTitle, setNoticeTitle] = useState('High Cauvery inflow — Coracle operations suspended until further notice');
  const [noticeRef, setNoticeRef] = useState('District Collector / DEOC Order');
  const {
    roleDef,
    panchayatStaging,
    locationReviewQueue,
    approveStagingRow,
    resolveLocationReview,
  } = useDistrictStore();
  const [stagingFilter, setStagingFilter] = useState<'ALL' | 'DUPLICATES' | 'CANDIDATE'>('DUPLICATES');
  const [assignAcBySeed, setAssignAcBySeed] = useState<Record<string, AcCode>>({});

  const visibleStaging = panchayatStaging
    .filter((r) => {
      if (stagingFilter === 'DUPLICATES') return r.duplicate_flag;
      if (stagingFilter === 'CANDIDATE') return r.ac_mapping_status === 'candidate_only';
      return true;
    })
    .slice(0, 20);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase text-rose-900">Admin · Data Stewardship · Audit</span>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">Staged Imports, Verification, Safety Notices & Audit</h1>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-900 hover:bg-rose-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </div>

      {/* BRD v3.0: 251-Panchayat Staging, Duplicate Pulikal & District Location Review Queue (GEO-01, GEO-02, GEO-05, GEO-06) */}
      <section className="rounded-2xl border border-amber-300 bg-amber-50/40 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase text-rose-900">BRD v3.0 · Dharmapuri District Geo Staging</span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              251 Panchayat Source Rows ({panchayatStaging.filter((r) => r.duplicate_flag).length} Duplicate Review · {panchayatStaging.filter((r) => r.verified_ac_code).length} Verified)
            </h2>
          </div>
          <div className="flex gap-1.5 text-xs">
            {(['DUPLICATES', 'CANDIDATE', 'ALL'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStagingFilter(f)}
                className={`rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                  stagingFilter === f ? 'bg-rose-900 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {f === 'DUPLICATES' ? 'Duplicate Pulikal (2)' : f === 'CANDIDATE' ? 'Candidate Hints' : 'All 251 (Top 20)'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {visibleStaging.map((r) => (
            <div key={r.seed_id} className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
              <div>
                <span className="font-mono font-bold text-rose-900">{r.seed_id}</span> ·{' '}
                <strong>{r.panchayat_name}</strong> ({r.block} Block)
                {r.user_supplied_name && r.user_supplied_name !== r.panchayat_name && (
                  <span className="text-slate-500"> · Supplied: {r.user_supplied_name}</span>
                )}
                {r.duplicate_flag && (
                  <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                    DUPLICATE REVIEW (GEO-02)
                  </span>
                )}
                <p className="text-[11px] text-slate-500">
                  Verified AC: <strong>{r.verified_ac_code ?? 'null'}</strong> · Candidate Hint: {r.candidate_ac_code ?? '—'} · LGD: {r.lgd_code ?? 'null'}
                </p>
              </div>
              {roleDef.canApproveGeo ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={assignAcBySeed[r.seed_id] ?? r.candidate_ac_code ?? '058'}
                    onChange={(e) => setAssignAcBySeed({ ...assignAcBySeed, [r.seed_id]: e.target.value as AcCode })}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-bold"
                  >
                    {DISTRICT_ACS.map((a) => (
                      <option key={a.ac_code} value={a.ac_code}>{a.ac_code} {a.name_en}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      approveStagingRow(
                        r.seed_id,
                        assignAcBySeed[r.seed_id] ?? r.candidate_ac_code ?? '058',
                        '',
                        'Verified by District Admin against official crosswalk'
                      )
                    }
                    className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Approve AC
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">Switch to District Admin to approve</span>
              )}
            </div>
          ))}
        </div>

        {/* District Location Review Queue (GEO-05) */}
        <div className="border-t border-amber-200 pt-3 space-y-2">
          <h3 className="text-xs font-bold text-rose-950">
            District Location Review Queue ({locationReviewQueue.filter((q) => q.status === 'PENDING').length} pending)
          </h3>
          {locationReviewQueue.map((item) => (
            <div key={item.id} className="rounded-xl bg-white border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-mono font-bold text-rose-900">{item.complaint_ref}</span> · {item.panchayat_name} ({item.block ?? 'Urban'}) · Claimed AC: {item.claimed_ac_code}
                <p className="text-[11px] text-slate-500">{item.reason}</p>
              </div>
              {item.status === 'PENDING' && roleDef.canApproveGeo ? (
                <button
                  type="button"
                  onClick={() => resolveLocationReview(item.id, item.claimed_ac_code)}
                  className="rounded-lg bg-rose-900 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  Confirm & Assign AC {item.claimed_ac_code}
                </button>
              ) : (
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  {item.status} {item.assigned_ac_code ?? ''}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* WP2: Staged CSV Import & Atomic Publish (DIR-06, DIR-07) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-rose-900" />
          Master Data Staged CSV Import (Stage → Validate → Atomic Publish)
        </h2>
        <textarea
          rows={4}
          value={csvInput}
          onChange={(e) => setCsvInput(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-[11px]"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const b = stageImportCsv('ADMIN_CSV_UPLOAD', csvInput);
              setImportMsg(`Staged & validated batch ${b.id}: ${b.valid_rows} valid, ${b.duplicate_rows} duplicates, ${b.rejected_rows} rejected.`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-900 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Stage & Validate CSV
          </button>
          {importMsg && <span className="text-xs font-semibold text-emerald-700">{importMsg}</span>}
        </div>
        {importBatches.length > 0 && (
          <div className="divide-y divide-slate-100 pt-2">
            {importBatches.map((b) => (
              <div key={b.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  <strong className="font-mono">{b.id}</strong> · {b.status} · Valid: {b.valid_rows}, Dup: {b.duplicate_rows}, Rejected: {b.rejected_rows}
                </span>
                {b.status !== 'PUBLISHED' && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = validateAndPublishBatch(b.id);
                      setImportMsg(res.message);
                    }}
                    className="rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Approve & Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* DIR-13: Tourism Safety & Closure Notice Publisher */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 sm:p-5 space-y-3">
        <h2 className="text-sm font-bold text-rose-950 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-700" />
          Publish Official Tourism / Facility Safety Closure Notice (DIR-13)
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <select
            value={noticeFacId}
            onChange={(e) => setNoticeFacId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            {facilities.slice(0, 10).map((f) => (
              <option key={f.id} value={f.id}>{f.name_en}</option>
            ))}
          </select>
          <input
            value={noticeTitle}
            onChange={(e) => setNoticeTitle(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            placeholder="Official closure notice..."
          />
          <button
            type="button"
            onClick={() => publishAccessNotice(noticeFacId, noticeTitle, 'CLOSURE', noticeRef)}
            className="rounded-xl bg-rose-800 px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Publish CLOSURE Override
          </button>
        </div>
        {accessNotices.length > 0 && (
          <div className="space-y-1.5 pt-2">
            {accessNotices.map((n) => (
              <div key={n.id} className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-rose-200 text-xs">
                <span>
                  <strong className="text-rose-800">{n.severity}</strong> · {n.title_en} ({n.is_active ? 'ACTIVE' : 'CLEARED'})
                </span>
                <button
                  type="button"
                  onClick={() => toggleNoticeActive(n.id)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                >
                  {n.is_active ? 'Mark Reopened' : 'Reactivate'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* DIR-18: Public Correction Moderation Queue + Facility Verification */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Public Correction Moderation Queue ({corrections.length})</h2>
          {corrections.length === 0 ? (
            <p className="text-xs text-slate-500">No pending corrections. Submit one from any facility in Digital Atlas.</p>
          ) : (
            <div className="space-y-2">
              {corrections.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <strong>{c.facility_name}</strong>
                    <span className="font-bold text-rose-900">{c.moderation_status}</span>
                  </div>
                  <p className="text-slate-600">{c.note}</p>
                  {c.moderation_status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => moderateCorrection(c.id, 'APPROVED')} className="rounded bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer">Approve</button>
                      <button type="button" onClick={() => moderateCorrection(c.id, 'REJECTED')} className="rounded bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 cursor-pointer">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Facility Verification Queue (Sample)</h2>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {facilities.slice(0, 8).map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{f.name_en}</p>
                  <p className="text-[11px] text-slate-500">{f.verification_status}</p>
                </div>
                {f.verification_status !== 'FIELD_VERIFIED' && (
                  <button
                    type="button"
                    onClick={() => verifyFacility(f.id, 'FIELD_VERIFIED')}
                    className="shrink-0 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Mark Verified
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* PUB-04: Public Works Approval + Audit Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          Public Works Publishing Approval (PUB-04)
        </h2>
        <div className="divide-y divide-slate-100">
          {projects.map((p) => (
            <div key={p.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span><strong className="font-mono text-rose-900">{p.project_code}</strong> · {p.title_en}</span>
              <div className="flex gap-1.5">
                {(['DRAFT', 'REVIEW', 'PUBLISHED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateProjectPublishState(p.id, st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      p.publish_state === st ? 'bg-rose-900 text-white' : 'bg-slate-100 text-slate-600'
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

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-2">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-rose-900" />
          Append-Only Audit Log ({auditLogs.length})
        </h2>
        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {auditLogs.map((ev) => (
            <div key={ev.id} className="py-2 text-xs flex flex-col sm:flex-row sm:justify-between gap-1">
              <span><strong className="font-mono">{ev.action}</strong> · {ev.entity_ref} · {ev.note}</span>
              <span className="text-[10px] font-mono text-slate-400">{new Date(ev.at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
