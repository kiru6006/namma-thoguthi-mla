import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import type { Official, OutreachChannel } from '../../types/domain';

const TIER_LABELS: Record<number, string> = {
  1: 'Tier 1 · Field',
  2: 'Tier 2 · Block / Taluk',
  3: 'Tier 3 · Division',
  4: 'Tier 4 · District HQ',
};

export function OfficialsDirectory() {
  const {
    lang,
    officials,
    complaints,
    outreachLogs,
    dispatchOutreach,
    updateOfficialIncumbent,
    addOfficial,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');

  // Rapid Outreach Modal state
  const [selectedOfficial, setSelectedOfficial] = useState<Official | null>(null);
  const [channel, setChannel] = useState<OutreachChannel>('WHATSAPP');
  const [linkedComplaintId, setLinkedComplaintId] = useState<string>('');
  const [messageText, setMessageText] = useState<string>('');
  const [callOutcome, setCallOutcome] = useState<string>('ANSWERED_ACTION_PROMISED');
  const [commitmentNote, setCommitmentNote] = useState<string>('');
  const [followupHours, setFollowupHours] = useState<number>(24);
  const [dispatchSuccess, setDispatchSuccess] = useState<string>('');

  // Transfer / Update Incumbent modal
  const [editingOfficial, setEditingOfficial] = useState<Official | null>(null);
  const [editNameEn, setEditNameEn] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editActing, setEditActing] = useState(false);

  // Add Official modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newOfficial, setNewOfficial] = useState({
    dept_code: 'DRDA',
    designation_en: '',
    designation_ta: '',
    full_name_en: '',
    full_name_ta: '',
    jurisdiction_level: 'BLOCK',
    jurisdiction_name: 'Pennagaram Block',
    tier: 1,
    mobile_primary: '+91',
    landline: '',
    email: '',
    office_address: 'Pennagaram',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return officials.filter((o) => {
      if (deptFilter !== 'ALL' && o.dept_code !== deptFilter) return false;
      if (tierFilter !== 'ALL' && String(o.tier) !== tierFilter) return false;
      if (!q) return true;
      return (
        o.full_name_en.toLowerCase().includes(q) ||
        o.full_name_ta.toLowerCase().includes(q) ||
        o.designation_en.toLowerCase().includes(q) ||
        o.designation_ta.toLowerCase().includes(q) ||
        o.jurisdiction_name.toLowerCase().includes(q) ||
        o.dept_code.toLowerCase().includes(q) ||
        o.mobile_primary.includes(q)
      );
    });
  }, [officials, search, deptFilter, tierFilter]);

  const openOutreachModal = (off: Official, ch: OutreachChannel) => {
    setSelectedOfficial(off);
    setChannel(ch);
    setDispatchSuccess('');
    setLinkedComplaintId('');
    setCommitmentNote('');
    setMessageText(
      lang === 'ta'
        ? `வணக்கம் ${off.designation_ta || off.designation_en} அவர்களே, பென்னாகரம் தொகுதி மக்கள் புகார் தொடர்பாக உடனடி நடவடிக்கை எடுத்து தகவல் தெரிவிக்கவும். — பென்னாகரம் MLA அலுவலகம்`
        : `Dear ${off.designation_en}, requesting urgent action and status update on a Pennagaram constituency citizen grievance. — Pennagaram MLA Office`
    );
  };

  const handleLinkComplaint = (cmpId: string) => {
    setLinkedComplaintId(cmpId);
    const cmp = complaints.find((c) => c.id === cmpId);
    if (cmp && selectedOfficial) {
      setMessageText(
        lang === 'ta'
          ? `வணக்கம் ${selectedOfficial.designation_ta || selectedOfficial.designation_en} அவர்களே,\nபுகார் எண்: ${cmp.reference_no} (${cmp.priority})\nஇடம்: ${cmp.habitation}\nவிவரம்: ${cmp.description_ta}\nஉடனடி நடவடிக்கை எடுத்து தகவல் தெரிவிக்கவும். — பென்னாகரம் MLA அலுவலகம்`
          : `Dear ${selectedOfficial.designation_en},\nRef: ${cmp.reference_no} (${cmp.priority})\nLocation: ${cmp.habitation}\nIssue: ${cmp.description_en}\nKindly take urgent action and update MLA Office. — Pennagaram MLA Office`
      );
    }
  };

  const handleSendOutreach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOfficial) return;
    const cmp = complaints.find((c) => c.id === linkedComplaintId);
    dispatchOutreach({
      complaint_id: cmp?.id,
      complaint_ref: cmp?.reference_no,
      officer_id: selectedOfficial.id,
      channel,
      message_snapshot: messageText,
      call_outcome: channel === 'CALL' ? callOutcome : undefined,
      commitment_note: commitmentNote || undefined,
      followup_hours: followupHours,
    });

    // Open native channel deep-link for instant real-world action
    const cleanPhone = selectedOfficial.whatsapp_number.replace(/[^0-9]/g, '');
    if (channel === 'WHATSAPP') {
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`, '_blank', 'noopener,noreferrer');
    } else if (channel === 'SMS') {
      window.location.href = `sms:${selectedOfficial.mobile_primary}?body=${encodeURIComponent(messageText)}`;
    } else if (channel === 'EMAIL') {
      window.location.href = `mailto:${selectedOfficial.email}?subject=${encodeURIComponent(
        `MLA Office Referral ${cmp?.reference_no ?? ''}`
      )}&body=${encodeURIComponent(messageText)}`;
    }

    setDispatchSuccess(`${channel} logged & dispatched to ${selectedOfficial.full_name_en}`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 text-xs font-semibold text-teal-300 border border-teal-500/30">
              {DEPARTMENTS.length} Departments · {officials.length} Verified Officials
            </span>
            <h1 className="mt-2 text-2xl font-bold">
              {lang === 'ta'
                ? 'அனைத்து அரசுத் துறை அதிகாரிகள் தொடர்பு பட்டியல்'
                : 'All-Department Government Officials Contact Directory'}
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              {lang === 'ta'
                ? 'எந்தத் துறை அதிகாரியையும் 1 கிளிக்கில் அழைக்கவும், WhatsApp/SMS செய்தி அனுப்பி உடனடி தீர்வு காணவும்.'
                : 'Locate any responsible officer across Dharmapuri/Pennagaram departments and pass a message via Call, WhatsApp, SMS, or Official Referral in 1 click.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-500 transition cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            {lang === 'ta' ? 'புதிய அதிகாரி சேர்' : 'Add Official'}
          </button>
        </div>
      </section>

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 shadow-xs">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'ta'
                ? 'அதிகாரி பெயர், பதவி, துறை, வட்டாரம் தேடுக...'
                : 'Search by name, designation, department, block, phone...'
            }
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All {DEPARTMENTS.length} Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name_en}
            </option>
          ))}
        </select>
        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Hierarchy Tiers</option>
          <option value="1">Tier 1 · Field Officer</option>
          <option value="2">Tier 2 · Block / Taluk Head</option>
          <option value="3">Tier 3 · Divisional Officer</option>
          <option value="4">Tier 4 · District / Collectorate</option>
        </select>
      </div>

      {/* Directory Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((off) => {
          const dept = DEPARTMENTS.find((d) => d.code === off.dept_code);
          return (
            <div
              key={off.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-300 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                    <Building2 className="h-3 w-3" />
                    {dept?.code ?? off.dept_code}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {off.is_acting && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        In-Charge
                      </span>
                    )}
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {TIER_LABELS[off.tier] ?? `Tier ${off.tier}`}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {lang === 'ta' ? off.designation_ta || off.designation_en : off.designation_en}
                </h3>
                <p className="text-xs font-semibold text-teal-800 mt-0.5">
                  {lang === 'ta' ? off.full_name_ta || off.full_name_en : off.full_name_en}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {off.jurisdiction_name} · {off.office_address}
                </p>

                <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mobile/CUG</span>
                    <a href={`tel:${off.mobile_primary}`} className="font-semibold text-slate-900 hover:underline">
                      {off.mobile_primary}
                    </a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Landline</span>
                    <span>{off.landline || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email</span>
                    <span className="truncate max-w-[170px]">{off.email}</span>
                  </div>
                </div>
              </div>

              {/* 1-Click Rapid Outreach Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                <div className="grid grid-cols-4 gap-1.5">
                  <a
                    href={`tel:${off.mobile_primary}`}
                    onClick={() => openOutreachModal(off, 'CALL')}
                    className="inline-flex flex-col items-center justify-center rounded-lg bg-emerald-50 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Phone className="h-3.5 w-3.5 mb-0.5" />
                    Call
                  </a>
                  <button
                    type="button"
                    onClick={() => openOutreachModal(off, 'WHATSAPP')}
                    className="inline-flex flex-col items-center justify-center rounded-lg bg-green-600 py-1.5 text-[11px] font-bold text-white hover:bg-green-700 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5 mb-0.5" />
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => openOutreachModal(off, 'SMS')}
                    className="inline-flex flex-col items-center justify-center rounded-lg bg-sky-50 py-1.5 text-[11px] font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5 mb-0.5" />
                    SMS
                  </button>
                  <button
                    type="button"
                    onClick={() => openOutreachModal(off, 'EMAIL')}
                    className="inline-flex flex-col items-center justify-center rounded-lg bg-slate-100 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 mb-0.5" />
                    Email
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Verified: {off.verified_at}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOfficial(off);
                      setEditNameEn(off.full_name_en);
                      setEditMobile(off.mobile_primary);
                      setEditActing(off.is_acting);
                    }}
                    className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Transfer / Update
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Outreach Communication Ledger */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">
          {lang === 'ta'
            ? `அதிகாரிகளுக்கான தொடர்பு பதிவுகள் (${outreachLogs.length})`
            : `Official Outreach & Message Ledger (${outreachLogs.length})`}
        </h2>
        <div className="mt-3 divide-y divide-slate-100">
          {outreachLogs.slice(0, 8).map((log) => (
            <div key={log.id} className="py-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-teal-100 px-2 py-0.5 font-bold text-teal-900">{log.channel}</span>
                  <strong className="text-slate-900">{log.officer_name}</strong>
                  <span className="text-slate-500">({log.designation})</span>
                  {log.complaint_ref && (
                    <span className="font-mono text-teal-700 font-semibold">{log.complaint_ref}</span>
                  )}
                </div>
                <p className="mt-1 text-slate-600">{log.message_snapshot}</p>
                {log.commitment_note && (
                  <p className="mt-0.5 text-emerald-700 font-medium">Outcome: {log.commitment_note}</p>
                )}
              </div>
              <div className="text-right text-[11px] text-slate-400 shrink-0">
                <div>{log.delivery_status}</div>
                <div>{new Date(log.created_at).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RAPID OUTREACH DISPATCH MODAL */}
      {selectedOfficial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSendOutreach}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-teal-700">Rapid Outreach · {channel}</span>
                <h3 className="text-lg font-bold text-slate-900">{selectedOfficial.full_name_en}</h3>
                <p className="text-xs text-slate-500">
                  {selectedOfficial.designation_en} · {selectedOfficial.mobile_primary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfficial(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {dispatchSuccess && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                {dispatchSuccess}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as OutreachChannel)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  <option value="WHATSAPP">WhatsApp Message</option>
                  <option value="CALL">Phone Call Log</option>
                  <option value="SMS">DLT SMS Alert</option>
                  <option value="EMAIL">Official Email / Referral</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Link Complaint (Auto-fills msg)</label>
                <select
                  value={linkedComplaintId}
                  onChange={(e) => handleLinkComplaint(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">— General Outreach —</option>
                  {complaints.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.reference_no} ({c.priority})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === 'ta' ? 'அனுப்ப வேண்டிய செய்தி' : 'Message to Pass to Official'}
              </label>
              <textarea
                rows={4}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed"
              />
            </div>

            {channel === 'CALL' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Call Outcome</label>
                  <select
                    value={callOutcome}
                    onChange={(e) => setCallOutcome(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="ANSWERED_ACTION_PROMISED">Answered — Action Promised</option>
                    <option value="ANSWERED_NEEDS_FUNDS">Answered — Needs Funds</option>
                    <option value="NO_ANSWER">No Answer — Retry</option>
                    <option value="WRONG_JURISDICTION">Wrong Jurisdiction</option>
                    <option value="TRANSFERRED">Officer Transferred</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Follow-up Reminder (hrs)</label>
                  <input
                    type="number"
                    value={followupHours}
                    onChange={(e) => setFollowupHours(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <input
                  placeholder="Officer commitment note (e.g. Inspecting tomorrow 10 AM)"
                  value={commitmentNote}
                  onChange={(e) => setCommitmentNote(e.target.value)}
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedOfficial(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {channel === 'CALL' ? 'Save Call Log' : `Dispatch ${channel} & Log`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TRANSFER / UPDATE INCUMBENT MODAL */}
      {editingOfficial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-teal-700" />
              Update Officer / Transfer Incumbent
            </h3>
            <p className="text-xs text-slate-500">
              Post: <strong>{editingOfficial.designation_en}</strong> (historical complaint logs remain preserved)
            </p>
            <input
              value={editNameEn}
              onChange={(e) => setEditNameEn(e.target.value)}
              placeholder="New Officer Full Name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={editMobile}
              onChange={(e) => setEditMobile(e.target.value)}
              placeholder="Official Mobile / WhatsApp"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={editActing} onChange={(e) => setEditActing(e.target.checked)} />
              Additional Charge / Acting Officer
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOfficial(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateOfficialIncumbent(editingOfficial.id, {
                    full_name_en: editNameEn,
                    mobile_primary: editMobile,
                    whatsapp_number: editMobile,
                    is_acting: editActing,
                  });
                  setEditingOfficial(null);
                }}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Save Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW OFFICIAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addOfficial({
                ...newOfficial,
                mobile_cug: newOfficial.mobile_primary,
                whatsapp_number: newOfficial.mobile_primary,
                escalation_parent_post_id: 'post-dc-dpi',
                is_acting: false,
              });
              setShowAddModal(false);
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3"
          >
            <h3 className="text-base font-bold text-slate-900">Add Government Official to Directory</h3>
            <select
              value={newOfficial.dept_code}
              onChange={(e) => setNewOfficial({ ...newOfficial, dept_code: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.code}>{d.name_en}</option>
              ))}
            </select>
            <input
              required
              placeholder="Designation (e.g. Panchayat Secretary - Koothapadi)"
              value={newOfficial.designation_en}
              onChange={(e) => setNewOfficial({ ...newOfficial, designation_en: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Officer Full Name"
              value={newOfficial.full_name_en}
              onChange={(e) => setNewOfficial({ ...newOfficial, full_name_en: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Jurisdiction (e.g. Koothapadi GP)"
              value={newOfficial.jurisdiction_name}
              onChange={(e) => setNewOfficial({ ...newOfficial, jurisdiction_name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Mobile / WhatsApp (+91...)"
              value={newOfficial.mobile_primary}
              onChange={(e) => setNewOfficial({ ...newOfficial, mobile_primary: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="rounded-xl border px-4 py-2 text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white cursor-pointer">
                Add to Directory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
