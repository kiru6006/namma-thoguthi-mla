import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import rawStaging from '../../../../data/seed/Dharmapuri_Panchayat_Master_v3.0.json';

export type AcCode = '057' | '058' | '059' | '060' | '061';
export type ScopedAc = AcCode | 'ALL';

export type UserRoleKey =
  | 'CITIZEN'
  | 'MLA_058'
  | 'MLA_057'
  | 'MLA_059'
  | 'MLA_060'
  | 'MLA_061'
  | 'DEPT_OFFICER'
  | 'DISTRICT_ADMIN';

export interface RoleDefinition {
  key: UserRoleKey;
  labelEn: string;
  labelTa: string;
  allowedAcs: ScopedAc[];
  isSingleScopeLocked: boolean;
  canApproveGeo: boolean;
}

export const DISTRICT_ACS: Array<{ ac_code: AcCode; name_en: string; name_ta: string }> = [
  { ac_code: '057', name_en: 'Palacode', name_ta: 'பாலக்கோடு' },
  { ac_code: '058', name_en: 'Pennagaram', name_ta: 'பென்னாகரம்' },
  { ac_code: '059', name_en: 'Dharmapuri', name_ta: 'தருமபுரி' },
  { ac_code: '060', name_en: 'Pappireddipatti', name_ta: 'பாப்பிரெட்டிப்பட்டி' },
  { ac_code: '061', name_en: 'Harur (SC)', name_ta: 'அரூர் (தனி)' },
];

export const ROLE_DEFINITIONS: Record<UserRoleKey, RoleDefinition> = {
  CITIZEN: {
    key: 'CITIZEN',
    labelEn: 'Citizen / Public',
    labelTa: 'பொதுமக்கள்',
    allowedAcs: ['057', '058', '059', '060', '061'],
    isSingleScopeLocked: false,
    canApproveGeo: false,
  },
  MLA_058: {
    key: 'MLA_058',
    labelEn: 'MLA · 058 Pennagaram',
    labelTa: 'MLA · 058 பென்னாகரம்',
    allowedAcs: ['058'],
    isSingleScopeLocked: true,
    canApproveGeo: false,
  },
  MLA_057: {
    key: 'MLA_057',
    labelEn: 'MLA · 057 Palacode',
    labelTa: 'MLA · 057 பாலக்கோடு',
    allowedAcs: ['057'],
    isSingleScopeLocked: true,
    canApproveGeo: false,
  },
  MLA_059: {
    key: 'MLA_059',
    labelEn: 'MLA · 059 Dharmapuri',
    labelTa: 'MLA · 059 தருமபுரி',
    allowedAcs: ['059'],
    isSingleScopeLocked: true,
    canApproveGeo: false,
  },
  MLA_060: {
    key: 'MLA_060',
    labelEn: 'MLA · 060 Pappireddipatti',
    labelTa: 'MLA · 060 பாப்பிரெட்டிப்பட்டி',
    allowedAcs: ['060'],
    isSingleScopeLocked: true,
    canApproveGeo: false,
  },
  MLA_061: {
    key: 'MLA_061',
    labelEn: 'MLA · 061 Harur (SC)',
    labelTa: 'MLA · 061 அரூர் (தனி)',
    allowedAcs: ['061'],
    isSingleScopeLocked: true,
    canApproveGeo: false,
  },
  DEPT_OFFICER: {
    key: 'DEPT_OFFICER',
    labelEn: 'Dept Officer (Jurisdiction)',
    labelTa: 'துறை அலுவலர்',
    allowedAcs: ['057', '058', '059', '060', '061'],
    isSingleScopeLocked: false,
    canApproveGeo: false,
  },
  DISTRICT_ADMIN: {
    key: 'DISTRICT_ADMIN',
    labelEn: 'District Admin (All 5 ACs)',
    labelTa: 'மாவட்ட நிர்வாகம்',
    allowedAcs: ['ALL', '057', '058', '059', '060', '061'],
    isSingleScopeLocked: false,
    canApproveGeo: true,
  },
};

export interface PanchayatStagingRow {
  seed_id: string;
  seed_order: number;
  user_serial: number | null;
  district: string;
  block: string;
  panchayat_name: string;
  user_supplied_name: string | null;
  lgd_code: string | null;
  verified_ac_code: AcCode | null;
  candidate_ac_code: AcCode | null;
  ac_mapping_status: 'unmapped' | 'candidate_only' | 'verified' | 'conflict_review';
  review_note: string;
  source_url: string;
  source_last_updated: string;
  duplicate_flag: boolean;
}

export interface UrbanLocalBody {
  id: string;
  type: 'MUNICIPALITY' | 'TOWN_PANCHAYAT';
  name_en: string;
  name_ta: string;
  candidate_ac_code: AcCode;
  verified_ac_code: AcCode | null;
  wards: string[];
}

