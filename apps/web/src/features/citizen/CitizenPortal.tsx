import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FileText,
  Landmark,
  MapPin,
  Mic,
  Phone,
  Search,
  Send,
  Shield,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES, DEPARTMENTS, GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import type { Complaint, RequestType } from '../../types/domain';

type CitizenTab = 'submit' | 'track' | 'emergency' | 'schemes' | 'appointment';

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
  const { lang, complaints, schemes, submitComplaint, updateComplaintStatus, requestAppointment, appointments } =
    useAppStore();
  const [tab, setTab] = useState<CitizenTab>('submit');

  // Form state
  const [bodyFilter, setBodyFilter] = useState<'VILLAGE_PANCHAYAT' | 'TOWN_PANCHAYAT'>('VILLAGE_PANCHAYAT');
  const [localBodyId, setLocalBodyId] = useState<string>('lb-gp-koothapadi');
  const [habitation, setHabitation] = useState<string>('Koothapadi Main');
  const [requestType, setRequestType] = useState<RequestType>('COMPLAINT');
  const [categoryCode, setCategoryCode] = useState<string>('DRINKING_WATER');
  const [description, setDescription] = useState<string>('');
  const [citizenName, setCitizenName] = useState<string>('');
  const [citizenMobile, setCitizenMobile] = useState<string>('');
  const [affectedPeople, setAffectedPeople] = useState<string>('');
  const [isConfidential, setIsConfidential] = useState<boolean>(false);
  const [includeGps, setIncludeGps] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceTranscriptConfirmed, setVoiceTranscriptConfirmed] = useState<boolean>(false);
  const [createdTicket, setCreatedTicket] = useState<Complaint | null>(null);

  // Track state
  const [trackRef, setTrackRef] = useState<string>('PN-058-2026-000124');
  const [trackCode, setTrackCode] = useState<string>('KTP482');
  const [tracked, setTracked] = useState<Complaint | null>(complaints[0] ?? null);
  const [trackError, setTrackError] = useState<string>('');

  // Appointment state
  const [aptName, setAptName] = useState('');
  const [aptMobile, setAptMobile] = useState('');
  const [aptPurpose, setAptPurpose] = useState('');
  const [aptDate, setAptDate] = useState('2026-12-12');
  const [aptSaved, setAptSaved] = useState(false);

  const filteredBodies = GEO_MASTER.local_bodies.filter((b) => b.body_type === bodyFilter);
  const selectedBody = GEO_MASTER.local_bodies.find((b) => b.id === localBodyId) ?? filteredBodies[0];

  const handleVoiceSimulate = () => {
    setIsRecording(true);
    setTimeout(() => {
      const sample = TAMIL_VOICE_SAMPLES[Math.floor(Math.random() * TAMIL_VOICE_SAMPLES.length)];
      setDescription(lang === 'ta' ? sample.ta : sample.en);
      setCategoryCode(sample.cat);
      setIsRecording(false);
      setVoiceTranscriptConfirmed(true);
    }, 900);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    const dup = complaints.find(
      (c) => c.local_body_id === selectedBody.id && c.category_code === categoryCode && c.status !== 'CLOSED'
    );
    const created = submitComplaint({
      local_body_id: selectedBody.id,
      habitation: habitation || selectedBody.habitations[0] || selectedBody.name_en,
      request_type: requestType,
      category_code: categoryCode,
      description_ta: description,
      description_en: description,
      citizen_name: citizenName || undefined,
      citizen_mobile: citizenMobile || undefined,
      affected_people_est: affectedPeople ? Number(affectedPeople) : undefined,
      is_confidential: isConfidential,
      gps: includeGps ? { lat: selectedBody.lat, lng: selectedBody.lng } : undefined,
      duplicateOfRef: dup?.reference_no,
    });
    setCreatedTicket(created);
    setDescription('');
    setVoiceTranscriptConfirmed(false);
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
      setTrackError(lang === 'ta' ? 'புகார் எண் அல்லது குறியீடு தவறானது' : 'Invalid reference number or tracking code');
    } else {
      setTrackError('');
      setTracked(found);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
              {lang === 'ta' ? 'பென்னாகரம் சட்டமன்றத் தொகுதி (058)' : 'Pennagaram Assembly Constituency (058)'}
            </p>
            <h1 className="mt-1 text-2xl font-bold md:text-3xl">
              {lang === 'ta' ? 'உங்கள் குறைகளை தெரிவியுங்கள்' : 'Report a Problem in Your Village'}
            </h1>
            <p className="mt-1 text-sm text-teal-100">
              {lang === 'ta'
                ? 'உள்நுழைவு தேவையில்லை · 1 நிமிடத்திற்குள் புகார் பதிவு · நேரடி நிலை கண்காணிப்பு'
                : 'No login required · Submit in under 60 seconds · Transparent status tracking'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['submit', 'புகார் அளிக்க', 'Submit Complaint', FileText],
                ['track', 'புகார் நிலை', 'Track Status', Search],
                ['schemes', 'அரசு திட்டங்கள்', 'Govt Schemes', Landmark],
                ['emergency', 'அவசர உதவி', 'Emergency', Phone],
                ['appointment', 'MLA சந்திப்பு', 'Meet MLA', Calendar],
              ] as const
            ).map(([id, ta, en, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  tab === id
                    ? 'bg-white text-teal-900 shadow-sm'
                    : 'bg-teal-900/40 text-white hover:bg-teal-900/60 border border-white/15'
                }`}
              >
                <Icon className="h-4 w-4" />
                {lang === 'ta' ? ta : en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 1: SUBMIT COMPLAINT */}
      {tab === 'submit' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {lang === 'ta' ? 'புகார் பதிவு (60 வினாடிகள்)' : 'Register Complaint (< 60 Seconds)'}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <Shield className="h-3.5 w-3.5" />
                {lang === 'ta' ? 'தனியுரிமை பாதுகாக்கப்பட்டது' : 'DPDP Privacy Protected'}
              </span>
            </div>

            {createdTicket && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5" />
                  {lang === 'ta' ? 'புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!' : 'Complaint Registered Successfully!'}
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200">
                    <span className="text-xs text-slate-500">Reference ID</span>
                    <p className="font-mono text-base font-bold text-teal-800">{createdTicket.reference_no}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200">
                    <span className="text-xs text-slate-500">Private Tracking Code</span>
                    <p className="font-mono text-base font-bold text-teal-800">{createdTicket.tracking_code}</p>
                  </div>
                </div>
                {createdTicket.duplicate_of_ref && (
                  <p className="mt-2 text-xs text-amber-800">
                    AI Duplicate Agent linked similar active issue: <strong>{createdTicket.duplicate_of_ref}</strong>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setTrackRef(createdTicket.reference_no);
                    setTrackCode(createdTicket.tracking_code);
                    setTracked(createdTicket);
                    setTab('track');
                  }}
                  className="mt-3 text-xs font-semibold text-teal-800 underline cursor-pointer"
                >
                  {lang === 'ta' ? 'இப்போது நிலையை பார்க்கவும் →' : 'Track this complaint now →'}
                </button>
              </div>
            )}

            {/* Local Body Type Toggle */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ta' ? 'உள்ளாட்சி வகை' : 'Local Body Type'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBodyFilter('VILLAGE_PANCHAYAT');
                      setLocalBodyId('lb-gp-koothapadi');
                      setHabitation('Koothapadi Main');
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      bodyFilter === 'VILLAGE_PANCHAYAT'
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {lang === 'ta' ? 'கிராம ஊராட்சி (33)' : 'Village Panchayat (33)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBodyFilter('TOWN_PANCHAYAT');
                      setLocalBodyId('lb-tp-pennagaram');
                      setHabitation('Ward 1 - Bus Stand');
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      bodyFilter === 'TOWN_PANCHAYAT'
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {lang === 'ta' ? 'பேரூராட்சி (2)' : 'Town Panchayat (2)'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ta' ? 'கோரிக்கை வகை' : 'Request Type'}
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as RequestType)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="COMPLAINT">{lang === 'ta' ? 'புகார் (Complaint)' : 'Maintenance Complaint'}</option>
                  <option value="EMERGENCY">{lang === 'ta' ? 'அவசர நிலை (P0 Emergency)' : 'Emergency Safety Risk (P0)'}</option>
                  <option value="SERVICE_REQUEST">{lang === 'ta' ? 'அரசு சேவை கோரிக்கை' : 'Service Request'}</option>
                  <option value="DEVELOPMENT_DEMAND">{lang === 'ta' ? 'வளர்ச்சித் திட்டக் கோரிக்கை' : 'Development Demand'}</option>
                  <option value="WELFARE_ASSISTANCE">{lang === 'ta' ? 'நலத்திட்ட உதவி' : 'Welfare Assistance'}</option>
                  <option value="COLLECTIVE_PETITION">{lang === 'ta' ? 'கிராம கூட்டு மனு' : 'Collective Petition'}</option>
                </select>
              </div>
            </div>

            {/* Cascading Location */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ta' ? 'ஊராட்சி / பேரூராட்சி *' : 'Local Body (Panchayat / TP) *'}
                </label>
                <select
                  value={selectedBody.id}
                  onChange={(e) => {
                    const next = GEO_MASTER.local_bodies.find((b) => b.id === e.target.value);
                    setLocalBodyId(e.target.value);
                    if (next) setHabitation(next.habitations[0] ?? next.name_en);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {filteredBodies.map((lb) => (
                    <option key={lb.id} value={lb.id}>
                      {lang === 'ta' ? `${lb.name_ta} (${lb.name_en})` : `${lb.name_en} (${lb.name_ta})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ta' ? 'கிராமம் / தெரு / வார்டு *' : 'Village / Habitation / Ward *'}
                </label>
                <select
                  value={habitation}
                  onChange={(e) => setHabitation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {selectedBody.habitations.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lang === 'ta' ? 'புகார் வகை (27 துறைகள்) *' : 'Category (27 Departments) *'}
              </label>
              <select
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {lang === 'ta' ? `${c.name_ta} — ${c.name_en}` : `${c.name_en} — ${c.name_ta}`} ({c.default_priority})
                  </option>
                ))}
              </select>
            </div>

            {/* Description + Tamil Voice AI */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {lang === 'ta' ? 'புகார் விவரம் *' : 'Complaint Description *'}
                </label>
                <button
                  type="button"
                  onClick={handleVoiceSimulate}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  {isRecording
                    ? lang === 'ta'
                      ? 'தமிழ் குரல் பதிவு...'
                      : 'Listening Tamil Voice...'
                    : lang === 'ta'
                    ? 'தமிழ் குரல் பதிவு (AI)'
                    : 'Tamil Voice Input (AI)'}
                </button>
              </div>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  lang === 'ta'
                    ? 'உங்கள் கிராமத்தின் பிரச்சனையை தமிழ் அல்லது ஆங்கிலத்தில் எழுதுங்கள்...'
                    : 'Describe the issue in Tamil or English...'
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              {voiceTranscriptConfirmed && (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-teal-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  {lang === 'ta'
                    ? 'AI குரல் உரை மாற்றம் முடிந்தது — சமர்ப்பிக்கும் முன் சரிபார்க்கவும்.'
                    : 'AI Tamil transcript ready — please confirm before submitting.'}
                </p>
              )}
            </div>

            {/* Optional Details */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ta' ? 'பெயர் (விருப்பம்)' : 'Name (Optional)'}
                </label>
                <input
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ta' ? 'கைபேசி எண் (விருப்பம்)' : 'Mobile (Optional)'}
                </label>
                <input
                  value={citizenMobile}
                  onChange={(e) => setCitizenMobile(e.target.value)}
                  placeholder="+91 9XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ta' ? 'பாதிக்கப்பட்ட மக்கள்' : 'People Affected (Est.)'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={affectedPeople}
                  onChange={(e) => setAffectedPeople(e.target.value)}
                  placeholder="100"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeGps}
                  onChange={(e) => setIncludeGps(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                <MapPin className="h-3.5 w-3.5 text-teal-700" />
                {lang === 'ta' ? 'இடத்தின் GPS இணைக்கவும்' : 'Attach Village GPS Coordinates'}
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isConfidential}
                  onChange={(e) => setIsConfidential(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                <Shield className="h-3.5 w-3.5 text-amber-700" />
                {lang === 'ta' ? 'ரகசிய புகார் (பெயர் மறைக்கப்படும்)' : 'Confidential Complaint'}
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {lang === 'ta' ? 'புகாரை சமர்ப்பிக்கவும்' : 'Submit Complaint'}
            </button>
          </form>

          {/* Right Info Sidebar */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
                <AlertTriangle className="h-4 w-4" />
                {lang === 'ta' ? 'அவசர உதவி எண்கள்' : 'Emergency Helplines'}
              </div>
              <p className="mt-1 text-xs text-amber-800">
                {lang === 'ta'
                  ? 'உயிருக்கு ஆபத்தான அவசர நிலைகளில் உடனே கீழ்க்கண்ட எண்களை அழைக்கவும்:'
                  : 'For life-threatening emergencies, call official helplines directly:'}
              </p>
              <ul className="mt-3 space-y-2 text-xs font-semibold text-amber-950">
                <li className="flex justify-between"><span>Police / Emergency</span><a href="tel:112" className="underline">112 / 100</a></li>
                <li className="flex justify-between"><span>Ambulance</span><a href="tel:108" className="underline">108</a></li>
                <li className="flex justify-between"><span>District Disaster (DEOC)</span><a href="tel:1077" className="underline">1077</a></li>
                <li className="flex justify-between"><span>TANGEDCO Power Fault</span><a href="tel:9498794987" className="underline">94987-94987</a></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                {lang === 'ta' ? 'தானியங்கி துறை இணைப்பு' : 'Automatic Jurisdiction Mapping'}
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {lang === 'ta'
                  ? 'நீங்கள் கிராமத்தைத் தேர்வு செய்தால் போதும். தாலுகா, வட்டாரம், LGD குறியீடு மற்றும் பொறுப்பு அதிகாரியை அமைப்பு தானாக அடையாளம் காணும்.'
                  : 'Just select your village or ward. The platform automatically maps LGD code, Block, Taluk, and the exact responsible Government Official.'}
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                <div><strong>Selected:</strong> {selectedBody.name_en} ({selectedBody.name_ta})</div>
                <div><strong>LGD Code:</strong> {selectedBody.lgd_code}</div>
                <div><strong>Population:</strong> {selectedBody.population.toLocaleString()} ({selectedBody.households.toLocaleString()} HH)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRACK COMPLAINT */}
      {tab === 'track' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">
            {lang === 'ta' ? 'உள்நுழைவு இன்றி புகார் நிலை காண்க' : 'Zero-Login Complaint Tracking'}
          </h2>
          <form onSubmit={handleTrack} className="grid gap-3 sm:grid-cols-3">
            <input
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              placeholder="PN-058-2026-000124"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <input
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Tracking Code (e.g. KTP482)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800 cursor-pointer"
            >
              {lang === 'ta' ? 'நிலையை பார்க்கவும்' : 'Track Complaint'}
            </button>
          </form>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="text-slate-500">Sample tickets:</span>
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
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-slate-700 hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
              >
                {c.reference_no} ({c.tracking_code})
              </button>
            ))}
          </div>

          {trackError && <p className="text-sm font-medium text-rose-600">{trackError}</p>}

          {tracked && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-bold text-teal-800">{tracked.reference_no}</span>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {lang === 'ta' ? tracked.description_ta : tracked.description_en}
                  </p>
                </div>
                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-900">
                  {tracked.status} · {tracked.priority}
                </span>
              </div>

              <div className="space-y-2 border-l-2 border-teal-600 pl-4">
                {tracked.history.map((h, i) => (
                  <div key={i} className="text-xs">
                    <span className="font-bold text-slate-800">{h.status}</span>{' '}
                    <span className="text-slate-500">· {h.by} · {new Date(h.at).toLocaleString()}</span>
                    <p className="text-slate-600">{h.note}</p>
                  </div>
                ))}
              </div>

              {tracked.status === 'CLOSED' && (
                <button
                  type="button"
                  onClick={() => {
                    updateComplaintStatus(tracked.id, 'REOPENED', 'Citizen Feedback', 'Issue recurred — citizen requested reopen');
                    setTracked({ ...tracked, status: 'REOPENED' });
                  }}
                  className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                >
                  {lang === 'ta' ? 'பிரச்சனை தீரவில்லை — மீண்டும் திறக்கவும்' : 'Not Resolved? Reopen Complaint'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GOVT SCHEMES */}
      {tab === 'schemes' && (
        <div className="grid gap-4 md:grid-cols-2">
          {schemes.map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                  {s.government} · {s.beneficiary_category}
                </span>
                <span className="text-[11px] text-slate-400">Verified: {s.last_verified}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{lang === 'ta' ? s.name_ta : s.name_en}</h3>
              <p className="text-xs text-slate-600"><strong>Benefits:</strong> {s.benefits}</p>
              <p className="text-xs text-slate-600"><strong>Eligibility:</strong> {s.eligibility}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {s.documents.map((d) => (
                  <span key={d} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{d}</span>
                ))}
              </div>
              <a
                href={s.apply_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block pt-2 text-xs font-bold text-teal-700 hover:underline"
              >
                {lang === 'ta' ? 'அதிகாரப்பூர்வ இணையதளம் →' : 'Official Application Portal →'}
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PUBLIC EMERGENCY CONTACTS */}
      {tab === 'emergency' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((d) => (
            <div key={d.code} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">{lang === 'ta' ? d.name_ta : d.name_en}</p>
                <p className="text-xs text-slate-500">{lang === 'ta' ? d.name_en : d.name_ta}</p>
              </div>
              <a
                href={`tel:${d.helpline.replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 border border-teal-200 hover:bg-teal-100"
              >
                <Phone className="h-3.5 w-3.5" />
                {d.helpline}
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: MLA APPOINTMENT */}
      {tab === 'appointment' && (
        <div className="grid gap-6 md:grid-cols-2">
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
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {lang === 'ta' ? 'MLA அலுவலக சந்திப்பு முன்பதிவு' : 'Request MLA Office Appointment'}
            </h2>
            {aptSaved && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                Appointment request submitted! MLA Office will confirm your slot via SMS.
              </div>
            )}
            <input
              required
              placeholder={lang === 'ta' ? 'உங்கள் பெயர்' : 'Your Name'}
              value={aptName}
              onChange={(e) => setAptName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder={lang === 'ta' ? 'கைபேசி எண்' : 'Mobile Number'}
              value={aptMobile}
              onChange={(e) => setAptMobile(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={aptDate}
              onChange={(e) => setAptDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder={lang === 'ta' ? 'சந்திப்பு நோக்கம் / மனு விவரம்' : 'Purpose of meeting / petition summary'}
              value={aptPurpose}
              onChange={(e) => setAptPurpose(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 cursor-pointer"
            >
              {lang === 'ta' ? 'சந்திப்பு கோரிக்கை அனுப்பு' : 'Request Appointment'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === 'ta' ? 'பென்னாகரம் MLA அலுவலக முகவரி' : 'Pennagaram MLA Office Information'}
            </h3>
            <p className="text-xs text-slate-600">
              MLA Constituency Office, Main Road, Pennagaram, Dharmapuri District - 636810<br />
              Office Hours: Mon – Sat, 9:30 AM – 5:30 PM
            </p>
            {appointments.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-xs font-bold text-slate-700">Your Requested Slots ({appointments.length})</p>
                {appointments.map((a) => (
                  <div key={a.id} className="rounded-lg bg-slate-50 p-2.5 text-xs">
                    <strong>{a.citizen_name}</strong> · {a.preferred_date} · <span className="text-teal-700">{a.status}</span>
                    <p className="text-slate-600">{a.purpose}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
