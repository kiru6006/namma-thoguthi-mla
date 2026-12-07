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

const STORAGE_KEY = 'makkal_connect_state_v1';

interface SubmitComplaintInput {
  local_body_id: string;
  habitation: string;
  request_type: RequestType;
  category_code: string;
  description_ta: string;
  description_en: string;
  citizen_name?: string;
  citizen_mobile?: string;
  affected_people_est?: number;
  is_confidential: boolean;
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
  dispatchOutreach: (input: DispatchOutreachInput) => OutreachLog;
  updateOfficialIncumbent: (
    officialId: string,
    updates: Partial<Pick<Official, 'full_name_en' | 'full_name_ta' | 'mobile_primary' | 'whatsapp_number' | 'is_acting'>>
  ) => void;
  addOfficial: (official: Omit<Official, 'id' | 'post_id' | 'verified_at'>) => Official;
  convertComplaintToProject: (complaint: Complaint, estimatedLakhs: number, fundSource: string) => Project;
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
        projects: parsed.projects?.length ? parsed.projects : INITIAL_PROJECTS,
        appointments: parsed.appointments ?? [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    complaints: INITIAL_COMPLAINTS,
    officials: INITIAL_OFFICIALS,
    outreachLogs: INITIAL_OUTREACH_LOGS,
    projects: INITIAL_PROJECTS,
    appointments: [],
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
  const [isOffline, setIsOffline] = useState<boolean>(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ complaints, officials, outreachLogs, projects, appointments })
      );
    } catch {
      // ignore quota errors
    }
  }, [complaints, officials, outreachLogs, projects, appointments]);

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
    const seq = 125 + complaints.length;
    const refNo = `PN-058-2026-${String(seq).padStart(6, '0')}`;
    const trackingCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const priority: Priority =
      input.priorityOverride ?? (input.request_type === 'EMERGENCY' ? 'P0' : cat?.default_priority ?? 'P2');
    const deptCode = cat?.dept_code ?? 'DRDA';
    const matchedOfficial = officials.find((o) => o.dept_code === deptCode && o.tier <= 2) ?? officials.find((o) => o.dept_code === deptCode);
    const now = new Date().toISOString();

    const slaHoursMap: Record<Priority, number> = { P0: 2, P1: 4, P2: 24, P3: 48, P4: 168 };
    const created: Complaint = {
      id: `cmp-${Date.now()}`,
      reference_no: refNo,
      tracking_code: trackingCode,
      constituency_id: 'ac-058',
      local_body_id: input.local_body_id,
      habitation: input.habitation,
      request_type: input.request_type,
      category_code: input.category_code,
      priority,
      status: 'AI_CLASSIFIED',
      description_ta: input.description_ta || input.description_en,
      description_en: input.description_en || input.description_ta,
      citizen_name: input.citizen_name,
      citizen_mobile: input.citizen_mobile,
      affected_people_est: input.affected_people_est,
      is_confidential: input.is_confidential,
      gps: input.gps,
      assigned_dept_code: deptCode,
      assigned_officer_id: matchedOfficial?.id,
      ai_confidence: input.aiConfidence ?? 0.92,
      duplicate_of_ref: input.duplicateOfRef,
      sla_hours_remaining: slaHoursMap[priority],
      created_at: now,
      history: [
        { status: 'REGISTERED', by: 'Citizen Portal', note: 'Submitted online', at: now },
        {
          status: 'AI_CLASSIFIED',
          by: 'LangGraph Triage',
          note: `Auto-classified ${input.category_code} (${priority}) → ${deptCode}`,
          at: now,
        },
      ],
    };

    if (isOffline) {
      setOfflineQueueCount((c) => c + 1);
    }
    setComplaints((prev) => [created, ...prev]);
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
            status: shouldRefer ? 'REFERRED' : c.status,
            history: [
              ...c.history,
              {
                status: shouldRefer ? 'REFERRED' : c.status,
                by: 'MLA Office Rapid Outreach',
                note: `${input.channel} sent to ${officer?.designation_en ?? 'Officer'}`,
                at: now.toISOString(),
              },
            ],
          };
        })
      );
    }

    return log;
  };

  const updateOfficialIncumbent = (
    officialId: string,
    updates: Partial<Pick<Official, 'full_name_en' | 'full_name_ta' | 'mobile_primary' | 'whatsapp_number' | 'is_acting'>>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setOfficials((prev) =>
      prev.map((o) => (o.id === officialId ? { ...o, ...updates, verified_at: today } : o))
    );
  };

  const addOfficial = (official: Omit<Official, 'id' | 'post_id' | 'verified_at'>): Official => {
    const id = `off-custom-${Date.now()}`;
    const created: Official = {
      ...official,
      id,
      post_id: `post-${id}`,
      verified_at: new Date().toISOString().slice(0, 10),
    };
    setOfficials((prev) => [created, ...prev]);
    return created;
  };

  const convertComplaintToProject = (
    complaint: Complaint,
    estimatedLakhs: number,
    fundSource: string
  ): Project => {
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
      linked_complaints: 1,
      beneficiary_households: Math.max(20, Math.round((complaint.affected_people_est ?? 100) / 4)),
      estimated_lakhs: estimatedLakhs,
      sanctioned_lakhs: 0,
      released_lakhs: 0,
      spent_lakhs: 0,
      physical_pct: 0,
      status: 'PROPOSED',
    };
    setProjects((prev) => [created, ...prev]);
    updateComplaintStatus(
      complaint.id,
      'IN_PROGRESS',
      'MLA Command Centre',
      `Converted to Development Project ${code} (${fundSource})`
    );
    return created;
  };

  const requestAppointment = (req: Omit<AppointmentRequest, 'id' | 'status' | 'created_at'>): AppointmentRequest => {
    const created: AppointmentRequest = {
      ...req,
      id: `apt-${Date.now()}`,
      status: 'REQUESTED',
      created_at: new Date().toISOString(),
    };
    setAppointments((prev) => [created, ...prev]);
    return created;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setComplaints(INITIAL_COMPLAINTS);
    setOfficials(INITIAL_OFFICIALS);
    setOutreachLogs(INITIAL_OUTREACH_LOGS);
    setProjects(INITIAL_PROJECTS);
    setAppointments([]);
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
        isOffline,
        offlineQueueCount,
        submitComplaint,
        updateComplaintStatus,
        dispatchOutreach,
        updateOfficialIncumbent,
        addOfficial,
        convertComplaintToProject,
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
