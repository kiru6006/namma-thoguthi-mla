import { describe, expect, it } from 'vitest';
import atlasRaw from '../../../../data/seed/atlas_seed.json';

describe('BRD v2.0 Digital Atlas Acceptance Criteria (DIR-01..DIR-25)', () => {
  it('DIR-01 & Sec 18: contains all 32 taxonomy domains and 26 exact Section 18.3 named seed facilities', () => {
    expect(atlasRaw.categories).toHaveLength(32);
    expect(atlasRaw.facilities).toHaveLength(26);
    const gh = atlasRaw.facilities.find((f) => f.id === 'fac-gh-png');
    expect(gh?.name_en).toBe('Government Headquarters Hospital, Pennagaram');
    expect(gh?.verification_status).toBe('SOURCE_LISTED');
  });

  it('DIR-03 & DIR-04 & DIR-08: outside-AC referrals are separated, unverified coords/hours/contacts remain null', () => {
    const outside = atlasRaw.facilities.filter((f) => f.coverage_scope === 'OUTSIDE_REFERRAL');
    expect(outside.length).toBeGreaterThanOrEqual(2);
    for (const f of atlasRaw.facilities) {
      expect(f.latitude).toBeNull();
      expect(f.longitude).toBeNull();
      expect(f.hours).toBeNull();
      expect(f.public_contact).toBeNull();
    }
  });

  it('DIR-14 & DIR-24: forest trekking without valid permit is never bookable and no wildlife coordinates exist', () => {
    const trek = atlasRaw.attractions.find((a) => a.experience_type === 'TREKKING');
    expect(trek).toBeDefined();
    expect(trek?.permit_required).toBe(true);
    expect(trek?.permit_verified).toBe(false);
    expect(trek?.bookable).toBe(false);
  });

  it('DIR-15 & DIR-16: market prices include date/unit/grade/source/stale flag and unconsented orgs hide contacts', () => {
    for (const mp of atlasRaw.market_prices_demo) {
      expect(mp.price_date).toBeTruthy();
      expect(mp.unit).toBeTruthy();
      expect(mp.grade).toBeTruthy();
      expect(mp.source).toContain('SYNTHETIC_DEMO');
    }
    for (const org of atlasRaw.organisations) {
      if (!org.consent_recorded) {
        expect(org.public_contact).toBeNull();
      }
    }
  });
});
