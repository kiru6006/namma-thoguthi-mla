import { lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { CitizenPortal } from './features/citizen/CitizenPortal';
import { OfficialCommandPalette } from './features/officials/OfficialCommandPalette';
import { AppProvider, useAppStore } from './store/useAppStore';
import { AtlasProvider } from './store/useAtlasStore';
import { DistrictProvider, useDistrictStore } from './store/useDistrictStore';

const DigitalAtlasDirectory = lazy(() =>
  import('./features/directory/DigitalAtlasDirectory').then((m) => ({ default: m.DigitalAtlasDirectory }))
);
const MlaCommandCentre = lazy(() =>
  import('./features/mla-command/MlaCommandCentre').then((m) => ({ default: m.MlaCommandCentre }))
);
const OfficialsDirectory = lazy(() =>
  import('./features/officials/OfficialsDirectory').then((m) => ({ default: m.OfficialsDirectory }))
);
const AuthorityPortal = lazy(() =>
  import('./features/authority/AuthorityPortal').then((m) => ({ default: m.AuthorityPortal }))
);
const ProjectsFundsModule = lazy(() =>
  import('./features/projects-funds/ProjectsFundsModule').then((m) => ({ default: m.ProjectsFundsModule }))
);
const Village360Module = lazy(() =>
  import('./features/village360/Village360Module').then((m) => ({ default: m.Village360Module }))
);
const AskConstituencyAI = lazy(() =>
  import('./features/ask-ai/AskConstituencyAI').then((m) => ({ default: m.AskConstituencyAI }))
);
const PublicTransparencyPortal = lazy(() =>
  import('./features/public-portal/PublicTransparencyPortal').then((m) => ({ default: m.PublicTransparencyPortal }))
);
const AdminAuditModule = lazy(() =>
  import('./features/admin/AdminAuditModule').then((m) => ({ default: m.AdminAuditModule }))
);
const ResourceIntelligenceModule = lazy(() =>
  import('./features/resource-intelligence/ResourceIntelligenceModule').then((m) => ({
    default: m.ResourceIntelligenceModule,
  }))
);
const TourismModule = lazy(() =>
  import('./features/tourism/TourismModule').then((m) => ({ default: m.TourismModule }))
);
const LivelihoodModule = lazy(() =>
  import('./features/livelihood/LivelihoodModule').then((m) => ({ default: m.LivelihoodModule }))
);

function Shell() {
  const { portal } = useAppStore();
  const { contextVersion } = useDistrictStore();
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      <Navbar />
      <OfficialCommandPalette />
      {/* key={contextVersion} ensures RBAC-03 stale filter/cache clear on role or AC switch */}
      <main key={contextVersion} className="mx-auto w-full max-w-7xl flex-1 px-3 sm:px-4 py-4 sm:py-6 pb-24 md:pb-8">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading module...
            </div>
          }
        >
          {portal === 'citizen' && <CitizenPortal />}
          {portal === 'atlas' && <DigitalAtlasDirectory />}
          {portal === 'mla' && <MlaCommandCentre />}
          {portal === 'officials' && <OfficialsDirectory />}
          {portal === 'authority' && <AuthorityPortal />}
          {portal === 'projects' && <ProjectsFundsModule />}
          {portal === 'village360' && <Village360Module />}
          {portal === 'askai' && <AskConstituencyAI />}
          {portal === 'public' && <PublicTransparencyPortal />}
          {portal === 'admin' && <AdminAuditModule />}
          {portal === 'resources' && <ResourceIntelligenceModule />}
          {portal === 'tourism' && <TourismModule />}
          {portal === 'livelihood' && <LivelihoodModule />}
        </Suspense>
      </main>
      <footer className="hidden md:block border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        நம்ம தொகுதி MLA (Namma Thoguthi MLA) · Pennagaram Assembly Constituency (058), Dharmapuri District · React 19 PWA + FastAPI
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <DistrictProvider>
      <AppProvider>
        <AtlasProvider>
          <Shell />
        </AtlasProvider>
      </AppProvider>
    </DistrictProvider>
  );
}
