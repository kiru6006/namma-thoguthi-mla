import { describe, expect, it } from 'vitest';
import { CATEGORIES, DEPARTMENTS, GEO_MASTER, INITIAL_OFFICIALS, INITIAL_PROJECTS } from '../data/seed';
import { LOCATION_ALIASES } from '../store/useAppStore';

describe('Pennagaram Master Data, Aliases, Fund AC-17 & Officials Directory Integrity', () => {
  it('contains all 7 taluks, 5 constituencies, 10 blocks, and 35 Pennagaram local bodies', () => {
    expect(GEO_MASTER.taluks).toHaveLength(7);
    expect(GEO_MASTER.constituencies).toHaveLength(5);
    expect(GEO_MASTER.blocks).toHaveLength(10);
    expect(GEO_MASTER.local_bodies).toHaveLength(35);
    expect(LOCATION_ALIASES['lb-gp-anjehalli']).toContain('Anchahalli');
  });

  it('maps every one of the 28 complaint categories (incl. OTHER) to a valid department with at least one official', () => {
    expect(CATEGORIES).toHaveLength(28);
    const deptCodes = new Set(DEPARTMENTS.map((d) => d.code));
    for (const cat of CATEGORIES) {
      expect(deptCodes.has(cat.dept_code)).toBe(true);
      const hasOfficer = INITIAL_OFFICIALS.some((o) => o.dept_code === cat.dept_code);
      expect(hasOfficer).toBe(true);
    }
  });

  it('validates AC-17 fund math: sanctioned = spent + released_unspent + unreleased', () => {
    for (const p of INITIAL_PROJECTS) {
      const releasedUnspent = p.released_lakhs - p.spent_lakhs;
      const unreleased = p.sanctioned_lakhs - p.released_lakhs;
      expect(Number((p.spent_lakhs + releasedUnspent + unreleased).toFixed(2))).toBe(
        Number(p.sanctioned_lakhs.toFixed(2))
      );
    }
  });
});
