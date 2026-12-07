import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  CATEGORIES,
  INITIAL_ASSETS,
  INITIAL_COMPLAINTS,
  INITIAL_OFFICIALS,
  INITIAL_OUTREACH_LOGS,
  INITIAL_PROJECTS,
  INITIAL_SCHEMES,
} from '../data/seed';
import type {
  AppointmentRequest,
  AttachmentMeta,
  AuditEvent,
  CommitmentItem,
  Complaint,
  ComplaintStatus,
  GovtScheme,
  Lang,
  Official,
  OutreachChannel,
  OutreachLog,
  PortalMode,
  Priority,
  Project,
  PublicAsset,
  RequestType,
} from '../types/domain';

const STORAGE_KEY = 'namma_thoguthi_state_v3';

export const LOCATION_ALIASES: Record<string, string[]> = {
  'lb-gp-anjehalli': ['Anchahalli'],
  'lb-gp-biliyanoor': ['Billiyanoor'],
  'lb-gp-kalappampadi': ['Kalappambadi'],
  'lb-gp-manjanaickanahalli': ['Manjinaikanahalli'],
  'lb-gp-madehalli': ['Madhehalli'],
  'lb-gp-pallipatty': ['Pallipatti'],
  'lb-gp-panaikulam': ['Panikulam'],
  'lb-gp-senganoor': ['Senganur'],
  'lb-gp-thithiyopanahalli': ['Thithiyoppanahalli'],
  'lb-gp-bathrahalli': ['Badrahalli'],
  'lb-gp-dhonnakuttahalli': ['Donnakuttahalli'],
  'lb-gp-gendayanahalli': ['Gendenahalli'],
  'lb-gp-ramagondahalli': ['Ramakondahalli'],
  'lb-gp-sunjalnatham': ['Sunchalnatham'],
};

const INITIAL_COMMITMENTS: CommitmentItem[] = [
  {
    id: 'cmt-1',
    type: 'MLA_COMMITMENT',
    local_body_id: 'lb-gp-koothapadi',
    title: 'Replace 2.2 km Hogenakkal feeder drinking water pipeline before summer',
    date: '2026-11-15',
    status: 'IN_PROGRESS',
    reference_no: 'CMT-058-2026-014',
  },
  {
    id: 'cmt-2',
    type: 'GRAM_SABHA',
    local_body_id: 'lb-gp-perumbalai',
    title: 'Gram Sabha Resolution #12: Strengthen Perumbalai–Palar school bus road & culvert',
    date: '2026-10-02',
    status: 'IN_PROGRESS',
    reference_no: 'GS-PRB-2026-12',
  },
  {
    id: 'cmt-3',
    type: 'ASSEMBLY_QUESTION',
    local_body_id: 'lb-tp-pennagaram',
    title: 'TN Assembly Starred Question: Upgrade Pennagaram GH trauma & anti-venom unit',
    date: '2026-09-18',
    status: 'FULFILLED',
    reference_no: 'TNLA-Q-2026-419',
  },
];

const INITIAL_AUDITS: AuditEvent[] = [
  {
    id: 'aud-1',
    actor: 'MLA Office Admin',
    action: 'COMPLAINT_REFERRED',
    entity_type: 'COMPLAINT',
    entity_ref: 'PN-058-2026-000124',
    note: 'External referral issued to AE TWAD Pennagaram (MLA-PNG-REF-2026-0088)',
    at: '2026-12-05T09:10:00Z',
  },
  {
    id: 'aud-2',
    actor: 'A. Velmurugan (AE TANGEDCO)',
    action: 'STATUS_TRANSITION',
    entity_type: 'COMPLAINT',
    entity_ref: 'PN-058-2026-000123',
    note: 'Transitioned REFERRED -> IN_PROGRESS for P0 live wire safety risk',
    at: '2026-12-07T07:05:00Z',
  },
];

interface SubmitComplaintInput {
  constituency_id?: string;
  local_body_id: string;
  habitation: string;
  unknown_location_text?: string;
  landmark?: string;
  incident_date?: string;
  request_type: RequestType;
  category_code: string;
  secondary_category_code?: string;
  description_ta: string;
  description_en: string;
  citizen_name?: string;
  citizen_mobile?: string;
  affected_people_est?: number;
  is_confidential: boolean;
  intake_source?: 'GUEST_WEB' | 'ASSISTED_PAPER_PETITION';
  attachments?: AttachmentMeta[];
  gps?: { lat: number; lng: number };
  priorityOverride?: Priority;
  aiConfidence?: number;
  duplicateOfRef?: string;
}

