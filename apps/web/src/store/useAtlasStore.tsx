import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import atlasRaw from '../../../../data/seed/atlas_seed.json';

export type VerificationStatus =
  | 'DRAFT'
  | 'CANDIDATE'
  | 'SOURCE_LISTED'
  | 'HISTORICAL'
  | 'FIELD_VERIFIED'
  | 'PUBLISHED'
  | 'STALE'
  | 'SUSPENDED'
  | 'ARCHIVED';

export interface AtlasCategory {
  code: string;
  name_en: string;
  name_ta: string;
}

export interface AtlasFacility {
  id: string;
  name_en: string;
  name_ta: string;
  aliases: string[];
  category_code: string;
  ownership: 'PUBLIC' | 'PRIVATE' | 'AIDED' | 'COOPERATIVE' | 'COMMUNITY';
  local_body_id: string;
  coverage_scope: 'INSIDE_AC' | 'OUTSIDE_REFERRAL' | 'DISTRICT_REFERRAL' | 'UNVALIDATED';
  verification_status: VerificationStatus;
  operating_status: string;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  public_contact: string | null;
  source_url: string;
  source_date: string;
  dept_code: string;
  complaint_category_code: string;
}

export interface DirectoryCorrection {
  id: string;
  facility_id: string;
  facility_name: string;
  field_name: string;
  note: string;
  moderation_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export interface AccessNotice {
  id: string;
  facility_id: string;
  title_en: string;
  severity: 'INFO' | 'ADVISORY' | 'CLOSURE';
  source_ref: string;
  is_active: boolean;
  published_at: string;
}

export interface Attraction {
  id: string;
  facility_id: string;
  name_en: string;
  name_ta: string;
  experience_type: string;
  verification_status: string;
  access_status: string;
  permit_required: boolean;
  permit_verified: boolean;
  bookable: boolean;
  safety_guidance: string;
  source_url: string;
}

export interface ProduceItem {
  id: string;
  category: string;
  items_en: string;
  items_ta: string;
  data_status: string;
  source_url: string;
}

export interface MarketPrice {
  id: string;
  product: string;
  market: string;
  unit: string;
  grade: string;
  min_inr: number;
  max_inr: number;
  modal_inr: number;
  price_date: string;
  is_stale: boolean;
  is_synthetic: boolean;
  source: string;
}

export interface PublicOrganisation {
  id: string;
  org_type: string;
  name_en: string;
  name_ta: string;
  local_body_id: string;
  sector: string;
  consent_recorded: boolean;
  public_contact: string | null;
  verification_status: string;
  source_url: string;
}

export interface ImportBatch {
  id: string;
  source_system: string;
  status: 'STAGED' | 'VALIDATED' | 'PUBLISHED' | 'FAILED';
  total_rows: number;
  valid_rows: number;
  duplicate_rows: number;
  rejected_rows: number;
  created_at: string;
}

const ATLAS_STORAGE_KEY = 'makkal_connect_atlas_v2';

interface AtlasContextValue {
  categories: AtlasCategory[];
  facilities: AtlasFacility[];
  corrections: DirectoryCorrection[];
  attractions: Attraction[];
  accessNotices: AccessNotice[];
  produceCatalog: ProduceItem[];
  marketPrices: MarketPrice[];
  organisations: PublicOrganisation[];
  importBatches: ImportBatch[];
  prefillFacility: AtlasFacility | null;
  setPrefillFacility: (f: AtlasFacility | null) => void;
  submitCorrection: (facilityId: string, fieldName: string, note: string) => void;
  moderateCorrection: (correctionId: string, decision: 'APPROVED' | 'REJECTED') => void;
  verifyFacility: (facilityId: string, nextStatus: 'FIELD_VERIFIED' | 'PUBLISHED') => void;
  publishAccessNotice: (facilityId: string, titleEn: string, severity: AccessNotice['severity'], sourceRef: string) => void;
  toggleNoticeActive: (noticeId: string) => void;
  stageImportCsv: (sourceSystem: string, csvText: string) => ImportBatch;
  validateAndPublishBatch: (batchId: string) => { ok: boolean; message: string };
}

const AtlasContext = createContext<AtlasContextValue | null>(null);

export function AtlasProvider({ children }: { children: ReactNode }) {
  const [facilities, setFacilities] = useState<AtlasFacility[]>(() => {
    try {
      const raw = localStorage.getItem(ATLAS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.facilities?.length) return parsed.facilities;
      }
    } catch {
      // ignore
    }
    return atlasRaw.facilities as AtlasFacility[];
  });

  const [corrections, setCorrections] = useState<DirectoryCorrection[]>(() => {
    try {
      const raw = localStorage.getItem(ATLAS_STORAGE_KEY);
      if (raw) return JSON.parse(raw).corrections ?? [];
    } catch {
      // ignore
    }
    return [];
  });

