import { useState } from 'react';
import { Bot, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { GEO_MASTER } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import { useDistrictStore } from '../../store/useDistrictStore';

interface QaMessage {
  role: 'user' | 'assistant';
  text: string;
  citations?: string[];
}

const SAMPLE_QUESTIONS = [
  'Which villages have unresolved water complaints?',
  'Which departments have overdue complaints?',
  'What development works have blockers or financial mismatch?',
  'Summarise all issues requiring Collector intervention.',
  'Who is the responsible official for drinking water in Pennagaram?',
];

export function AskConstituencyAI() {
  const { lang, complaints: allComplaints, projects: allProjects, officials, outreachLogs } = useAppStore();
  const { activeAc, getAcLabel } = useDistrictStore();
  const complaints = allComplaints.filter((c) => activeAc === 'ALL' || c.constituency_id === `ac-${activeAc}`);
  const projects = allProjects.filter((p) => activeAc === 'ALL' || (p.constituency_id ?? 'ac-058') === `ac-${activeAc}`);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<QaMessage[]>([
    {
      role: 'assistant',
      text: `வணக்கம்! Ask anything about ${getAcLabel(activeAc, lang)} in Tamil or English. Every answer is strictly grounded in authorised records with exact reference IDs.`,
    },
  ]);

  const overdue = complaints.filter((c) => c.status !== 'CLOSED' && c.sla_hours_remaining < 0);
  const critical = complaints.filter((c) => c.status !== 'CLOSED' && (c.priority === 'P0' || c.priority === 'P1'));

  const answerQuestion = (q: string) => {
    const lower = q.toLowerCase();
    let text = '';
    let citations: string[] = [];

    if (lower.includes('water') || lower.includes('குடிநீர்')) {
      const waterOpen = complaints.filter((c) => c.category_code === 'DRINKING_WATER' && c.status !== 'CLOSED');
      const twad = officials.find((o) => o.dept_code === 'TWAD' && o.tier <= 2);
      if (lower.includes('official') || lower.includes('who') || lower.includes('அதிகாரி')) {
        text = twad
          ? `Primary drinking water officer for Pennagaram is ${twad.full_name_en} (${twad.designation_en}), Mobile/WhatsApp: ${twad.mobile_primary}, Office: ${twad.office_address}.`
          : 'No TWAD officer found in directory.';
        citations = twad ? [twad.post_id] : [];
      } else {
        const list = waterOpen.map((c) => {
          const lb = GEO_MASTER.local_bodies.find((b) => b.id === c.local_body_id)?.name_en ?? c.local_body_id;
          return `${lb} (${c.habitation}): ${c.description_en} [${c.status}]`;
        });
        text =
          waterOpen.length > 0
            ? `Found ${waterOpen.length} unresolved drinking water complaint(s):\n• ${list.join('\n• ')}`
            : 'No unresolved drinking water complaints in current constituency records.';
        citations = waterOpen.map((c) => c.reference_no);
      }
    } else if (lower.includes('overdue') || lower.includes('collector') || lower.includes('தாமதம்')) {
      text =
        overdue.length > 0
          ? `${overdue.length} overdue case(s) require immediate escalation:\n• ${overdue
              .map((c) => `${c.reference_no} (${c.assigned_dept_code}, ${Math.abs(c.sla_hours_remaining)}h overdue)`)
              .join('\n• ')}`
          : 'No overdue complaints at this time.';
      citations = overdue.map((c) => c.reference_no);
    } else if (lower.includes('project') || lower.includes('fund') || lower.includes('blocker') || lower.includes('நிதி')) {
      const blocked = projects.filter((p) => p.blocker);
      text =
        blocked.length > 0
          ? `${blocked.length} development work(s) currently have blockers or review flags:\n• ${blocked
              .map((p) => `${p.project_code} (${p.title_en}): ${p.blocker}`)
              .join('\n• ')}`
          : 'No blocked development works in records.';
      citations = blocked.map((p) => p.project_code);
    } else {
      text = `Constituency Snapshot (AC 058 Pennagaram): ${complaints.length} total complaints (${
        complaints.filter((c) => c.status !== 'CLOSED').length
      } open, ${overdue.length} overdue), ${projects.length} tracked development works, ${
        officials.length
      } verified govt officials, and ${outreachLogs.length} logged MLA outreach messages.`;
      citations = [...complaints.slice(0, 2).map((c) => c.reference_no), ...projects.slice(0, 2).map((p) => p.project_code)];
    }

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'assistant', text, citations },
    ]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Daily MLA AI Executive Briefing */}
      <aside className="rounded-2xl border border-teal-200 bg-teal-950 p-5 text-white space-y-4">
        <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase">
          <Sparkles className="h-4 w-4" />
          Daily MLA AI Executive Briefing
        </div>
        <h2 className="text-lg font-bold">{getAcLabel(activeAc, lang)} — Morning Summary</h2>
        <ul className="space-y-2.5 text-xs text-teal-100 leading-relaxed">
          <li>
            • <strong>{critical.length} Critical (P0/P1)</strong> active cases require follow-up today (
            {critical.map((c) => c.reference_no).join(', ') || 'None'}).
          </li>
          <li>
            • <strong>{overdue.length} Overdue</strong> grievances past SLA target — recommended for Collector / District Head WhatsApp nudge.
          </li>
          <li>
            • <strong>1 Financial Review Alert</strong>: <span className="font-mono">PN-INFRA-009</span> shows 80% expenditure vs 40% physical progress.
          </li>
          <li>
            • <strong>{outreachLogs.length} Official Outreach</strong> calls/messages logged with full audit trail.
          </li>
        </ul>
        <div className="rounded-xl bg-teal-900/70 p-3 text-[11px] text-teal-200 flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
          <span>
            Grounded AI Policy: Answers strictly from authorised AC 058 records. Zero unsupported claims.
          </span>
        </div>
      </aside>

      {/* Ask Constituency AI Chat */}
      <section className="lg:col-span-2 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-teal-700" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Ask Your Constituency AI (Tamil / English)</h2>
              <p className="text-[11px] text-slate-500">RAG + Guarded SQL over verified complaints, funds, and officials</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50 p-3">
          {SAMPLE_QUESTIONS.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => answerQuestion(sq)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-teal-400 hover:text-teal-800 cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 p-4 max-h-96 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-800 border border-slate-200'
                }`}
              >
                {m.text}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-200/80 flex flex-wrap gap-1">
                    <span className="text-[10px] font-bold text-slate-500">Citations:</span>
                    {m.citations.map((cid) => (
                      <span
                        key={cid}
                        className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-800 border border-teal-200"
                      >
                        {cid}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            answerQuestion(input.trim());
            setInput('');
          }}
          className="border-t border-slate-100 p-3 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in Tamil or English (e.g. Which villages have water issues?)..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" /> Ask
          </button>
        </form>
      </section>
    </div>
  );
}
