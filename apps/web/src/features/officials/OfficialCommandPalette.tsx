import { useMemo, useState } from 'react';
import { MessageSquare, Phone, Search, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function OfficialCommandPalette() {
  const { cmdKOpen, setCmdKOpen, officials, dispatchOutreach, setPortal } = useAppStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return officials.slice(0, 8);
    return officials
      .filter(
        (o) =>
          o.full_name_en.toLowerCase().includes(q) ||
          o.designation_en.toLowerCase().includes(q) ||
          o.dept_code.toLowerCase().includes(q) ||
          o.jurisdiction_name.toLowerCase().includes(q) ||
          o.designation_ta.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [officials, query]);

  if (!cmdKOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 pt-16 p-4 backdrop-blur-xs"
      onClick={() => setCmdKOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Search className="h-5 w-5 text-teal-700" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Quick-find any Govt Official (e.g. BDO, Tahsildar, TWAD, TANGEDCO, Health, Police)..."
            className="w-full text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCmdKOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
          {results.map((off) => (
            <div key={off.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {off.dept_code}
                  </span>
                  <span className="text-sm font-bold text-slate-900">{off.designation_en}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {off.full_name_en} · {off.jurisdiction_name} · <span className="font-mono">{off.mobile_primary}</span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`tel:${off.mobile_primary}`}
                  onClick={() =>
                    dispatchOutreach({
                      officer_id: off.id,
                      channel: 'CALL',
                      message_snapshot: `Quick call via Cmd+K to ${off.designation_en}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
                <a
                  href={`https://wa.me/${off.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Urgent message from Pennagaram MLA Office regarding ${off.jurisdiction_name}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    dispatchOutreach({
                      officer_id: off.id,
                      channel: 'WHATSAPP',
                      message_snapshot: `Quick WhatsApp via Cmd+K to ${off.designation_en}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-green-700"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>Showing {results.length} of {officials.length} verified officials</span>
          <button
            type="button"
            onClick={() => {
              setCmdKOpen(false);
              setPortal('officials');
            }}
            className="font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            Open Full Officials Directory →
          </button>
        </div>
      </div>
    </div>
  );
}