  const [accessNotices, setAccessNotices] = useState<AccessNotice[]>(() => {
    try {
      const raw = localStorage.getItem(ATLAS_STORAGE_KEY);
      if (raw) return JSON.parse(raw).accessNotices ?? [];
    } catch {
      // ignore
    }
    return [];
  });

  const [importBatches, setImportBatches] = useState<ImportBatch[]>([]);
  const [prefillFacility, setPrefillFacility] = useState<AtlasFacility | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ATLAS_STORAGE_KEY, JSON.stringify({ facilities, corrections, accessNotices }));
    } catch {
      // ignore
    }
  }, [facilities, corrections, accessNotices]);

  const submitCorrection = (facilityId: string, fieldName: string, note: string) => {
    const fac = facilities.find((f) => f.id === facilityId);
    if (!fac) return;
    // DIR-18: Enters moderation queue; never directly mutates master record
    setCorrections((prev) => [
      {
        id: `cor-${Date.now()}`,
        facility_id: facilityId,
        facility_name: fac.name_en,
        field_name: fieldName,
        note,
        moderation_status: 'PENDING',
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const moderateCorrection = (correctionId: string, decision: 'APPROVED' | 'REJECTED') => {
    setCorrections((prev) =>
      prev.map((c) => (c.id === correctionId ? { ...c, moderation_status: decision } : c))
    );
  };

  const verifyFacility = (facilityId: string, nextStatus: 'FIELD_VERIFIED' | 'PUBLISHED') => {
    setFacilities((prev) =>
      prev.map((f) =>
        f.id === facilityId
          ? { ...f, verification_status: nextStatus, source_date: new Date().toISOString().slice(0, 10) }
          : f
      )
    );
  };

  const publishAccessNotice = (
    facilityId: string,
    titleEn: string,
    severity: AccessNotice['severity'],
    sourceRef: string
  ) => {
    setAccessNotices((prev) => [
      {
        id: `ntc-${Date.now()}`,
        facility_id: facilityId,
        title_en: titleEn,
        severity,
        source_ref: sourceRef,
        is_active: true,
        published_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const toggleNoticeActive = (noticeId: string) => {
    setAccessNotices((prev) => prev.map((n) => (n.id === noticeId ? { ...n, is_active: !n.is_active } : n)));
  };

  const stageImportCsv = (sourceSystem: string, csvText: string): ImportBatch => {
    const lines = csvText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const dataRows = lines.length > 1 ? lines.slice(1) : lines;
    const existingNames = new Set(facilities.map((f) => f.name_en.toLowerCase()));
    let valid = 0;
    let dups = 0;
    let rejected = 0;
    for (const row of dataRows) {
      const cols = row.split(',').map((s) => s.trim());
      const nameEn = cols[2] ?? cols[0];
      const cat = cols[4] ?? cols[1];
      if (!nameEn || !cat) rejected++;
      else if (existingNames.has(nameEn.toLowerCase())) dups++;
      else valid++;
    }
    const batch: ImportBatch = {
      id: `imp-${Date.now()}`,
      source_system: sourceSystem,
      status: 'VALIDATED',
      total_rows: dataRows.length,
      valid_rows: valid,
      duplicate_rows: dups,
      rejected_rows: rejected,
      created_at: new Date().toISOString(),
    };
    setImportBatches((prev) => [batch, ...prev]);
    return batch;
  };

  const validateAndPublishBatch = (batchId: string): { ok: boolean; message: string } => {
    const b = importBatches.find((x) => x.id === batchId);
    if (!b) return { ok: false, message: 'Batch not found' };
    if (b.rejected_rows > 0) {
      return { ok: false, message: 'Blocked (DIR-07): Resolve rejected rows before atomic publish.' };
    }
    setImportBatches((prev) => prev.map((x) => (x.id === batchId ? { ...x, status: 'PUBLISHED' } : x)));
    return { ok: true, message: `Published batch ${b.id} (${b.valid_rows} valid, ${b.duplicate_rows} idempotent skips).` };
  };

  return (
    <AtlasContext.Provider
      value={{
        categories: atlasRaw.categories as AtlasCategory[],
        facilities,
        corrections,
        attractions: atlasRaw.attractions as Attraction[],
        accessNotices,
        produceCatalog: atlasRaw.produce_catalog as ProduceItem[],
        marketPrices: atlasRaw.market_prices_demo as MarketPrice[],
        organisations: atlasRaw.organisations as PublicOrganisation[],
        importBatches,
        prefillFacility,
        setPrefillFacility,
        submitCorrection,
        moderateCorrection,
        verifyFacility,
        publishAccessNotice,
        toggleNoticeActive,
        stageImportCsv,
        validateAndPublishBatch,
      }}
    >
      {children}
    </AtlasContext.Provider>
  );
}

export function useAtlasStore() {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error('useAtlasStore must be used inside AtlasProvider');
  return ctx;
}
