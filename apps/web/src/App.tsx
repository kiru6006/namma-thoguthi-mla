import { Navbar } from './components/Navbar';
import { AskConstituencyAI } from './features/ask-ai/AskConstituencyAI';
import { AuthorityPortal } from './features/authority/AuthorityPortal';
import { CitizenPortal } from './features/citizen/CitizenPortal';
import { MlaCommandCentre } from './features/mla-command/MlaCommandCentre';
import { OfficialCommandPalette } from './features/officials/OfficialCommandPalette';
import { OfficialsDirectory } from './features/officials/OfficialsDirectory';
import { ProjectsFundsModule } from './features/projects-funds/ProjectsFundsModule';
import { Village360Module } from './features/village360/Village360Module';
import { AppProvider, useAppStore } from './store/useAppStore';

function Shell() {
  const { portal } = useAppStore();
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <OfficialCommandPalette />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {portal === 'citizen' && <CitizenPortal />}
        {portal === 'mla' && <MlaCommandCentre />}
        {portal === 'officials' && <OfficialsDirectory />}
        {portal === 'authority' && <AuthorityPortal />}
        {portal === 'projects' && <ProjectsFundsModule />}
        {portal === 'village360' && <Village360Module />}
        {portal === 'askai' && <AskConstituencyAI />}
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        மக்கள் இணைப்பு (Makkal Connect) · Pennagaram Assembly Constituency (058), Dharmapuri District · React 19 PWA + FastAPI
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
