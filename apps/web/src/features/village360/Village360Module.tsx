import { useState } from 'react';
import { Building, MapPin, Phone, QrCode, Wrench } from 'lucide-react';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';

export function Village360Module() {
  const { lang, complaints, projects, assets, officials } = useAppStore();
  const [selectedId, setSelectedId] = useState<string>('lb-gp-koothapadi');

  const lb = GEO_MASTER.local_bodies.find((b) => b.id === selectedId) ?? GEO_MASTER.local_bodies[0];
  const block = GEO_MASTER.blocks.find((b) => b.id === lb.block_id);
  const lbComplaints = complaints.filter((c) => c.local_body_id === lb.id);
  const lbOpen = lbComplaints.filter((c) => c.status !== 'CLOSED');
  const lbProjects = projects.filter((p) => p.local_body_id === lb.id);
  const lbAssets = assets.filter((a) => a.local_body_id === lb.id);
  const totalSanctioned = lbProjects.reduce((s, p) => s + p.sanctioned_lakhs, 0);

  const keyOfficial =
    lb.body_type === 'TOWN_PANCHAYAT'
      ? officials.find((o) => o.dept_code === 'TOWN_PANCHAYAT' && o.jurisdiction_name.includes(lb.name_en.split(' ')[0]))
      : officials.find(
          (o) =>
            o.dept_code === 'DRDA' &&
            o.jurisdiction_level === 'BLOCK' &&
            (block ? o.jurisdiction_name.includes(block.name_en) : true)
        );

  const infraStatus = [
    {
      label: 'Drinking Water',
      status: lbOpen.some((c) => c.category_code === 'DRINKING_WATER') ? 'Requires Attention' : 'Operational',
      alert: lbOpen.some((c) => c.category_code === 'DRINKING_WATER'),
    },
    {
      label: 'Road Infrastructure',
      status: lbOpen.some((c) => c.category_code === 'ROADS') ? 'Development Pending' : 'Operational',
      alert: lbOpen.some((c) => c.category_code === 'ROADS'),
    },
    {
      label: 'Education & Schools',
      status: lbOpen.some((c) => c.category_code === 'EDUCATION') ? 'Repair Needed' : 'Operational',
      alert: lbOpen.some((c) => c.category_code === 'EDUCATION'),
    },
    {
      label: 'Healthcare Access',
      status: lbOpen.some((c) => c.category_code === 'HEALTHCARE') ? 'Assessment Needed' : 'Operational',
      alert: lbOpen.some((c) => c.category_code === 'HEALTHCARE'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Selector Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-xs font-bold uppercase text-teal-700">Village 360° Intelligence</span>
          <h1 className="text-xl font-bold text-slate-900">
            {lb.name_en} ({lb.name_ta})
          </h1>
          <p className="text-xs text-slate-500">
            LGD Code: {lb.lgd_code} · {lb.body_type.replace('_', ' ')} ·{' '}
            {block ? `${block.name_en} Block` : 'Urban Town Panchayat'} · GPS: {lb.lat.toFixed(4)}, {lb.lng.toFixed(4)}
          </p>
        </div>

        <select
          value={lb.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
        >
          {GEO_MASTER.local_bodies.map((item) => (
            <option key={item.id} value={item.id}>
              {lang === 'ta' ? `${item.name_ta} (${item.name_en})` : `${item.name_en} (${item.name_ta})`}
            </option>
          ))}
        </select>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Population</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{lb.population.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Households</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{lb.households.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Open Complaints</p>
          <p className="mt-1 text-xl font-bold text-rose-700">{lbOpen.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Development Works</p>
          <p className="mt-1 text-xl font-bold text-teal-700">{lbProjects.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Sanctioned Funds</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">₹{totalSanctioned.toFixed(1)} L</p>
        </div>
      </div>

      {/* Infrastructure Health + Nodal Official */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-teal-700" />
            Proactive Infrastructure Readiness & Habitations ({lb.habitations.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {infraStatus.map((s) => (
              <div
                key={s.label}
                className={`rounded-xl border p-3.5 ${
                  s.alert ? 'border-amber-300 bg-amber-50' : 'border-emerald-200 bg-emerald-50/60'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">{s.label}</p>
                <p className={`text-xs font-semibold mt-0.5 ${s.alert ? 'text-amber-900' : 'text-emerald-800'}`}>
                  {s.status}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {lb.habitations.map((h) => (
              <span key={h} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {h}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building className="h-4 w-4 text-teal-700" />
            Primary Local Body Official
          </h2>
          {keyOfficial ? (
            <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-xs">
              <p className="font-bold text-slate-900">{keyOfficial.designation_en}</p>
              <p className="text-teal-800 font-semibold">{keyOfficial.full_name_en}</p>
              <p className="text-slate-500">{keyOfficial.office_address}</p>
              <a
                href={`tel:${keyOfficial.mobile_primary}`}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 py-2 font-bold text-white hover:bg-teal-800"
              >
                <Phone className="h-3.5 w-3.5" />
                Call {keyOfficial.mobile_primary}
              </a>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Mapped to Block / District HQ.</p>
          )}
        </div>
      </div>

      {/* Public Asset Register with Asset QR Codes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-teal-700" />
          Public Asset Register & QR Codes ({lbAssets.length} in {lb.name_en})
        </h2>
        {lbAssets.length === 0 ? (
          <p className="text-xs text-slate-500">
            No tagged assets yet for {lb.name_en}. Select Koothapadi, Perumbalai, Chinnampalli, Pikkili, or Pennagaram TP to view seeded QR assets.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {lbAssets.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                <div>
                  <span className="font-mono text-xs font-bold text-teal-800">{a.asset_code}</span>
                  <h3 className="text-sm font-bold text-slate-900">{lang === 'ta' ? a.name_ta : a.name_en}</h3>
                  <p className="text-xs text-slate-500">
                    {a.asset_type} · Inspected: {a.last_inspected}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      a.condition === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : a.condition === 'NEEDS_REPAIR'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {a.condition}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                    <QrCode className="h-3.5 w-3.5" /> QR Ready
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