interface DispatchOutreachInput {
  complaint_id?: string;
  complaint_ref?: string;
  officer_id: string;
  channel: OutreachChannel;
  message_snapshot: string;
  call_outcome?: string;
  commitment_note?: string;
  followup_hours?: number;
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  portal: PortalMode;
  setPortal: (p: PortalMode) => void;
  cmdKOpen: boolean;
  setCmdKOpen: (open: boolean) => void;
  complaints: Complaint[];
  officials: Official[];
  outreachLogs: OutreachLog[];
  projects: Project[];
  schemes: GovtScheme[];
  assets: PublicAsset[];
  appointments: AppointmentRequest[];
  commitments: CommitmentItem[];
  auditLogs: AuditEvent[];
  isOffline: boolean;
  offlineQueueCount: number;
  submitComplaint: (input: SubmitComplaintInput) => Complaint;
  updateComplaintStatus: (
    complaintId: string,
    nextStatus: ComplaintStatus,
    by: string,
    note: string,
    extra?: Partial<Complaint>
  ) => void;
  submitCitizenFeedback: (complaintId: string, rating: number, note: string) => void;
  dispatchOutreach: (input: DispatchOutreachInput) => OutreachLog;
  updateOfficialIncumbent: (
    officialId: string,
    updates: Partial<Pick<Official, 'full_name_en' | 'full_name_ta' | 'mobile_primary' | 'whatsapp_number' | 'is_acting'>>
  ) => void;
  addOfficial: (official: Omit<Official, 'id' | 'post_id' | 'verified_at'>) => Official;
  convertComplaintToProject: (complaint: Complaint, estimatedLakhs: number, fundSource: string) => Project;
  updateProjectPublishState: (projectId: string, nextState: 'DRAFT' | 'REVIEW' | 'PUBLISHED') => void;
  addCommitment: (item: Omit<CommitmentItem, 'id'>) => void;
  requestAppointment: (req: Omit<AppointmentRequest, 'id' | 'status' | 'created_at'>) => AppointmentRequest;
  resolveOfficialsForComplaint: (categoryCode: string) => Official[];
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

interface PersistedState {
  complaints: Complaint[];
  officials: Official[];
  outreachLogs: OutreachLog[];
  projects: Project[];
  appointments: AppointmentRequest[];
  commitments: CommitmentItem[];
  auditLogs: AuditEvent[];
}

function hydrateProjects(): Project[] {
  return INITIAL_PROJECTS.map((p, i) => ({
    ...p,
    constituency_id: p.constituency_id ?? 'ac-058',
    go_sanction_ref: p.go_sanction_ref ?? `GO(Ms).No.${104 + i * 7}/RDPR/2026`,
    committed_lakhs: p.committed_lakhs ?? Number(Math.min(p.released_lakhs, p.spent_lakhs + 1.2).toFixed(1)),
    publish_state: p.status === 'COMPLETED' ? 'PUBLISHED' : i === 0 ? 'PUBLISHED' : 'REVIEW',
  }));
}

function loadInitial(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        complaints: parsed.complaints?.length ? parsed.complaints : INITIAL_COMPLAINTS,
        officials: parsed.officials?.length ? parsed.officials : INITIAL_OFFICIALS,
        outreachLogs: parsed.outreachLogs?.length ? parsed.outreachLogs : INITIAL_OUTREACH_LOGS,
        projects: parsed.projects?.length ? parsed.projects : hydrateProjects(),
        appointments: parsed.appointments ?? [],
        commitments: parsed.commitments?.length ? parsed.commitments : INITIAL_COMMITMENTS,
        auditLogs: parsed.auditLogs?.length ? parsed.auditLogs : INITIAL_AUDITS,
      };
    }
  } catch {
    // ignore
  }
  return {
    complaints: INITIAL_COMPLAINTS,
    officials: INITIAL_OFFICIALS,
    outreachLogs: INITIAL_OUTREACH_LOGS,
    projects: hydrateProjects(),
    appointments: [],
    commitments: INITIAL_COMMITMENTS,
    auditLogs: INITIAL_AUDITS,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const initial = loadInitial();
  const [lang, setLang] = useState<Lang>('ta');
  const [portal, setPortal] = useState<PortalMode>('citizen');
  const [cmdKOpen, setCmdKOpen] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>(initial.complaints);
  const [officials, setOfficials] = useState<Official[]>(initial.officials);
  const [outreachLogs, setOutreachLogs] = useState<OutreachLog[]>(initial.outreachLogs);
  const [projects, setProjects] = useState<Project[]>(initial.projects);
  const [appointments, setAppointments] = useState<AppointmentRequest[]>(initial.appointments);
  const [commitments, setCommitments] = useState<CommitmentItem[]>(initial.commitments);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(initial.auditLogs);
  const [isOffline, setIsOffline] = useState<boolean>(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ complaints, officials, outreachLogs, projects, appointments, commitments, auditLogs })
      );
    } catch {
      // ignore
    }
  }, [complaints, officials, outreachLogs, projects, appointments, commitments, auditLogs]);

  useEffect(() => {
    const onOnline = () => {
      setIsOffline(false);
      setOfflineQueueCount(0);
    };
    const onOffline = () => setIsOffline(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdKOpen((prev) => !prev);
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const appendAudit = (actor: string, action: string, entity_type: string, entity_ref: string, note: string) => {
    setAuditLogs((prev) => [
      { id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, actor, action, entity_type, entity_ref, note, at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const resolveOfficialsForComplaint = (categoryCode: string): Official[] => {
    const cat = CATEGORIES.find((c) => c.code === categoryCode);
    const deptCode = cat?.dept_code ?? 'DRDA';
    const primary = officials.filter((o) => o.dept_code === deptCode).sort((a, b) => a.tier - b.tier);
    const escalations = officials
      .filter((o) => ['DRDA', 'REVENUE', 'COLLECTORATE'].includes(o.dept_code) && o.dept_code !== deptCode)
      .sort((a, b) => a.tier - b.tier)
      .slice(0, 3);
    return [...primary, ...escalations];
  };

  const submitComplaint = (input: SubmitComplaintInput): Complaint => {
    const cat = CATEGORIES.find((c) => c.code === input.category_code);
    const acId = input.constituency_id ?? 'ac-058';
    const acNum = acId.replace('ac-', '');
    const prefixMap: Record<string, string> = { '057': 'PL', '058': 'PN', '059': 'DP', '060': 'PP', '061': 'HR' };
    const seq = 125 + complaints.length;
    const refNo = `${prefixMap[acNum] ?? 'DP'}-${acNum}-2026-${String(seq).padStart(6, '0')}`;
    const trackingCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const priority: Priority =
      input.priorityOverride ?? (input.request_type === 'EMERGENCY' ? 'P0' : cat?.default_priority ?? 'P2');
    const deptCode = input.unknown_location_text ? 'DRDA' : cat?.dept_code ?? 'DRDA';
    const matchedOfficial =
      officials.find((o) => o.dept_code === deptCode && o.tier <= 2) ??
      officials.find((o) => o.dept_code === deptCode);
    const now = new Date().toISOString();

    const slaHoursMap: Record<Priority, number> = { P0: 2, P1: 4, P2: 24, P3: 48, P4: 168 };
    const isManualTriage = Boolean(input.unknown_location_text) || input.category_code === 'OTHER';

    const created: Complaint = {
      id: `cmp-${Date.now()}`,
      reference_no: refNo,
      tracking_code: trackingCode,
      constituency_id: acId,
      local_body_id: input.local_body_id,
      habitation: input.unknown_location_text ? `Unverified: ${input.unknown_location_text}` : input.habitation,
      unknown_location_text: input.unknown_location_text,
      landmark: input.landmark,
      incident_date: input.incident_date,
      request_type: input.request_type,
      category_code: input.category_code,
      secondary_category_code: input.secondary_category_code,
      priority,
      status: isManualTriage ? 'REGISTERED' : 'AI_CLASSIFIED',
      description_ta: input.description_ta || input.description_en,
      description_en: input.description_en || input.description_ta,
      citizen_name: input.citizen_name,
      citizen_mobile: input.citizen_mobile,
      affected_people_est: input.affected_people_est,
      is_confidential: input.is_confidential,
      intake_source: input.intake_source ?? 'GUEST_WEB',
      attachments: input.attachments,
      gps: input.gps,
      assigned_dept_code: deptCode,
      assigned_officer_id: matchedOfficial?.id,
      ai_confidence: input.aiConfidence ?? (isManualTriage ? 0.5 : 0.92),
      duplicate_of_ref: input.duplicateOfRef,
      sla_hours_remaining: slaHoursMap[priority],
      created_at: now,
      history: [
        {
          status: 'REGISTERED',
          by: input.intake_source === 'ASSISTED_PAPER_PETITION' ? 'Assisted Paper Petition' : 'Citizen Portal',
          note: input.unknown_location_text
            ? `Unknown locality entered ("${input.unknown_location_text}") — queued for manual triage`
            : 'Submitted online',
          at: now,
        },
        ...(!isManualTriage
          ? [
              {
                status: 'AI_CLASSIFIED' as ComplaintStatus,
                by: 'LangGraph Triage',
                note: `Auto-classified ${input.category_code} (${priority}) → ${deptCode}`,
                at: now,
              },
            ]
          : []),
      ],
    };

    if (isOffline) setOfflineQueueCount((c) => c + 1);
    setComplaints((prev) => [created, ...prev]);
    appendAudit(
      input.intake_source === 'ASSISTED_PAPER_PETITION' ? 'Assisted Operator' : 'Citizen/Guest',
      'COMPLAINT_SUBMITTED',
      'COMPLAINT',
      refNo,
      `Priority ${priority} · ${input.category_code}`
    );
    return created;
  };

  const updateComplaintStatus = (
    complaintId: string,
    nextStatus: ComplaintStatus,
    by: string,
    note: string,
    extra?: Partial<Complaint>
  ) => {
    const now = new Date().toISOString();
    const target = complaints.find((c) => c.id === complaintId);
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              ...extra,
              status: nextStatus,
              history: [...c.history, { status: nextStatus, by, note, at: now }],
            }
          : c
      )
    );
    if (target) {
      appendAudit(by, 'STATUS_TRANSITION', 'COMPLAINT', target.reference_no, `${target.status} -> ${nextStatus}: ${note}`);
    }
  };

  const submitCitizenFeedback = (complaintId: string, rating: number, note: string) => {
    const target = complaints.find((c) => c.id === complaintId);
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId ? { ...c, citizen_rating: rating, citizen_feedback_note: note } : c
      )
    );
    if (target) {
      appendAudit('Citizen', 'FEEDBACK_RECORDED', 'COMPLAINT', target.reference_no, `Rated ${rating}/5 — ${note}`);
    }
  };

  const dispatchOutreach = (input: DispatchOutreachInput): OutreachLog => {
    const officer = officials.find((o) => o.id === input.officer_id);
    const now = new Date();
    const followup = input.followup_hours
      ? new Date(now.getTime() + input.followup_hours * 3600 * 1000).toISOString()
      : undefined;

    const log: OutreachLog = {
      id: `out-${Date.now()}`,
      complaint_id: input.complaint_id,
      complaint_ref: input.complaint_ref,
      officer_id: input.officer_id,
      officer_name: officer?.full_name_en ?? 'Official',
      designation: officer?.designation_en ?? '',
      dept_code: officer?.dept_code ?? '',
      channel: input.channel,
      message_snapshot: input.message_snapshot,
      call_outcome: input.call_outcome,
      commitment_note: input.commitment_note,
      followup_due_at: followup,
      delivery_status: input.channel === 'CALL' ? 'LOGGED_CALL' : 'SENT',
      created_at: now.toISOString(),
    };
    setOutreachLogs((prev) => [log, ...prev]);

    if (input.complaint_id) {
      setComplaints((prev) =>
        prev.map((c) => {
          if (c.id !== input.complaint_id) return c;
          const shouldRefer = ['REGISTERED', 'AI_CLASSIFIED', 'OFFICE_VERIFIED'].includes(c.status);
          return {
            ...c,
            assigned_officer_id: input.officer_id,
            referral_ref_no: c.referral_ref_no ?? `MLA-PNG-REF-2026-${String(90 + outreachLogs.length).padStart(4, '0')}`,
            referral_channel_mode: 'EXTERNAL_UNCONFIRMED',
            status: shouldRefer ? 'REFERRED' : c.status,
            history: [
              ...c.history,
              {
                status: shouldRefer ? 'REFERRED' : c.status,
                by: 'MLA Office Rapid Outreach',
                note: `${input.channel} sent to ${officer?.designation_en ?? 'Officer'} (External / Unconfirmed until dept accepts)`,
                at: now.toISOString(),
              },
            ],
          };
        })
      );
    }

    appendAudit(
      'MLA Office',
      'OFFICIAL_OUTREACH',
      'OFFICIAL',
      input.complaint_ref ?? officer?.post_id ?? 'DIRECTORY',
      `${input.channel} dispatched to ${officer?.full_name_en ?? 'Official'}`
    );
    return log;
  };

  const updateOfficialIncumbent = (
    officialId: string,
    updates: Partial<Pick<Official, 'full_name_en' | 'full_name_ta' | 'mobile_primary' | 'whatsapp_number' | 'is_acting'>>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setOfficials((prev) => prev.map((o) => (o.id === officialId ? { ...o, ...updates, verified_at: today } : o)));
    appendAudit('MLA Office Admin', 'INCUMBENT_UPDATED', 'OFFICIAL', officialId, `Updated officer to ${updates.full_name_en ?? 'new contact'}`);
  };

  const addOfficial = (official: Omit<Official, 'id' | 'post_id' | 'verified_at'>): Official => {
    const id = `off-custom-${Date.now()}`;
    const created: Official = { ...official, id, post_id: `post-${id}`, verified_at: new Date().toISOString().slice(0, 10) };
    setOfficials((prev) => [created, ...prev]);
    appendAudit('MLA Office Admin', 'OFFICIAL_ADDED', 'OFFICIAL', id, `${official.designation_en} (${official.full_name_en})`);
    return created;
  };

  const convertComplaintToProject = (complaint: Complaint, estimatedLakhs: number, fundSource: string): Project => {
    const code = `PN-${complaint.assigned_dept_code.slice(0, 4)}-${String(projects.length + 15).padStart(3, '0')}`;
    const created: Project = {
      id: `prj-${Date.now()}`,
      project_code: code,
      local_body_id: complaint.local_body_id,
      dept_code: complaint.assigned_dept_code,
      initiation_type: 'MLA_INITIATED',
      title_en: `Work for ${complaint.reference_no}: ${complaint.description_en.slice(0, 60)}`,
      title_ta: complaint.description_ta.slice(0, 70),
      fund_source: fundSource,
      go_sanction_ref: 'PROPOSED / AWAITING SANCTION',
      linked_complaints: 1,
      beneficiary_households: Math.max(20, Math.round((complaint.affected_people_est ?? 100) / 4)),
      estimated_lakhs: estimatedLakhs,
      sanctioned_lakhs: 0,
      released_lakhs: 0,
      committed_lakhs: 0,
      spent_lakhs: 0,
      physical_pct: 0,
      status: 'PROPOSED',
      publish_state: 'DRAFT',
    };
    setProjects((prev) => [created, ...prev]);
    updateComplaintStatus(
      complaint.id,
      'IN_PROGRESS',
      'MLA Command Centre',
      `Linked to Development Project ${code} (${fundSource}) — case remains open until verified restoration`
    );
    return created;
  };

  const updateProjectPublishState = (projectId: string, nextState: 'DRAFT' | 'REVIEW' | 'PUBLISHED') => {
    const p = projects.find((x) => x.id === projectId);
    setProjects((prev) => prev.map((x) => (x.id === projectId ? { ...x, publish_state: nextState } : x)));
    if (p) appendAudit('Public Content Reviewer', 'PUBLICATION_STATE', 'PROJECT', p.project_code, `Set to ${nextState}`);
  };

  const addCommitment = (item: Omit<CommitmentItem, 'id'>) => {
    const created: CommitmentItem = { ...item, id: `cmt-${Date.now()}` };
    setCommitments((prev) => [created, ...prev]);
    appendAudit('MLA Office', 'COMMITMENT_RECORDED', item.type, item.reference_no ?? created.id, item.title);
  };

  const requestAppointment = (req: Omit<AppointmentRequest, 'id' | 'status' | 'created_at'>): AppointmentRequest => {
    const created: AppointmentRequest = { ...req, id: `apt-${Date.now()}`, status: 'REQUESTED', created_at: new Date().toISOString() };
    setAppointments((prev) => [created, ...prev]);
    return created;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setComplaints(INITIAL_COMPLAINTS);
    setOfficials(INITIAL_OFFICIALS);
    setOutreachLogs(INITIAL_OUTREACH_LOGS);
    setProjects(hydrateProjects());
    setAppointments([]);
    setCommitments(INITIAL_COMMITMENTS);
    setAuditLogs(INITIAL_AUDITS);
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        portal,
        setPortal,
        cmdKOpen,
        setCmdKOpen,
        complaints,
        officials,
        outreachLogs,
        projects,
        schemes: INITIAL_SCHEMES,
        assets: INITIAL_ASSETS,
        appointments,
        commitments,
        auditLogs,
        isOffline,
        offlineQueueCount,
        submitComplaint,
        updateComplaintStatus,
        submitCitizenFeedback,
        dispatchOutreach,
        updateOfficialIncumbent,
        addOfficial,
        convertComplaintToProject,
        updateProjectPublishState,
        addCommitment,
        requestAppointment,
        resolveOfficialsForComplaint,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
