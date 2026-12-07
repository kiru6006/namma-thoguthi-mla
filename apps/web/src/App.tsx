import { GEO_MASTER, CATEGORIES, DEPARTMENTS, INITIAL_OFFICIALS } from './data/seed';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold text-teal-800">மக்கள் இணைப்பு | Makkal Connect</h1>
        <p className="mt-2 text-slate-600">
          Phase 0 Scaffold — Pennagaram (058) Master Data Loaded: {GEO_MASTER.local_bodies.length} Local Bodies,{' '}
          {CATEGORIES.length} Categories, {DEPARTMENTS.length} Departments, {INITIAL_OFFICIALS.length} Officials.
        </p>
      </div>
    </div>
  );
}
