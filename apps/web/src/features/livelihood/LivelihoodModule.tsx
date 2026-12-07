import { AlertCircle, ExternalLink, ShieldCheck, Sprout, Users } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAtlasStore } from '../../store/useAtlasStore';

export function LivelihoodModule() {
  const { lang } = useAppStore();
  const { produceCatalog, marketPrices, organisations } = useAtlasStore();

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-r from-amber-900 via-amber-800 to-rose-950 p-4 sm:p-6 text-white shadow-xs">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase text-amber-200">
          <Sprout className="h-4 w-4" /> BRD v2.0 · Section 20 · Agriculture, Produce & Women Livelihood (SHG/FPO)
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold">
          {lang === 'ta' ? 'வேளாண் விளைபொருட்கள், சந்தை விலை & மகளிர் சுய உதவிக் குழுக்கள்' : 'Local Produce, Dated Market Prices & SHG/FPO Directory'}
        </h1>
        <p className="mt-1 text-xs text-amber-100">
          P0 directory & enquiry only. Never guarantees stock/prices. SHG/FPO contacts require explicit consent (DIR-16) and never expose private member debt or welfare data (DIR-17).
        </p>
      </section>

      {/* DIR-15: Dated Market Prices with Stale Warning */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-700" />
          Dated Market Prices — Synthetic Demo Preview (DIR-15)
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {marketPrices.map((mp) => (
            <div key={mp.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <strong className="text-sm text-slate-900">{mp.product}</strong>
                <div className="flex gap-1">
                  {mp.is_synthetic && (
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      SYNTHETIC DEMO
                    </span>
                  )}
                  {mp.is_stale && (
                    <span className="rounded bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                      STALE PRICE
                    </span>
                  )}
                </div>
              </div>
              <p className="text-slate-600">{mp.market} · Grade: {mp.grade} · Unit: {mp.unit}</p>
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-2.5 border border-slate-200">
                <div><span className="text-[10px] text-slate-400 block">Min</span><strong>₹{mp.min_inr}</strong></div>
                <div><span className="text-[10px] text-slate-400 block">Modal</span><strong className="text-emerald-700">₹{mp.modal_inr}</strong></div>
                <div><span className="text-[10px] text-slate-400 block">Max</span><strong>₹{mp.max_inr}</strong></div>
              </div>
              <p className="text-[11px] text-slate-500">
                Date: <strong>{mp.price_date}</strong> · Source: {mp.source}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Candidate Produce Taxonomy */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Constituency Produce Taxonomy (Candidate / Dept Source)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {produceCatalog.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-slate-900">{p.category}</strong>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                  {p.data_status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-slate-700">{lang === 'ta' ? p.items_ta : p.items_en}</p>
              <a href={p.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-900 underline">
                Department Source <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* DIR-16 & DIR-17: Consented Women SHG & FPO Organisations */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-4 w-4 text-rose-900" />
          Women SHGs (மகளிர் சுய உதவிக் குழு) & Farmer Producer Organisations (FPO)
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {organisations.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-900">{o.org_type}</span>
                <span className="text-[10px] font-bold text-slate-500">{o.verification_status}</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{lang === 'ta' ? o.name_ta : o.name_en}</p>
              <p className="text-slate-600">Sector: {o.sector}</p>
              <p className="text-slate-500 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Public Contact: {o.consent_recorded && o.public_contact ? o.public_contact : 'Hidden pending explicit organisation consent (DIR-16)'}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
