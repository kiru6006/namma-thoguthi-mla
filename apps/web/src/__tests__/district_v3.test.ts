import { describe, expect, it } from 'vitest';
import rawStaging from '../../../../data/seed/Dharmapuri_Panchayat_Master_v3.0.json';
import { DISTRICT_ACS, DISTRICT_URBAN_BODIES, ROLE_DEFINITIONS } from '../store/useDistrictStore';

describe('BRD v3.0 Dharmapuri 5-AC District Acceptance Suite (GEO-01..08, RBAC-01..04)', () => {
  it('GEO-01: imports all 251 raw Panchayat rows across exact 10 blocks & preserves 177-251 user-supplied names', () => {
    expect(rawStaging).toHaveLength(251);
    const blockCounts: Record<string, number> = {};
    for (const r of rawStaging) {
      blockCounts[r.block] = (blockCounts[r.block] ?? 0) + 1;
    }
    expect(blockCounts).toEqual({
      Dharmapuri: 28,
      Eriyur: 10,
      Harur: 34,
      Kadathur: 25,
      Karimangalam: 30,
      Morappur: 18,
      Nallampalli: 32,
      Palacode: 32,
      Pappireddipatti: 19,
      Pennagaram: 23,
    });
    const row246 = rawStaging.find((r) => r.seed_order === 246);
    expect(row246?.user_supplied_name).toBe('Sathiyanathapuram (I/C)');
  });

  it('GEO-02 & GEO-06: preserves both Pulikal rows in Karimangalam & never fabricates verified AC or LGD codes', () => {
    const pulikals = rawStaging.filter(
      (r) => r.block === 'Karimangalam' && r.panchayat_name === 'Pulikal'
    );
    expect(pulikals).toHaveLength(2);
    for (const r of rawStaging) {
      expect(r.lgd_code).toBeNull();
      expect(r.verified_ac_code).toBeNull();
    }
  });

  it('GEO-03 & GEO-07: AC codes keep leading zeros (057-061) and 11 urban local bodies (2 Mun + 9 TP) exist', () => {
    expect(DISTRICT_ACS.map((a) => a.ac_code)).toEqual(['057', '058', '059', '060', '061']);
    expect(DISTRICT_URBAN_BODIES.filter((u) => u.type === 'MUNICIPALITY')).toHaveLength(2);
    expect(DISTRICT_URBAN_BODIES.filter((u) => u.type === 'TOWN_PANCHAYAT')).toHaveLength(9);
  });

  it('RBAC-01 & RBAC-02: MLA 058 is strictly locked to 058 and cannot select 057; District Admin has ALL + 5 ACs', () => {
    expect(ROLE_DEFINITIONS.MLA_058.allowedAcs).toEqual(['058']);
    expect(ROLE_DEFINITIONS.MLA_058.isSingleScopeLocked).toBe(true);
    expect(ROLE_DEFINITIONS.MLA_058.allowedAcs.includes('057')).toBe(false);
    expect(ROLE_DEFINITIONS.DISTRICT_ADMIN.allowedAcs).toEqual(['ALL', '057', '058', '059', '060', '061']);
  });
});
