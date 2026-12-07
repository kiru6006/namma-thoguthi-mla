export type Lang = 'ta' | 'en';

export type PortalMode =
  | 'citizen'
  | 'atlas'
  | 'mla'
  | 'officials'
  | 'authority'
  | 'projects'
  | 'village360'
  | 'resources'
  | 'tourism'
  | 'livelihood'
  | 'askai'
  | 'public'
  | 'admin';

export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';

export type RequestType =
  | 'COMPLAINT'
  | 'SERVICE_REQUEST'
  | 'DEVELOPMENT_DEMAND'
  | 'WELFARE_ASSISTANCE'
  | 'COLLECTIVE_PETITION'
  | 'POLICY_REPRESENTATION'
  | 'EMERGENCY';

export type ComplaintStatus =
  | 'REGISTERED'
  | 'AI_CLASSIFIED'
  | 'OFFICE_VERIFIED'
  | 'REFERRED'
  | 'ACKNOWLEDGED'
  | 'INSPECTION_PLANNED'
  | 'IN_PROGRESS'
  | 'PENDING'
  | 'RESOLUTION_SUBMITTED'
  | 'VERIFIED'
  | 'CLOSED'
  | 'REOPENED'
  | 'REJECTED';

export type BlockerReason =
  | 'CITIZEN_INFO_NEEDED'
  | 'WRONG_JURISDICTION'
  | 'DEPT_DEPENDENCY'
  | 'FUNDING_UNAVAILABLE'
  | 'LAND_LEGAL_APPROVAL'
  | 'PROCUREMENT_SANCTION'
  | 'WEATHER_FIELD_CONSTRAINTS';

export interface LocalBody {
  id: string;
  constituency_id: string;
  block_id: string | null;
  taluk_id: string;
  lgd_code: string;
  body_type: 'VILLAGE_PANCHAYAT' | 'TOWN_PANCHAYAT' | 'MUNICIPALITY';
  name_en: string;
  name_ta: string;
  population: number;
  households: number;
  lat: number;
  lng: number;
  habitations: string[];
}

export interface Category {
  code: string;
  name_en: string;
  name_ta: string;
  dept_code: string;
  default_priority: Priority;
  subcategories: string[];
}

export interface Department {
  code: string;
  name_en: string;
  name_ta: string;
  helpline: string;
}

export interface Official {
  id: string;
  post_id: string;
  dept_code: string;
  designation_en: string;
  designation_ta: string;
  full_name_en: string;
  full_name_ta: string;
  jurisdiction_level: string;
  jurisdiction_name: string;
  tier: number;
  escalation_parent_post_id: string | null;
  mobile_primary: string;
  mobile_cug: string;
  whatsapp_number: string;
  landline: string;
  email: string;
  office_address: string;
  is_acting: boolean;
  verified_at: string;
}

export type OutreachChannel = 'CALL' | 'WHATSAPP' | 'SMS' | 'EMAIL' | 'PDF_LETTER' | 'IN_APP';

export interface OutreachLog {
  id: string;
  complaint_id?: string;
  complaint_ref?: string;
  officer_id: string;
  officer_name: string;
  designation: string;
  dept_code: string;
  channel: OutreachChannel;
  message_snapshot: string;
  call_outcome?: string;
  commitment_note?: string;
  followup_due_at?: string;
  delivery_status: 'SENT' | 'DELIVERED' | 'LOGGED_CALL';
  created_at: string;
}

export interface StatusHistoryEntry {
  status: ComplaintStatus;
  by: string;
  note: string;
  at: string;
}

export interface AttachmentMeta {
  name: string;
  type: string;
  size_kb: number;
}

export interface Complaint {
  id: string;
  reference_no: string;
  tracking_code: string;
  constituency_id: string;
  local_body_id: string;
  habitation: string;
  unknown_location_text?: string;
  landmark?: string;
  incident_date?: string;
  request_type: RequestType;
  category_code: string;
  secondary_category_code?: string;
  priority: Priority;
  status: ComplaintStatus;
  description_ta: string;
  description_en: string;
  citizen_name?: string;
  citizen_mobile?: string;
  affected_people_est?: number;
  is_confidential: boolean;
  intake_source?: 'GUEST_WEB' | 'ASSISTED_PAPER_PETITION';
  attachments?: AttachmentMeta[];
  gps?: { lat: number; lng: number };
  assigned_dept_code: string;
  assigned_officer_id?: string;
  referral_ref_no?: string;
  referral_channel_mode?: 'ONBOARDED_PORTAL' | 'EXTERNAL_UNCONFIRMED';
  blocker_reason?: BlockerReason;
  pending_next_review?: string;
  inspection_note?: string;
  resolution_note?: string;
  citizen_rating?: number;
  citizen_feedback_note?: string;
  ai_confidence?: number;
  duplicate_of_ref?: string;
  sla_hours_remaining: number;
  created_at: string;
  history: StatusHistoryEntry[];
}

export interface Project {
  id: string;
  project_code: string;
  constituency_id?: string;
  local_body_id: string;
  dept_code: string;
  initiation_type: 'MLA_INITIATED' | 'MLA_RECOMMENDED' | 'DEPT_LED';
  title_en: string;
  title_ta: string;
  fund_source: string;
  go_sanction_ref?: string;
  linked_complaints: number;
  beneficiary_households: number;
  estimated_lakhs: number;
  sanctioned_lakhs: number;
  released_lakhs: number;
  committed_lakhs?: number;
  spent_lakhs: number;
  physical_pct: number;
  blocker?: string;
  status: 'PROPOSED' | 'SANCTIONED' | 'ONGOING' | 'COMPLETED';
  publish_state?: 'DRAFT' | 'REVIEW' | 'PUBLISHED';
}

export interface GovtScheme {
  id: string;
  name_en: string;
  name_ta: string;
  government: 'State' | 'Central';
  dept_code: string;
  beneficiary_category: string;
  eligibility: string;
  benefits: string;
  documents: string[];
  apply_url: string;
  last_verified: string;
}

export interface PublicAsset {
  id: string;
  asset_code: string;
  local_body_id: string;
  asset_type: 'WATER_TANK' | 'ROAD' | 'SCHOOL' | 'PHC' | 'TRANSFORMER' | 'COMMUNITY_HALL';
  name_en: string;
  name_ta: string;
  condition: 'GOOD' | 'NEEDS_REPAIR' | 'CRITICAL';
  last_inspected: string;
}

export interface AppointmentRequest {
  id: string;
  citizen_name: string;
  mobile: string;
  local_body_id: string;
  purpose: string;
  preferred_date: string;
  status: 'REQUESTED' | 'CONFIRMED';
  created_at: string;
}

export interface CommitmentItem {
  id: string;
  type: 'MLA_COMMITMENT' | 'GRAM_SABHA' | 'ASSEMBLY_QUESTION';
  local_body_id: string;
  title: string;
  date: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'FULFILLED';
  reference_no?: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  entity_type: string;
  entity_ref: string;
  note: string;
  at: string;
}