export const DISTRICT_URBAN_BODIES: UrbanLocalBody[] = [
  { id: 'ulb-mun-dharmapuri', type: 'MUNICIPALITY', name_en: 'Dharmapuri Municipality', name_ta: 'தருமபுரி நகராட்சி', candidate_ac_code: '059', verified_ac_code: null, wards: ['Ward 1', 'Ward 8', 'Ward 16', 'Ward 24', 'Ward 33'] },
  { id: 'ulb-mun-harur', type: 'MUNICIPALITY', name_en: 'Harur Municipality', name_ta: 'அரூர் நகராட்சி', candidate_ac_code: '061', verified_ac_code: null, wards: ['Ward 1', 'Ward 6', 'Ward 12', 'Ward 18'] },
  { id: 'ulb-tp-pennagaram', type: 'TOWN_PANCHAYAT', name_en: 'Pennagaram Town Panchayat', name_ta: 'பென்னாகரம் பேரூராட்சி', candidate_ac_code: '058', verified_ac_code: null, wards: ['Ward 1 - Bus Stand', 'Ward 4 - Bazaar Street', 'Ward 8 - Hospital Road', 'Ward 12 - Nehru Nagar', 'Ward 15 - Old Town'] },
  { id: 'ulb-tp-papparapatti', type: 'TOWN_PANCHAYAT', name_en: 'Papparapatti Town Panchayat', name_ta: 'பாப்பாரப்பட்டி பேரூராட்சி', candidate_ac_code: '058', verified_ac_code: null, wards: ['Ward 1 - Subramania Siva Memorial', 'Ward 5 - Market Road', 'Ward 9 - Anna Nagar', 'Ward 14 - Main Road'] },
  { id: 'ulb-tp-palacode', type: 'TOWN_PANCHAYAT', name_en: 'Palacode Town Panchayat', name_ta: 'பாலக்கோடு பேரூராட்சி', candidate_ac_code: '057', verified_ac_code: null, wards: ['Ward 1', 'Ward 5', 'Ward 10', 'Ward 15'] },
  { id: 'ulb-tp-karimangalam', type: 'TOWN_PANCHAYAT', name_en: 'Karimangalam Town Panchayat', name_ta: 'காரிமங்கலம் பேரூராட்சி', candidate_ac_code: '057', verified_ac_code: null, wards: ['Ward 1', 'Ward 6', 'Ward 12'] },
  { id: 'ulb-tp-marandahalli', type: 'TOWN_PANCHAYAT', name_en: 'Marandahalli Town Panchayat', name_ta: 'மாரண்டஹள்ளி பேரூராட்சி', candidate_ac_code: '057', verified_ac_code: null, wards: ['Ward 1', 'Ward 5', 'Ward 11'] },
  { id: 'ulb-tp-kadathur', type: 'TOWN_PANCHAYAT', name_en: 'Kadathur Town Panchayat', name_ta: 'கடத்தூர் பேரூராட்சி', candidate_ac_code: '060', verified_ac_code: null, wards: ['Ward 1', 'Ward 6', 'Ward 12'] },
  { id: 'ulb-tp-kambainallur', type: 'TOWN_PANCHAYAT', name_en: 'Kambainallur Town Panchayat', name_ta: 'கம்பைநல்லூர் பேரூராட்சி', candidate_ac_code: '061', verified_ac_code: null, wards: ['Ward 1', 'Ward 5', 'Ward 10'] },
  { id: 'ulb-tp-pappireddipatti', type: 'TOWN_PANCHAYAT', name_en: 'Pappireddipatti Town Panchayat', name_ta: 'பாப்பிரெட்டிப்பட்டி பேரூராட்சி', candidate_ac_code: '060', verified_ac_code: null, wards: ['Ward 1', 'Ward 6', 'Ward 12'] },
  { id: 'ulb-tp-bommidi', type: 'TOWN_PANCHAYAT', name_en: 'Bommidi Town Panchayat', name_ta: 'பொம்மிடி பேரூராட்சி', candidate_ac_code: '060', verified_ac_code: null, wards: ['Ward 1', 'Ward 6', 'Ward 12'] },
];

export interface LocationReviewItem {
  id: string;
  complaint_ref: string;
  claimed_ac_code: AcCode;
  seed_id?: string;
  block?: string;
  panchayat_name: string;
  reason: string;
  status: 'PENDING' | 'ASSIGNED' | 'REJECTED';
  assigned_ac_code?: AcCode;
  created_at: string;
}

