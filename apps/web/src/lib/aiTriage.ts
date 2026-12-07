import { CATEGORIES } from '../data/seed';
import type { Complaint, Priority } from '../types/domain';

export interface TriageResult {
  category_code: string;
  dept_code: string;
  priority: Priority;
  confidence: number;
  redacted_text: string;
  pii_detected: boolean;
  needs_jurisdiction_check: boolean;
  duplicate_ref?: string;
  extracted_affected?: number;
}

const KEYWORD_RULES: Array<{ code: string; keywords: string[]; urgentKeywords?: string[] }> = [
  {
    code: 'DRINKING_WATER',
    keywords: ['குடிநீர்', 'தண்ணீர்', 'water', 'borewell', 'pipeline', 'tank', 'குழாய்'],
    urgentKeywords: ['வரவில்லை', 'days', 'நாட்களாக', 'contamination', 'கலங்கல்'],
  },
  {
    code: 'ELECTRICITY',
    keywords: ['மின்சாரம்', 'மின்கம்பி', 'transformer', 'power', 'wire', 'pole', 'current', 'voltage'],
    urgentKeywords: ['அறுந்து', 'live wire', 'shock', 'spark', 'தொங்குகிறது'],
  },
  {
    code: 'ROADS',
    keywords: ['சாலை', 'பள்ளம்', 'road', 'bridge', 'pothole', 'பாலம்', 'தார்ச்சாலை'],
  },
  {
    code: 'HEALTHCARE',
    keywords: ['மருத்துவ', 'phc', 'hospital', 'doctor', 'மருந்து', 'பாம்பு', 'ambulance', 'clinic'],
    urgentKeywords: ['பாம்புக்கடி', 'anti-venom', 'emergency', 'ambulance'],
  },
  {
    code: 'EDUCATION',
    keywords: ['பள்ளி', 'school', 'teacher', 'ஆசிரியர்', 'கழிப்பறை', 'classroom', 'student'],
  },
  {
    code: 'FOREST_WILDLIFE',
    keywords: ['யானை', 'வனவிலங்கு', 'elephant', 'forest', 'wildlife', 'crop damage'],
    urgentKeywords: ['attack', 'யானை', 'தாக்குதல்'],
  },
  {
    code: 'SANITATION',
    keywords: ['குப்பை', 'வடிகால்', 'garbage', 'drainage', 'sewage', 'toilet', 'துப்புரவு'],
  },
  {
    code: 'RATION_PDS',
    keywords: ['ரேஷன்', 'ration', 'pds', 'smart card', 'அரிசி', 'நியாயவிலை'],
  },
  {
    code: 'REVENUE',
    keywords: ['பட்டா', 'patta', 'survey', 'encroachment', 'certificate', 'வருவாய்'],
  },
];

export function redactPII(text: string): { redacted: string; detected: boolean } {
  let detected = false;
  let out = text.replace(/\b(\+91[\s-]?)?[6-9]\d{9}\b/g, () => {
    detected = true;
    return '[REDACTED_MOBILE]';
  });
  out = out.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, () => {
    detected = true;
    return '[REDACTED_ID]';
  });
  return { redacted: out, detected };
}

export function runAiTriage(
  text: string,
  localBodyId: string,
  existingComplaints: Complaint[]
): TriageResult {
  const lower = text.toLowerCase();
  let matchedCode = 'DRINKING_WATER';
  let confidence = 0.78;
  let priority: Priority = 'P2';

  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      matchedCode = rule.code;
      confidence = 0.94;
      const cat = CATEGORIES.find((c) => c.code === rule.code);
      priority = cat?.default_priority ?? 'P2';
      if (rule.urgentKeywords?.some((u) => lower.includes(u))) {
        priority = rule.code === 'ELECTRICITY' ? 'P0' : 'P1';
        confidence = 0.97;
      }
      break;
    }
  }

  const cat = CATEGORIES.find((c) => c.code === matchedCode);
  const { redacted, detected } = redactPII(text);
  const numMatch = text.match(/(\d+)\s*(குடும்ப|households|families|people|மக்கள்)/i);
  const dup = existingComplaints.find(
    (c) => c.local_body_id === localBodyId && c.category_code === matchedCode && c.status !== 'CLOSED'
  );

  return {
    category_code: matchedCode,
    dept_code: cat?.dept_code ?? 'DRDA',
    priority,
    confidence,
    redacted_text: redacted,
    pii_detected: detected,
    needs_jurisdiction_check: matchedCode === 'ROADS' || matchedCode === 'DRINKING_WATER',
    duplicate_ref: dup?.reference_no,
    extracted_affected: numMatch ? Number(numMatch[1]) : undefined,
  };
}
