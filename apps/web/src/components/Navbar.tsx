import { useState } from 'react';
import {
  BarChart3,
  Bot,
  Building2,
  ClipboardCheck,
  Compass,
  FolderKanban,
  Globe,
  Home,
  LayoutDashboard,
  MapPin,
  MoreHorizontal,
  PhoneCall,
  Search,
  ShieldCheck,
  Sprout,
  Trees,
  WifiOff,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { PortalMode } from '../types/domain';

const NAV_ITEMS: Array<{ id: PortalMode; labelTa: string; labelEn: string; icon: typeof Home }> = [
  { id: 'citizen', labelTa: 'மக்கள்', labelEn: 'Citizen', icon: Home },
  { id: 'atlas', labelTa: 'அட்லஸ்', labelEn: 'Digital Atlas', icon: Compass },
  { id: 'mla', labelTa: 'MLA மையம்', labelEn: 'MLA Command', icon: LayoutDashboard },
  { id: 'officials', labelTa: 'அதிகாரிகள்', labelEn: 'Officials', icon: PhoneCall },
  { id: 'authority', labelTa: 'துறைகள்', labelEn: 'Authority', icon: ClipboardCheck },
  { id: 'resources', labelTa: 'வள ஆய்வு', labelEn: 'Coverage', icon: BarChart3 },
  { id: 'tourism', labelTa: 'சுற்றுலா', labelEn: 'Tourism', icon: Trees },
  { id: 'livelihood', labelTa: 'விவசாயம்/SHG', labelEn: 'Agri & SHG', icon: Sprout },
  { id: 'projects', labelTa: 'நிதி & பணி', labelEn: 'Projects', icon: FolderKanban },
  { id: 'village360', labelTa: 'கிராமம் 360', labelEn: 'Village 360', icon: MapPin },
  { id: 'public', labelTa: 'வெளிப்படை', labelEn: 'Public Works', icon: Globe },
  { id: 'askai', labelTa: 'தொகுதி AI', labelEn: 'Ask AI', icon: Bot },
  { id: 'admin', labelTa: 'நிர்வாகம்', labelEn: 'Admin/Audit', icon: ShieldCheck },
];

export function Navbar() {
  const { lang, setLang, portal, setPortal, setCmdKOpen, isOffline, offlineQueueCount } = useAppStore();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryMobile = NAV_ITEMS.slice(0, 4);
  const moreMobile = NAV_ITEMS.slice(4);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-rose-900/15 bg-white/95 backdrop-blur">
        {/* Synthetic Pilot Notice Strip */}
        <div className="bg-rose-950 px-3 py-1 text-center text-[11px] font-medium text-amber-200">
          {lang === 'ta'
            ? 'பென்னாகரம் (058) முன்னோடி தளம் · மாதிரித் தரவு · அரசு இணையதளம் அல்ல'
            : 'Pennagaram (AC 058) Pilot Preview · Synthetic Demo Data · Proposed Governance Platform'}
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-900 text-amber-300 shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm sm:text-base font-bold text-slate-900">
                  {lang === 'ta' ? 'நம்ம தொகுதி MLA' : 'Namma Thoguthi MLA'}
                </span>
                <span className="hidden xs:inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-rose-950 border border-amber-300">
                  058
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-500">
                {lang === 'ta' ? 'பென்னாகரம் · தருமபுரி' : 'Pennagaram · Dharmapuri'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOffline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900">
                <WifiOff className="h-3 w-3" /> {offlineQueueCount}
              </span>
            )}

            {/* Quick-find Official button visible on BOTH mobile & desktop */}
            <button
              type="button"
              onClick={() => setCmdKOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-900 hover:bg-rose-100 transition cursor-pointer"
              aria-label="Find Government Official"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{lang === 'ta' ? 'அதிகாரி தேடல்' : 'Find Official'}</span>
              <kbd className="hidden md:inline rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-500 border border-rose-200">
                ⌘K
              </kbd>
            </button>

            {/* Tamil / English Toggle */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('ta')}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${
                  lang === 'ta' ? 'bg-rose-900 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                தமிழ்
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${
                  lang === 'en' ? 'bg-rose-900 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Strip */}
        <nav className="hidden md:block border-t border-slate-100 bg-slate-50/90">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = portal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPortal(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-rose-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-rose-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{lang === 'ta' ? item.labelTa : item.labelEn}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile Bottom App Navigation Bar (360px+ touch-first) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryMobile.map((item) => {
            const Icon = item.icon;
            const active = portal === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPortal(item.id);
                  setMoreOpen(false);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                  active ? 'text-rose-900 bg-rose-50/70' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-[68px]">{lang === 'ta' ? item.labelTa : item.labelEn}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
              moreOpen || moreMobile.some((m) => m.id === portal) ? 'text-rose-900 bg-rose-50/70' : 'text-slate-500'
            }`}
          >
            {moreOpen ? <X className="h-5 w-5" /> : <MoreHorizontal className="h-5 w-5" />}
            <span>{lang === 'ta' ? 'மேலும்' : 'More'}</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="fixed bottom-16 inset-x-0 rounded-t-2xl bg-white p-4 shadow-2xl border-t border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-bold text-slate-500 mb-3">
              {lang === 'ta' ? 'கூடுதல் தொகுதிகள்' : 'More Governance Modules'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {moreMobile.map((item) => {
                const Icon = item.icon;
                const active = portal === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPortal(item.id);
                      setMoreOpen(false);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-bold ${
                      active
                        ? 'border-rose-900 bg-rose-50 text-rose-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-center leading-tight">{lang === 'ta' ? item.labelTa : item.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
