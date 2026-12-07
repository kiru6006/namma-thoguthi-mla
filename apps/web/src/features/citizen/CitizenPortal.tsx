import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Landmark,
  MapPin,
  Mic,
  Paperclip,
  Phone,
  Search,
  Send,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';
import { CATEGORIES, DEPARTMENTS, GEO_MASTER } from '../../data/seed';
import { runAiTriage } from '../../lib/aiTriage';
import { LOCATION_ALIASES, useAppStore } from '../../store/useAppStore';
import { useAtlasStore } from '../../store/useAtlasStore';
import { DISTRICT_ACS, useDistrictStore, type AcCode } from '../../store/useDistrictStore';
import type { AttachmentMeta, Complaint, RequestType } from '../../types/domain';

type CitizenTab = 'submit' | 'track' | 'schemes' | 'emergency' | 'appointment';

const TAMIL_VOICE_SAMPLES = [
  {
    ta: 'எங்கள் கிராமத்தில் பத்து நாட்களாக குடிநீர் வரவில்லை. சுமார் 100 குடும்பங்கள் பாதிக்கப்பட்டுள்ளன.',
    en: 'No drinking water in our village for 10 days. Around 100 households affected.',
    cat: 'DRINKING_WATER',
  },
  {
    ta: 'பள்ளி சாலையில் மின்கம்பி தாழ்வாக தொங்குகிறது, உடனே சரி செய்ய வேண்டும்.',
    en: 'Electrical wire hanging dangerously low on school road, needs immediate repair.',
    cat: 'ELECTRICITY',
  },
  {
    ta: 'எங்கள் ஊராட்சி இணைப்புச் சாலை மழையால் முற்றிலும் சேதமடைந்துள்ளது.',
    en: 'Our panchayat link road is completely damaged due to rains.',
    cat: 'ROADS',
  },
];

