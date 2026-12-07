import { describe, expect, it } from 'vitest';
import { CATEGORIES, DEPARTMENTS, GEO_MASTER, INITIAL_OFFICIALS } from '../data/seed';

describe('Pennagaram Master Data & Officials Directory Integrity', () => {
  it('contains all 7 taluks, 5 constituencies, 10 blocks, and 35 Pennagaram local bodies', () => {
    expect(GEO_MASTER.taluks).toHaveLength(7);
    expect(GEO_MASTER.constituencies).toHaveLength(5);
    expect(GEO_MASTER.blocks).toHaveLength(10);
    expect(GEO_MASTER.local_bodies).toHaveLength(35);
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
});