function buildInitialStaging(): PanchayatStagingRow[] {
  const rows = rawStaging as Array<Omit<PanchayatStagingRow, 'duplicate_flag'>>;
  const counts = new Map<string, number>();
  for (const r of rows) {
    const key = `${r.block.toLowerCase()}::${r.panchayat_name.toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return rows.map((r) => ({
    ...r,
    duplicate_flag: (counts.get(`${r.block.toLowerCase()}::${r.panchayat_name.toLowerCase()}`) ?? 0) > 1,
  }));
}

interface DistrictContextValue {
  roleKey: UserRoleKey;
  roleDef: RoleDefinition;
  activeAc: ScopedAc;
  contextVersion: number;
  setRoleKey: (next: UserRoleKey) => void;
  setActiveAc: (next: ScopedAc) => { ok: boolean; error?: string };
  panchayatStaging: PanchayatStagingRow[];
  urbanBodies: UrbanLocalBody[];
  locationReviewQueue: LocationReviewItem[];
  enqueueLocationReview: (item: Omit<LocationReviewItem, 'id' | 'status' | 'created_at'>) => void;
  approveStagingRow: (seedId: string, verifiedAc: AcCode, lgdCode: string, note: string) => void;
  resolveLocationReview: (reviewId: string, assignedAc: AcCode) => void;
  getAcLabel: (code: ScopedAc, lang: 'ta' | 'en') => string;
}

const DistrictContext = createContext<DistrictContextValue | null>(null);

export function DistrictProvider({ children }: { children: ReactNode }) {
  const [roleKey, setRoleKeyState] = useState<UserRoleKey>('DISTRICT_ADMIN');
  const [activeAc, setActiveAcState] = useState<ScopedAc>('058');
  const [contextVersion, setContextVersion] = useState<number>(1);
  const [panchayatStaging, setPanchayatStaging] = useState<PanchayatStagingRow[]>(() => buildInitialStaging());
  const [locationReviewQueue, setLocationReviewQueue] = useState<LocationReviewItem[]>([
    {
      id: 'locrev-seed-1',
      complaint_ref: 'PN-058-2026-000124',
      claimed_ac_code: '058',
      seed_id: 'DPI-GP-236',
      block: 'Pennagaram',
      panchayat_name: 'Koothapadi',
      reason: 'CANDIDATE_ONLY_NOT_VERIFIED — awaiting official TNRD/ECI crosswalk certification',
      status: 'PENDING',
      created_at: '2026-12-05T08:16:00Z',
    },
  ]);

  const roleDef = ROLE_DEFINITIONS[roleKey];

  const setRoleKey = (next: UserRoleKey) => {
    const def = ROLE_DEFINITIONS[next];
    setRoleKeyState(next);
    if (!def.allowedAcs.includes(activeAc)) {
      setActiveAcState(def.allowedAcs[0]);
    }
    // RBAC-03: Bump contextVersion so all views clear cached private state & filters
    setContextVersion((v) => v + 1);
  };

  const setActiveAc = (next: ScopedAc): { ok: boolean; error?: string } => {
    if (!roleDef.allowedAcs.includes(next)) {
      return { ok: false, error: `403 Forbidden: ${roleDef.labelEn} is restricted to ${roleDef.allowedAcs.join(', ')}` };
    }
    setActiveAcState(next);
    setContextVersion((v) => v + 1);
    return { ok: true };
  };

  const enqueueLocationReview = (item: Omit<LocationReviewItem, 'id' | 'status' | 'created_at'>) => {
    setLocationReviewQueue((prev) => [
      { ...item, id: `locrev-${Date.now()}`, status: 'PENDING', created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const approveStagingRow = (seedId: string, verifiedAc: AcCode, lgdCode: string, note: string) => {
    if (!roleDef.canApproveGeo) return;
    setPanchayatStaging((prev) =>
      prev.map((r) =>
        r.seed_id === seedId
          ? {
              ...r,
              verified_ac_code: verifiedAc,
              lgd_code: lgdCode.trim() || r.lgd_code,
              ac_mapping_status: 'verified',
              review_note: note,
            }
          : r
      )
    );
  };

  const resolveLocationReview = (reviewId: string, assignedAc: AcCode) => {
    if (!roleDef.canApproveGeo) return;
    setLocationReviewQueue((prev) =>
      prev.map((item) =>
        item.id === reviewId ? { ...item, status: 'ASSIGNED', assigned_ac_code: assignedAc } : item
      )
    );
  };

  const getAcLabel = (code: ScopedAc, lang: 'ta' | 'en') => {
    if (code === 'ALL') return lang === 'ta' ? 'தருமபுரி (5 தொகுதிகள்)' : 'All 5 ACs (District)';
    const found = DISTRICT_ACS.find((a) => a.ac_code === code);
    return found ? `${found.ac_code} ${lang === 'ta' ? found.name_ta : found.name_en}` : code;
  };

  const value = useMemo(
    () => ({
      roleKey,
      roleDef,
      activeAc,
      contextVersion,
      setRoleKey,
      setActiveAc,
      panchayatStaging,
      urbanBodies: DISTRICT_URBAN_BODIES,
      locationReviewQueue,
      enqueueLocationReview,
      approveStagingRow,
      resolveLocationReview,
      getAcLabel,
    }),
    [roleKey, roleDef, activeAc, contextVersion, panchayatStaging, locationReviewQueue]
  );

  return <DistrictContext.Provider value={value}>{children}</DistrictContext.Provider>;
}

export function useDistrictStore() {
  const ctx = useContext(DistrictContext);
  if (!ctx) throw new Error('useDistrictStore must be used inside DistrictProvider');
  return ctx;
}