export function CitizenPortal() {
  const {
    lang,
    complaints,
    schemes,
    submitComplaint,
    updateComplaintStatus,
    submitCitizenFeedback,
    requestAppointment,
    appointments,
  } = useAppStore();

  const [tab, setTab] = useState<CitizenTab>('submit');
  const [step, setStep] = useState<1 | 2>(1);
  const { prefillFacility } = useAtlasStore();
  const { activeAc, panchayatStaging, urbanBodies, enqueueLocationReview, getAcLabel } = useDistrictStore();
  const [claimedAc, setClaimedAc] = useState<AcCode>(activeAc === 'ALL' ? '058' : activeAc);
  const [selectedBlock, setSelectedBlock] = useState<string>('Pennagaram');
  const [selectedSeedId, setSelectedSeedId] = useState<string>('DPI-GP-236');
  const [selectedUrbanId, setSelectedUrbanId] = useState<string>('ulb-tp-pennagaram');
  const [queuedForLocationReview, setQueuedForLocationReview] = useState<boolean>(false);

  // Form state
  const [bodyFilter, setBodyFilter] = useState<'VILLAGE_PANCHAYAT' | 'TOWN_PANCHAYAT'>('VILLAGE_PANCHAYAT');
  const [locSearch, setLocSearch] = useState('');
  const [localBodyId, setLocalBodyId] = useState<string>('lb-gp-koothapadi');
  const [habitation, setHabitation] = useState<string>('Koothapadi Main');
  const [unknownLocation, setUnknownLocation] = useState(false);
  const [unknownLocationText, setUnknownLocationText] = useState('');
  const [landmark, setLandmark] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [requestType, setRequestType] = useState<RequestType>('COMPLAINT');
  const [categoryCode, setCategoryCode] = useState<string>('DRINKING_WATER');
  const [secondaryCategory, setSecondaryCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [citizenName, setCitizenName] = useState<string>('');
  const [citizenMobile, setCitizenMobile] = useState<string>('');
  const [affectedPeople, setAffectedPeople] = useState<string>('');
  const [isConfidential, setIsConfidential] = useState<boolean>(false);
  const [includeGps, setIncludeGps] = useState<boolean>(false);
  const [isAssisted, setIsAssisted] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<AttachmentMeta[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceTranscriptConfirmed, setVoiceTranscriptConfirmed] = useState<boolean>(false);
  const [createdTicket, setCreatedTicket] = useState<Complaint | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  // Track & Feedback state
  const [trackRef, setTrackRef] = useState<string>('PN-058-2026-000124');
  const [trackCode, setTrackCode] = useState<string>('KTP482');
  const [tracked, setTracked] = useState<Complaint | null>(complaints[0] ?? null);
  const [trackError, setTrackError] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const [feedbackSaved, setFeedbackSaved] = useState<boolean>(false);

  // Appointment state
  const [aptName, setAptName] = useState('');
  const [aptMobile, setAptMobile] = useState('');
  const [aptPurpose, setAptPurpose] = useState('');
  const [aptDate, setAptDate] = useState('2026-12-12');
  const [aptSaved, setAptSaved] = useState(false);

  const filteredBodies = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    return GEO_MASTER.local_bodies.filter((b) => {
      if (b.body_type !== bodyFilter) return false;
      if (!q) return true;
      const aliases = LOCATION_ALIASES[b.id] ?? [];
      return (
        b.name_en.toLowerCase().includes(q) ||
        b.name_ta.toLowerCase().includes(q) ||
        aliases.some((a) => a.toLowerCase().includes(q)) ||
        b.habitations.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [bodyFilter, locSearch]);

  const selectedBody =
    GEO_MASTER.local_bodies.find((b) => b.id === localBodyId) ?? filteredBodies[0] ?? GEO_MASTER.local_bodies[0];

  useEffect(() => {
    if (prefillFacility) {
      const lb = GEO_MASTER.local_bodies.find((b) => b.id === prefillFacility.local_body_id);
      if (lb) {
        setBodyFilter(lb.body_type === 'TOWN_PANCHAYAT' ? 'TOWN_PANCHAYAT' : 'VILLAGE_PANCHAYAT');
        setLocalBodyId(lb.id);
        setHabitation(lb.habitations[0] ?? lb.name_en);
      }
      setCategoryCode(prefillFacility.complaint_category_code || 'OTHER');
      setLandmark(prefillFacility.name_en);
      setTab('submit');
      setStep(1);
    }
  }, [prefillFacility]);

  const liveTriage = useMemo(() => {
    if (description.trim().length < 8) return null;
    return runAiTriage(description, selectedBody.id, complaints);
  }, [description, selectedBody.id, complaints]);

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      const sample = TAMIL_VOICE_SAMPLES[Math.floor(Math.random() * TAMIL_VOICE_SAMPLES.length)];
      setDescription(lang === 'ta' ? sample.ta : sample.en);
      setCategoryCode(sample.cat);
      setIsRecording(false);
      setVoiceTranscriptConfirmed(true);
    }, 800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const valid: AttachmentMeta[] = files
      .filter((f) => f.size <= 5 * 1024 * 1024)
      .slice(0, 3)
      .map((f) => ({ name: f.name, type: f.type || 'application/octet-stream', size_kb: Math.round(f.size / 1024) }));
    setAttachments(valid);
  };

  const districtBlocks = useMemo(
    () => Array.from(new Set(panchayatStaging.map((r) => r.block))).sort(),
    [panchayatStaging]
  );

  const matchingStagingRows = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    return panchayatStaging.filter((r) => {
      if (!q && r.block !== selectedBlock) return false;
      if (!q) return true;
      return (
        r.panchayat_name.toLowerCase().includes(q) ||
        r.block.toLowerCase().includes(q) ||
        (r.user_supplied_name && r.user_supplied_name.toLowerCase().includes(q))
      );
    });
  }, [panchayatStaging, selectedBlock, locSearch]);

  const activeStagingRow =
    panchayatStaging.find((r) => r.seed_id === selectedSeedId) ?? matchingStagingRows[0] ?? panchayatStaging[0];
  const activeUrbanBody = urbanBodies.find((u) => u.id === selectedUrbanId) ?? urbanBodies[0];

  const handleFinalSubmit = () => {
    const isRural = bodyFilter === 'VILLAGE_PANCHAYAT';
    const isVerifiedMapping = isRural
      ? Boolean(activeStagingRow?.verified_ac_code)
      : Boolean(activeUrbanBody?.verified_ac_code);

    const created = submitComplaint({
      constituency_id: `ac-${claimedAc}`,
      local_body_id: selectedBody.id,
      habitation: unknownLocation
        ? unknownLocationText.trim() || 'Unknown locality'
        : isRural
        ? `${activeStagingRow.panchayat_name} (${activeStagingRow.block} Block)`
        : `${activeUrbanBody.name_en} — ${habitation}`,
      unknown_location_text: unknownLocation ? unknownLocationText.trim() || 'Unknown locality' : undefined,
      landmark: landmark || undefined,
      incident_date: incidentDate || undefined,
      request_type: requestType,
      category_code: categoryCode,
      secondary_category_code: secondaryCategory || undefined,
      description_ta: description,
      description_en: description,
      citizen_name: citizenName || undefined,
      citizen_mobile: citizenMobile || undefined,
      affected_people_est: affectedPeople ? Number(affectedPeople) : liveTriage?.extracted_affected,
      is_confidential: isConfidential,
      intake_source: isAssisted ? 'ASSISTED_PAPER_PETITION' : 'GUEST_WEB',
      attachments: attachments.length ? attachments : undefined,
      gps: includeGps ? { lat: selectedBody.lat, lng: selectedBody.lng } : undefined,
      duplicateOfRef: liveTriage?.duplicate_ref,
      aiConfidence: liveTriage?.confidence,
    });

    // GEO-05 & GEO-06: Route unmapped or candidate-only panchayats to District Location Review Queue
    if (!isVerifiedMapping || unknownLocation) {
      enqueueLocationReview({
        complaint_ref: created.reference_no,
        claimed_ac_code: claimedAc,
        seed_id: isRural ? activeStagingRow.seed_id : undefined,
        block: isRural ? activeStagingRow.block : undefined,
        panchayat_name: unknownLocation
          ? unknownLocationText || 'Unknown locality'
          : isRural
          ? activeStagingRow.panchayat_name
          : activeUrbanBody.name_en,
        reason: unknownLocation
          ? 'UNKNOWN_LOCALITY_FREE_TEXT'
          : isRural && activeStagingRow.duplicate_flag
          ? 'DUPLICATE_PULIKAL_REVIEW'
          : 'UNVERIFIED_ELECTORAL_CROSSWALK',
      });
      setQueuedForLocationReview(true);
    } else {
      setQueuedForLocationReview(false);
    }

    setCreatedTicket(created);
    setDescription('');
    setAttachments([]);
    setVoiceTranscriptConfirmed(false);
    setStep(1);
  };

  const downloadReceipt = (ticket: Complaint) => {
    const content = [
      'NAMMA THOGUTHI MLA (நம்ம தொகுதி MLA) — CITIZEN GRIEVANCE RECEIPT',
      `Constituency: 058 Pennagaram, Dharmapuri`,
      `Reference ID: ${ticket.reference_no}`,
      `Private Tracking Token: ${ticket.tracking_code} (KEEP PRIVATE)`,
      `Category: ${ticket.category_code} | Priority: ${ticket.priority}`,
      `Location: ${ticket.habitation}`,
      `Submitted: ${new Date(ticket.created_at).toLocaleString()}`,
      `Note: Save this private token to track status without login.`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ticket.reference_no}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const found = complaints.find(
      (c) =>
        c.reference_no.toUpperCase() === trackRef.trim().toUpperCase() &&
        c.tracking_code.toUpperCase() === trackCode.trim().toUpperCase()
    );
    if (!found) {
      setTracked(null);
      setTrackError(lang === 'ta' ? 'புகார் எண் அல்லது குறியீடு தவறானது' : 'Invalid reference number or private token');
    } else {
      setTrackError('');
      setTracked(found);
      setFeedbackSaved(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Maroon + Gold Civic Hero (BRD Sec 13 Visual Language) */}
      <section className="rounded-2xl bg-gradient-to-br from-rose-950 via-rose-900 to-rose-800 p-4 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {getAcLabel(activeAc, lang)} · {lang === 'ta' ? 'தருமபுரி மாவட்டம்' : 'Dharmapuri District'}
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl md:text-3xl font-bold leading-snug">
              {lang === 'ta' ? 'உங்கள் குறைகளை தெரிவியுங்கள்' : 'Report a Problem in Your Village'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-rose-100">
              {lang === 'ta'
                ? 'உள்நுழைவு தேவையில்லை · 60 வினாடி பதிவு · தனிப்பட்ட கண்காணிப்பு குறியீடு'
                : 'No login required · Submit in <60s · Private tracking token'}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {(
              [
                ['submit', 'புகார் அளிக்க', 'Submit', FileText],
                ['track', 'புகார் நிலை', 'Track', Search],
                ['schemes', 'திட்டங்கள்', 'Schemes', Landmark],
                ['emergency', 'அவசர உதவி', 'Emergency', Phone],
                ['appointment', 'MLA சந்திப்பு', 'Meet MLA', Calendar],
              ] as const
            ).map(([id, ta, en, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  tab === id
                    ? 'bg-amber-400 text-rose-950 shadow-xs'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{lang === 'ta' ? ta : en}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 1: 2-STEP SUBMIT COMPLAINT (BRD Sec 13.1) */}
      {tab === 'submit' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {lang === 'ta' ? 'புகார் பதிவு' : 'Report a Complaint'}
                </h2>
                <p className="text-xs text-slate-500">
                  {step === 1 ? 'Step 1 of 2 · Details & Location' : 'Step 2 of 2 · Review & Privacy Notice'}
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAssisted}
                  onChange={(e) => setIsAssisted(e.target.checked)}
                />
                {lang === 'ta' ? 'அலுவலக உதவி பதிவு' : 'Assisted Paper Intake'}
              </label>
            </div>

            {/* Ticket Issued Receipt (CIT-09) */}
            {createdTicket && (
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-3">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  {lang === 'ta' ? 'புகார் பதிவு செய்யப்பட்டது!' : 'Complaint Registered!'}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200">
                    <span className="text-[11px] text-slate-500">Display Ticket ID</span>
                    <p className="font-mono text-sm font-bold text-rose-900">{createdTicket.reference_no}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-500">Private Tracking Token</span>
                      <p className="font-mono text-sm font-bold text-rose-900">{createdTicket.tracking_code}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(createdTicket.tracking_code);
                        setCopiedToken(true);
                      }}
                      className="rounded-lg bg-slate-100 p-2 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      title="Copy private token"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {copiedToken && <p className="text-xs font-semibold text-emerald-700">Private token copied!</p>}
                {queuedForLocationReview && (
                  <p className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-950">
                    GEO-05 Notice: Official electoral crosswalk is pending verification — ticket queued in District Location Review Queue (never auto-guessed).
                  </p>
                )}
                <p className="text-xs text-slate-700">
                  No phone entered? Save your private token — lost tokens cannot be recovered for anonymous cases.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadReceipt(createdTicket)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Save Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackRef(createdTicket.reference_no);
                      setTrackCode(createdTicket.tracking_code);
                      setTracked(createdTicket);
                      setTab('track');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Track Status →
                  </button>
                </div>
              </div>
            )}

            {step === 1 ? (
              <div className="space-y-4">
                {/* BRD v3.0 Sec 26: District Fixed (Dharmapuri) -> 5 ACs -> Rural (10 Blocks / 251 GPs) or Urban (2 Mun + 9 TPs) */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'ta' ? 'மாவட்டம் (நிலையானது)' : 'District (Fixed)'}
                    </label>
                    <input
                      readOnly
                      value={lang === 'ta' ? 'தருமபுரி மாவட்டம்' : 'Dharmapuri District'}
                      className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'ta' ? 'சட்டமன்றத் தொகுதி (5 தொகுதிகள்)' : 'Assembly Constituency (5 ACs)'}
                    </label>
                    <select
                      value={claimedAc}
                      onChange={(e) => setClaimedAc(e.target.value as AcCode)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                    >
                      {DISTRICT_ACS.map((a) => (
                        <option key={a.ac_code} value={a.ac_code}>
                          {a.ac_code} · {lang === 'ta' ? a.name_ta : a.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Rural / Urban + Searchable Alias Filter */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBodyFilter('VILLAGE_PANCHAYAT')}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold cursor-pointer ${
                        bodyFilter === 'VILLAGE_PANCHAYAT'
                          ? 'border-rose-900 bg-rose-50 text-rose-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {lang === 'ta' ? 'ஊராட்சி (251)' : 'Rural GP (251)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBodyFilter('TOWN_PANCHAYAT')}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold cursor-pointer ${
                        bodyFilter === 'TOWN_PANCHAYAT'
                          ? 'border-rose-900 bg-rose-50 text-rose-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {lang === 'ta' ? 'நகராட்சி/பேரூராட்சி (11)' : 'Urban ULB (11)'}
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      value={locSearch}
                      onChange={(e) => setLocSearch(e.target.value)}
                      placeholder={lang === 'ta' ? '251 ஊராட்சிகள் / மாற்றுப் பெயர் தேடுக...' : 'Search all 251 GPs or alias (e.g. Pulikal, Panjapalli)...'}
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                {/* Cascading Location or Unknown Fallback (GEO-04 / AC-03 / GEO-07) */}
                {!unknownLocation ? (
                  bodyFilter === 'VILLAGE_PANCHAYAT' ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {lang === 'ta' ? 'வட்டாரம் (10 Blocks) *' : 'Development Block (10) *'}
                        </label>
                        <select
                          value={selectedBlock}
                          onChange={(e) => {
                            const blk = e.target.value;
                            setSelectedBlock(blk);
                            const firstInBlk = panchayatStaging.find((r) => r.block === blk);
                            if (firstInBlk) setSelectedSeedId(firstInBlk.seed_id);
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          {districtBlocks.map((b) => (
                            <option key={b} value={b}>
                              {b} ({panchayatStaging.filter((r) => r.block === b).length} GPs)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {lang === 'ta' ? 'கிராம ஊராட்சி *' : 'Village Panchayat *'}
                        </label>
                        <select
                          value={activeStagingRow?.seed_id ?? ''}
                          onChange={(e) => setSelectedSeedId(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          {matchingStagingRows.map((r) => (
                            <option key={r.seed_id} value={r.seed_id}>
                              {r.panchayat_name}
                              {r.user_supplied_name && r.user_supplied_name !== r.panchayat_name
                                ? ` (${r.user_supplied_name})`
                                : ''}
                              {r.duplicate_flag ? ' [Duplicate Review]' : ''}
                              {r.verified_ac_code ? ` [Verified ${r.verified_ac_code}]` : ' [Unverified AC]'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Municipality / Town Panchayat (11 ULBs) *
                        </label>
                        <select
                          value={activeUrbanBody.id}
                          onChange={(e) => {
                            const next = urbanBodies.find((u) => u.id === e.target.value);
                            setSelectedUrbanId(e.target.value);
                            if (next) setHabitation(next.wards[0] ?? 'Ward 1');
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          {urbanBodies.map((u) => (
                            <option key={u.id} value={u.id}>
                              {lang === 'ta' ? `${u.name_ta} (${u.type})` : `${u.name_en} (${u.type})`}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Urban Ward *</label>
                        <select
                          value={habitation}
                          onChange={(e) => setHabitation(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          {activeUrbanBody.wards.map((w) => (
                            <option key={w} value={w}>
                              {w}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-amber-900 mb-1">
                      Enter Locality / Street (Routes to Manual Triage — No Invented Jurisdiction) *
                    </label>
                    <input
                      value={unknownLocationText}
                      onChange={(e) => setUnknownLocationText(e.target.value)}
                      placeholder="e.g. Near Hogenakkal Forest Border Colony..."
                      className="w-full rounded-xl border border-amber-400 bg-amber-50/40 px-3 py-2.5 text-sm"
                    />
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unknownLocation}
                    onChange={(e) => setUnknownLocation(e.target.checked)}
                  />
                  {lang === 'ta' ? 'இடம் பட்டியலில் இல்லையா? உரையாக உள்ளிடவும்' : 'Location not found? Enter free text'}
                </label>

                {/* Primary + Optional Secondary Category + Request Type (CIT-04) */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Request Type</label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value as RequestType)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold"
                    >
                      <option value="COMPLAINT">Maintenance Complaint</option>
                      <option value="EMERGENCY">Emergency Safety (P0)</option>
                      <option value="SERVICE_REQUEST">Service Request</option>
                      <option value="DEVELOPMENT_DEMAND">Development Demand</option>
                      <option value="WELFARE_ASSISTANCE">Welfare Assistance</option>
                      <option value="COLLECTIVE_PETITION">Collective Petition</option>
                      <option value="POLICY_REPRESENTATION">Policy Representation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Category *</label>
                    <select
                      value={categoryCode}
                      onChange={(e) => setCategoryCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {lang === 'ta' ? c.name_ta : c.name_en} ({c.default_priority})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary (Optional)</label>
                    <select
                      value={secondaryCategory}
                      onChange={(e) => setSecondaryCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs"
                    >
                      <option value="">— None —</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {lang === 'ta' ? c.name_ta : c.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description + Voice */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      {lang === 'ta' ? 'புகார் விவரம் *' : 'Complaint Description *'}
                    </label>
                    <button
                      type="button"
                      onClick={handleVoiceSimulate}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        isRecording
                          ? 'bg-rose-700 text-white animate-pulse'
                          : 'bg-amber-100 text-rose-950 border border-amber-300 hover:bg-amber-200'
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      {isRecording ? 'Recording Tamil...' : lang === 'ta' ? 'தமிழ் குரல் பதிவு' : 'Record Tamil Voice'}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      lang === 'ta'
                        ? 'பிரச்சனையை தமிழ் அல்லது ஆங்கிலத்தில் எழுதவும்...'
                        : 'Describe the issue in Tamil or English...'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                  {voiceTranscriptConfirmed && (
                    <p className="mt-1 text-xs font-medium text-emerald-700 flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" /> Transcript ready — edit if needed before continuing.
                    </p>
                  )}
                  {liveTriage && (
                    <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-700 flex flex-wrap gap-2">
                      <span><strong>AI Suggests:</strong> {liveTriage.category_code} ({liveTriage.priority}) → {liveTriage.dept_code}</span>
                      {liveTriage.pii_detected && <span className="text-amber-700 font-bold">· PII Auto-Redacted for Public View</span>}
                      {liveTriage.duplicate_ref && <span className="text-rose-700 font-bold">· Similar Active: {liveTriage.duplicate_ref}</span>}
                    </div>
                  )}
                </div>

                {/* Attachments + Landmark + Incident Date (CIT-06, CIT-08) */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Landmark (Optional)</label>
                    <input
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near Mariamman Temple"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Incident Date</label>
                    <input
                      type="date"
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Photo / PDF (Max 5MB)</label>
                    <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-400 cursor-pointer">
                      <Paperclip className="h-3.5 w-3.5" />
                      {attachments.length ? `${attachments.length} file(s)` : 'Attach Photo/PDF'}
                      <input type="file" multiple accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Optional Citizen Details */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    placeholder={lang === 'ta' ? 'பெயர் (விருப்பம்)' : 'Name (Optional)'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    value={citizenMobile}
                    onChange={(e) => setCitizenMobile(e.target.value)}
                    placeholder={lang === 'ta' ? 'கைபேசி எண் (விருப்பம்)' : 'Mobile (Optional)'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    value={affectedPeople}
                    onChange={(e) => setAffectedPeople(e.target.value)}
                    placeholder={lang === 'ta' ? 'பாதிக்கப்பட்ட மக்கள்' : 'Affected People (Est.)'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={includeGps} onChange={(e) => setIncludeGps(e.target.checked)} />
                    <MapPin className="h-3.5 w-3.5 text-rose-800" />
                    {lang === 'ta' ? 'GPS இணைக்கவும் (விருப்பம்)' : 'Include incident GPS (optional)'}
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={isConfidential} onChange={(e) => setIsConfidential(e.target.checked)} />
                    <Shield className="h-3.5 w-3.5 text-amber-700" />
                    {lang === 'ta' ? 'ரகசிய புகார்' : 'Keep complaint confidential'}
                  </label>
                </div>

                <button
                  type="button"
                  disabled={!description.trim()}
                  onClick={() => setStep(2)}
                  className="w-full rounded-xl bg-rose-900 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-800 disabled:opacity-40 transition cursor-pointer"
                >
                  {lang === 'ta' ? 'சரிபார்த்து சமர்ப்பிக்கவும் (படி 2/2) →' : 'Review & Submit (Step 2 of 2) →'}
                </button>
              </div>
            ) : (
              /* STEP 2: REVIEW & PRIVACY NOTICE */
              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                  <p><strong>Location:</strong> {unknownLocation ? `Manual Triage: ${unknownLocationText}` : `${selectedBody.name_en} (${selectedBody.name_ta}) — ${habitation}`}</p>
                  {landmark && <p><strong>Landmark:</strong> {landmark}</p>}
                  <p><strong>Category:</strong> {categoryCode}{secondaryCategory ? ` + ${secondaryCategory}` : ''} ({requestType})</p>
                  <p><strong>Description:</strong> {description}</p>
                  <p><strong>Confidential:</strong> {isConfidential ? 'Yes (Restricted Queue)' : 'No'}</p>
                  <p><strong>Intake Mode:</strong> {isAssisted ? 'Assisted Paper Petition (Citizen Consent Recorded)' : 'Direct Citizen / Guest'}</p>
                </div>

                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex gap-2">
                  <Shield className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>DPDP Privacy Notice:</strong> No Aadhaar, caste, religion, or political preference is collected. Private contact details are never shown on public pages.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-slate-300 py-3 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    ← Back to Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-3 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <Send className="h-4 w-4" /> Confirm & Submit
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Emergency & Jurisdiction Card */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-center gap-2 font-bold text-rose-950 text-sm">
                <AlertTriangle className="h-4 w-4 text-rose-700" />
                {lang === 'ta' ? 'அவசர உதவி எண்கள் (24x7)' : 'Emergency Helplines (24x7)'}
              </div>
              <p className="mt-1 text-xs text-rose-900">
                Do not approach hazards. Call official emergency services directly:
              </p>
              <ul className="mt-3 space-y-2 text-xs font-bold text-rose-950">
                <li className="flex justify-between"><span>Emergency / Police</span><a href="tel:112" className="underline">112 / 100</a></li>
                <li className="flex justify-between"><span>Ambulance</span><a href="tel:108" className="underline">108</a></li>
                <li className="flex justify-between"><span>District Disaster</span><a href="tel:1077" className="underline">1077</a></li>
                <li className="flex justify-between"><span>TANGEDCO Fault</span><a href="tel:9498794987" className="underline">94987-94987</a></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-1.5">
              <h3 className="font-bold text-slate-900">Selected Locality Master</h3>
              <p><strong>{selectedBody.name_en}</strong> ({selectedBody.name_ta})</p>
              <p className="text-slate-500">Seed LGD Ref: {selectedBody.lgd_code} · Pop: {selectedBody.population.toLocaleString()}</p>
              {LOCATION_ALIASES[selectedBody.id] && (
                <p className="text-slate-500">Aliases: {LOCATION_ALIASES[selectedBody.id].join(', ')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRACK + FEEDBACK (CIT-10, CIT-12) */}
      {tab === 'track' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {lang === 'ta' ? 'புகார் நிலை & கருத்து' : 'Private Tracking & Citizen Feedback'}
          </h2>
          <form onSubmit={handleTrack} className="grid gap-2.5 sm:grid-cols-3">
            <input
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              placeholder="PN-058-2026-000124"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono"
            />
            <input
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Private Token (KTP482)"
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono"
            />
            <button
              type="submit"
              className="rounded-xl bg-rose-900 px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              {lang === 'ta' ? 'நிலையை காண்க' : 'Track Status'}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {complaints.slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setTrackRef(c.reference_no);
                  setTrackCode(c.tracking_code);
                  setTracked(c);
                  setTrackError('');
                }}
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700 hover:bg-rose-50 cursor-pointer"
              >
                {c.reference_no} ({c.tracking_code})
              </button>
            ))}
          </div>

          {trackError && <p className="text-xs font-bold text-rose-700">{trackError}</p>}

          {tracked && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-rose-900">{tracked.reference_no}</span>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {lang === 'ta' ? tracked.description_ta : tracked.description_en}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-rose-950">
                  {tracked.status} · {tracked.priority}
                </span>
              </div>

              <div className="space-y-2 border-l-2 border-rose-800 pl-3 text-xs">
                {tracked.history.map((h, i) => (
                  <div key={i}>
                    <span className="font-bold text-slate-900">{h.status}</span>{' '}
                    <span className="text-slate-500">· {h.by}</span>
                    <p className="text-slate-600">{h.note}</p>
                  </div>
                ))}
              </div>

              {/* Citizen Feedback & Reopen (CIT-12) */}
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
                <p className="text-xs font-bold text-slate-800">Citizen Satisfaction & Feedback</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
                      />
                    </button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    placeholder="Share feedback on resolution quality..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      submitCitizenFeedback(tracked.id, rating, feedbackNote || 'Citizen feedback submitted');
                      setFeedbackSaved(true);
                    }}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Submit Feedback
                  </button>
                </div>
                {feedbackSaved && <p className="text-xs font-bold text-emerald-700">Thank you! Feedback recorded.</p>}

                {tracked.status === 'CLOSED' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateComplaintStatus(tracked.id, 'REOPENED', 'Citizen Dispute', 'Citizen reopened within 15-day policy window');
                      setTracked({ ...tracked, status: 'REOPENED' });
                    }}
                    className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-900 cursor-pointer"
                  >
                    Not Resolved? Reopen / Appeal
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCHEMES */}
      {tab === 'schemes' && (
        <div className="grid gap-3 md:grid-cols-2">
          {schemes.map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-bold text-rose-900">
                  {s.government} · {s.beneficiary_category}
                </span>
                <span className="text-slate-400">Verified {s.last_verified}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{lang === 'ta' ? s.name_ta : s.name_en}</h3>
              <p className="text-xs text-slate-600">{s.benefits}</p>
              <a href={s.apply_url} target="_blank" rel="noreferrer" className="inline-block text-xs font-bold text-rose-900 underline">
                Official Portal →
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: EMERGENCY */}
      {tab === 'emergency' && (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((d) => (
            <div key={d.code} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">{lang === 'ta' ? d.name_ta : d.name_en}</p>
                <p className="truncate text-[11px] text-slate-500">{lang === 'ta' ? d.name_en : d.name_ta}</p>
              </div>
              <a
                href={`tel:${d.helpline.replace(/[^0-9+]/g, '')}`}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-900 border border-rose-200"
              >
                <Phone className="h-3.5 w-3.5" /> {d.helpline}
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: APPOINTMENT */}
      {tab === 'appointment' && (
        <div className="grid gap-5 md:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!aptName || !aptMobile) return;
              requestAppointment({
                citizen_name: aptName,
                mobile: aptMobile,
                local_body_id: selectedBody.id,
                purpose: aptPurpose,
                preferred_date: aptDate,
              });
              setAptSaved(true);
              setAptName('');
              setAptMobile('');
              setAptPurpose('');
            }}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900">
              {lang === 'ta' ? 'MLA அலுவலக சந்திப்பு முன்பதிவு' : 'Request MLA Office Appointment'}
            </h2>
            {aptSaved && <p className="rounded-lg bg-emerald-50 p-2.5 text-xs font-bold text-emerald-800">Appointment requested!</p>}
            <input required placeholder="Your Name" value={aptName} onChange={(e) => setAptName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            <input required placeholder="Mobile Number" value={aptMobile} onChange={(e) => setAptMobile(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            <input type="date" value={aptDate} onChange={(e) => setAptDate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            <textarea required rows={3} placeholder="Purpose / Petition summary" value={aptPurpose} onChange={(e) => setAptPurpose(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            <button type="submit" className="w-full rounded-xl bg-rose-900 py-2.5 text-sm font-bold text-white cursor-pointer">
              Submit Appointment Request
            </button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs text-slate-600">
            <h3 className="text-sm font-bold text-slate-900">Pennagaram MLA Office</h3>
            <p>Main Road, Pennagaram, Dharmapuri - 636810 · Mon–Sat 9:30 AM – 5:30 PM</p>
            {appointments.map((a) => (
              <div key={a.id} className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <strong>{a.citizen_name}</strong> · {a.preferred_date} · <span className="text-emerald-700 font-bold">{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
