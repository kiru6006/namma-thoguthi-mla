import { describe, expect, it } from 'vitest';
import { redactPII, runAiTriage } from '../lib/aiTriage';
import { INITIAL_COMPLAINTS } from '../data/seed';

describe('AI Governance Triage & Privacy Agent', () => {
  it('classifies Tamil drinking water complaint accurately', () => {
    const res = runAiTriage(
      'எங்கள் கிராமத்தில் பத்து நாட்களாக குடிநீர் வரவில்லை. 100 குடும்பங்கள் பாதிக்கப்பட்டுள்ளன.',
      'lb-gp-koothapadi',
      INITIAL_COMPLAINTS
    );
    expect(res.category_code).toBe('DRINKING_WATER');
    expect(res.dept_code).toBe('TWAD');
    expect(res.priority).toBe('P1');
    expect(res.duplicate_ref).toBe('PN-058-2026-000124');
  });

  it('redacts citizen mobile and 12-digit IDs with zero PII leak', () => {
    const { redacted, detected } = redactPII('Call me at +91 9842100999 or ID 1234 5678 9012');
    expect(detected).toBe(true);
    expect(redacted).not.toContain('9842100999');
    expect(redacted).not.toContain('1234 5678 9012');
  });
});
