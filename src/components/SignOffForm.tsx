import React, { useState } from 'react';
import { User, Practice, WorkLog } from '../types';
import { 
  FileCheck2, 
  PlusCircle, 
  CheckCircle2, 
  Building2, 
  User as UserIcon, 
  Calendar, 
  FileSpreadsheet, 
  Sparkles,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

interface SignOffFormProps {
  users: User[];
  practices: Practice[];
  onAddLog: (log: Omit<WorkLog, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onSuccessNavigate?: () => void;
}

export const SignOffForm: React.FC<SignOffFormProps> = ({
  users,
  practices,
  onAddLog,
  onSuccessNavigate
}) => {
  const activeUsers = users.filter(u => u.active);
  const activePractices = practices.filter(p => p.active);

  const todayStr = new Date().toISOString().split('T')[0];

  const [userId, setUserId] = useState<string>(activeUsers[0]?.id || '');
  const [practiceId, setPracticeId] = useState<string>(activePractices[0]?.id || '');
  const [date, setDate] = useState<string>(todayStr);

  const [numCoded, setNumCoded] = useState<number | ''>('');
  const [numBillsReviewed, setNumBillsReviewed] = useState<number | ''>('');
  const [numDenialsReviewed, setNumDenialsReviewed] = useState<number | ''>('');
  const [numDenialsManaged, setNumDenialsManaged] = useState<number | ''>('');
  const [numQueriesSolved, setNumQueriesSolved] = useState<number | ''>('');
  const [others, setOthers] = useState<number | ''>('');
  const [notes, setNotes] = useState<string>('');
  const [signedBy, setSignedBy] = useState<string>('Coder Self Sign-Off');

  const [submittedMessage, setSubmittedMessage] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Computed values
  const codedVal = Number(numCoded) || 0;
  const billsVal = Number(numBillsReviewed) || 0;
  const denialsRevVal = Number(numDenialsReviewed) || 0;
  const denialsMgdVal = Number(numDenialsManaged) || 0;
  const queriesVal = Number(numQueriesSolved) || 0;
  const othersVal = Number(others) || 0;

  const totalUnits = codedVal + billsVal + denialsRevVal + denialsMgdVal + queriesVal + othersVal;
  const denialResolutionRate = denialsRevVal > 0 
    ? Math.min(100, Math.round((denialsMgdVal / denialsRevVal) * 100))
    : 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!userId) {
      setErrorMsg('Please select a Coder / User.');
      return;
    }
    if (!practiceId) {
      setErrorMsg('Please select a Practice.');
      return;
    }
    if (!date) {
      setErrorMsg('Please select a Date.');
      return;
    }

    if (denialsMgdVal > denialsRevVal) {
      setErrorMsg('No. of Denials Managed cannot exceed No. of Denials Reviewed.');
      return;
    }

    onAddLog({
      date,
      userId,
      practiceId,
      numCoded: codedVal,
      numBillsReviewed: billsVal,
      numDenialsReviewed: denialsRevVal,
      numDenialsManaged: denialsMgdVal,
      numQueriesSolved: queriesVal,
      others: othersVal,
      notes: notes.trim() || undefined,
      status: 'Signed-off',
      signedBy: signedBy || 'Coding Team Sign-Off',
    });

    setSubmittedMessage(true);
    
    // Reset form counters
    setNumCoded('');
    setNumBillsReviewed('');
    setNumDenialsReviewed('');
    setNumDenialsManaged('');
    setNumQueriesSolved('');
    setOthers('');
    setNotes('');

    setTimeout(() => {
      setSubmittedMessage(false);
    }, 4000);
  };

  const handleZeroFill = () => {
    if (numCoded === '') setNumCoded(0);
    if (numBillsReviewed === '') setNumBillsReviewed(0);
    if (numDenialsReviewed === '') setNumDenialsReviewed(0);
    if (numDenialsManaged === '') setNumDenialsManaged(0);
    if (numQueriesSolved === '') setNumQueriesSolved(0);
    if (others === '') setOthers(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-950 p-6 rounded-2xl border border-slate-800 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Rhino MD Coding Operations
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Daily Productivity Sign-Off Sheet</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              Record daily coding output, bill reviews, denial resolution (sent from billing dept), and query metrics.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center min-w-[150px]">
            <div className="text-xs text-slate-300 font-medium">Live Total Productivity</div>
            <div className="text-3xl font-extrabold text-cyan-300 mt-0.5">{totalUnits} <span className="text-xs font-normal text-slate-300">units</span></div>
            <div className="text-[11px] text-emerald-400 font-medium mt-1">
              Denial Efficiency: {denialResolutionRate}%
            </div>
          </div>
        </div>
      </div>

      {submittedMessage && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 p-4 rounded-xl flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Sign-Off Saved Successfully!</p>
              <p className="text-xs opacity-90">The productivity record has been posted to the master logs.</p>
            </div>
          </div>
          {onSuccessNavigate && (
            <button
              onClick={onSuccessNavigate}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors"
            >
              View in Logs
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <p className="text-sm font-medium">{errorMsg}</p>
        </div>
      )}

      {/* Main Entry Card */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
        
        {/* Master Context Selection (Coder, Practice, Date) */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-blue-500" /> Coder & Practice Assignment
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* User Dropdown */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Coder / Team Member <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                >
                  {activeUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Practice Dropdown */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Practice Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={practiceId}
                  onChange={(e) => setPracticeId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                >
                  {activePractices.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Sign-Off Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  required
                />
              </div>
            </div>

          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Numeric Metrics Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Productivity Metrics Breakdown
            </h3>
            <button
              type="button"
              onClick={handleZeroFill}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Fill Empty with 0
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            
            {/* Metric 1: No. of Coded */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-blue-500/50 transition-colors">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                1. No. of Coded
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">Total charts/encounters coded</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={numCoded}
                onChange={(e) => setNumCoded(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-base font-bold text-blue-600 dark:text-blue-400 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Metric 2: No. of Bills Reviewed */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-indigo-500/50 transition-colors">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                2. No. of Bills Reviewed
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">Billing entries/claims audited</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={numBillsReviewed}
                onChange={(e) => setNumBillsReviewed(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-base font-bold text-indigo-600 dark:text-indigo-400 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* Metric 3: No. of Denials Reviewed */}
            <div className="bg-amber-500/5 dark:bg-amber-950/20 p-3.5 rounded-xl border border-amber-300/60 dark:border-amber-700/40">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-amber-900 dark:text-amber-200">
                  3. No. of Denials Reviewed
                </label>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-semibold">
                  From Billing
                </span>
              </div>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/70 mb-2">Denials sent by billing dept</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={numDenialsReviewed}
                onChange={(e) => setNumDenialsReviewed(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg px-3 py-2 text-base font-bold text-amber-600 dark:text-amber-400 focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            {/* Metric 4: No. of Denials Managed (Solved) */}
            <div className="bg-emerald-500/5 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-300/60 dark:border-emerald-700/40">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-emerald-900 dark:text-emerald-200">
                  4. No. of Denials Managed
                </label>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                  Solved
                </span>
              </div>
              <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/70 mb-2">Solved/rectified by coding team</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={numDenialsManaged}
                onChange={(e) => setNumDenialsManaged(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-lg px-3 py-2 text-base font-bold text-emerald-600 dark:text-emerald-400 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {/* Metric 5: No. of Queries Solved */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-purple-500/50 transition-colors">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                5. No. of Queries Solved
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">Physician/billing queries answered</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={numQueriesSolved}
                onChange={(e) => setNumQueriesSolved(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-base font-bold text-purple-600 dark:text-purple-400 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            {/* Metric 6: Others */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-slate-500/50 transition-colors">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                6. Others
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">Misc coding tasks/prior authorization</p>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={others}
                onChange={(e) => setOthers(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-base font-bold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-slate-500 outline-none"
              />
            </div>

          </div>
        </div>

        {/* Denial Management Note Explanation */}
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-xl p-3.5 flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-blue-900 dark:text-blue-200">
            <span className="font-bold">Denial Management Productivity Rule:</span> "Denials Reviewed" represents the number of denial tickets sent by the billing department. "Denials Managed" represents those resolved/rectified by the coding team. Resolution rate is calculated automatically.
          </div>
        </div>

        {/* Remarks & Sign-Off Author */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Remarks / Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Cleared pending backlog for Anchor Care. High complexity specialty codes handled."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Sign-Off Signature Line
            </label>
            <input
              type="text"
              value={signedBy}
              onChange={(e) => setSignedBy(e.target.value)}
              placeholder="e.g. Verified by Coder"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Auto-validated & logged to Rhino MD database
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setNumCoded('');
                setNumBillsReviewed('');
                setNumDenialsReviewed('');
                setNumDenialsManaged('');
                setNumQueriesSolved('');
                setOthers('');
                setNotes('');
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Clear Form
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-sm shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01]"
            >
              <FileCheck2 className="w-4 h-4" /> Submit & Sign Off Daily Log
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
