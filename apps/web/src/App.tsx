import { Navbar } from './components/Navbar';
import { CitizenPortal } from './features/citizen/CitizenPortal';
import { AppProvider, useAppStore } from './store/useAppStore';

function Shell() {
  const { portal } = useAppStore();
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">
        {portal === 'citizen' ? (
          <CitizenPortal />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Module <strong>{portal}</strong> loading in next phase...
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
