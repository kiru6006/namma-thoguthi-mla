import { Navbar } from './components/Navbar';
import { AuthorityPortal } from './features/authority/AuthorityPortal';
import { CitizenPortal } from './features/citizen/CitizenPortal';
import { MlaCommandCentre } from './features/mla-command/MlaCommandCentre';
import { OfficialCommandPalette } from './features/officials/OfficialCommandPalette';
import { OfficialsDirectory } from './features/officials/OfficialsDirectory';
import { ProjectsFundsModule } from './features/projects-funds/ProjectsFundsModule';
import { AppProvider, useAppStore } from './store/useAppStore';

function Shell() {
  const { portal } = useAppStore();
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <OfficialCommandPalette />
      <main className="mx-auto max-w-7xl px-4 py-6">
        {portal === 'citizen' && <CitizenPortal />}
        {portal === 'mla' && <MlaCommandCentre />}
        {portal === 'officials' && <OfficialsDirectory />}
        {portal === 'authority' && <AuthorityPortal />}
        {portal === 'projects' && <ProjectsFundsModule />}
        {!['citizen', 'mla', 'officials', 'authority', 'projects'].includes(portal) && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Module <strong>{portal}</strong> coming in next phase...
          </div>
        )}
      </main>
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
