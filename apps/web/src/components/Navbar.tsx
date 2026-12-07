import {
  Bot,
  Building2,
  ClipboardCheck,
  FolderKanban,
  Home,
  LayoutDashboard,
  MapPin,
  PhoneCall,
  Search,
  WifiOff,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { PortalMode } from '../types/domain';

const NAV_ITEMS: Array<{ id: PortalMode; labelTa: string; labelEn: string; icon: typeof Home }> = [
  { id: 'citizen', labelTa: 'மக்கள் சேவை', labelEn: 'Citizen Portal', icon: Home },
  { id: 'mla', labelTa: 'MLA கட்டுப்பாடு', labelEn: 'MLA Command', icon: LayoutDashboard },
  { id: 'officials', labelTa: 'அதிகாரிகள் பட்டியல்', labelEn: 'Officials Directory', icon: PhoneCall },
  { id: 'authority', labelTa: 'துறை அலுவலர்', labelEn: 'Authority Portal', icon: ClipboardCheck },
  { id: 'projects', labelTa: 'நிதி & திட்டங்கள்', labelEn: 'Projects & Funds', icon: FolderKanban },
  { id: 'village360', labelTa: 'கிராமம் 360°', labelEn: 'Village 360°', icon: MapPin },
  { id: 'askai', labelTa: 'தொகுதி AI', labelEn: 'Ask AI', icon: Bot },
];

export function Navbar() {
  const { lang, setLang, portal, setPortal, setCmdKOpen, isOffline, offlineQueueCount } = useAppStore();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-900">
                {lang === 'ta' ? 'மக்கள் இணைப்பு' : 'Makkal Connect'}
              </span>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800 border border-teal-200">
                AC 058 · {lang === 'ta' ? 'பென்னாகரம்' : 'Pennagaram'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {lang === 'ta'
                ? 'தருமபுரி மாவட்டம் · டிஜிட்டல் ஆளுமைத் தளம்'
                : 'Dharmapuri District · MLA Digital Governance Platform'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isOffline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
              <WifiOff className="h-3.5 w-3.5" />
              Offline ({offlineQueueCount})
            </span>
          )}

          <button
            type="button"
            onClick={() => setCmdKOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-teal-400 hover:text-teal-800 transition cursor-pointer"
            title="Quick-find any Govt Official (Cmd+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'அதிகாரி தேடல்' : 'Find Official'}</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 border border-slate-200">
              ⌘K
            </kbd>
          </button>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang('ta')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                lang === 'ta' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                lang === 'en' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      <nav className="border-t border-slate-100 bg-slate-50/80">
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
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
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
  );
}
