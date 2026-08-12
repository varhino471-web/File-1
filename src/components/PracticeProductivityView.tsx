import React, { useState, useMemo } from 'react';
import { WorkLog, User, Practice } from '../types';
import { 
  Building2, 
  Calendar, 
  Users, 
  TrendingUp, 
  BarChart3, 
  PieChart as PieIcon, 
  Printer, 
  CheckCircle2, 
  ShieldAlert,
  FileSpreadsheet
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';

interface PracticeProductivityViewProps {
  logs: WorkLog[];
  users: User[];
  practices: Practice[];
}

const COLOR_PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const PracticeProductivityView: React.FC<PracticeProductivityViewProps> = ({
  logs,
  users,
  practices
}) => {
  const activePractices = practices.filter(p => p.active);
  const usersMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);

  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedPracticeId, setSelectedPracticeId] = useState<string>(activePractices[0]?.id || '');
  const [dateMode, setDateMode] = useState<'single' | 'range' | 'all'>('single');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const selectedPractice = practices.find(p => p.id === selectedPracticeId);

  // Filter logs for practice & date
  const practiceLogs = useMemo(() => {
    if (!selectedPracticeId) return [];

    return logs.filter(log => {
      if (log.practiceId !== selectedPracticeId) return false;

      if (dateMode === 'single') {
        if (selectedDate && log.date !== selectedDate) return false;
      } else if (dateMode === 'range') {
        if (startDate && log.date < startDate) return false;
        if (endDate && log.date > endDate) return false;
      }

      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, selectedPracticeId, dateMode, selectedDate, startDate, endDate]);

  // Compute Practice Metrics Summary
  const summary = useMemo(() => {
    let coded = 0;
    let bills = 0;
    let denialsRev = 0;
    let denialsMgd = 0;
    let queries = 0;
    let others = 0;
    const coderIdsSet = new Set<string>();

    practiceLogs.forEach(log => {
      coded += Number(log.numCoded) || 0;
      bills += Number(log.numBillsReviewed) || 0;
      denialsRev += Number(log.numDenialsReviewed) || 0;
      denialsMgd += Number(log.numDenialsManaged) || 0;
      queries += Number(log.numQueriesSolved) || 0;
      others += Number(log.others) || 0;
      if (log.userId) coderIdsSet.add(log.userId);
    });

    const totalUnits = coded + bills + denialsRev + denialsMgd + queries + others;
    const denialEff = denialsRev > 0 ? Math.round((denialsMgd / denialsRev) * 100) : 100;

    return { 
      coded, 
      bills, 
      denialsRev, 
      denialsMgd, 
      queries, 
      others, 
      totalUnits, 
      denialEff, 
      codersCount: coderIdsSet.size,
      logCount: practiceLogs.length 
    };
  }, [practiceLogs]);

  // Coder Contribution Breakdown for this Practice
  const coderBreakdownData = useMemo(() => {
    const cMap = new Map<string, { coded: number; denialsMgd: number; total: number }>();

    practiceLogs.forEach(log => {
      const uName = usersMap.get(log.userId)?.name || 'Unknown Coder';
      const current = cMap.get(uName) || { coded: 0, denialsMgd: 0, total: 0 };
      const units = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);

      cMap.set(uName, {
        coded: current.coded + (log.numCoded || 0),
        denialsMgd: current.denialsMgd + (log.numDenialsManaged || 0),
        total: current.total + units,
      });
    });

    return Array.from(cMap.entries()).map(([name, data]) => ({ name, ...data }));
  }, [practiceLogs, usersMap]);

  // Work Type Donut Data
  const workTypeDonut = [
    { name: 'Coded', value: summary.coded },
    { name: 'Bills Reviewed', value: summary.bills },
    { name: 'Denials Reviewed', value: summary.denialsRev },
    { name: 'Denials Managed', value: summary.denialsMgd },
    { name: 'Queries Solved', value: summary.queries },
    { name: 'Others', value: summary.others },
  ].filter(d => d.value > 0);

  // Daily Trend Data
  const dailyTrend = useMemo(() => {
    const dMap = new Map<string, number>();

    practiceLogs.forEach(log => {
      const d = log.date;
      const units = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);
      dMap.set(d, (dMap.get(d) || 0) + units);
    });

    return Array.from(dMap.entries())
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [practiceLogs]);

  const handleQuickPreset = (preset: 'today' | 'yesterday' | 'last7' | 'all') => {
    const today = new Date();
    if (preset === 'today') {
      setDateMode('single');
      setSelectedDate(today.toISOString().split('T')[0]);
    } else if (preset === 'yesterday') {
      setDateMode('single');
      const yest = new Date(today);
      yest.setDate(today.getDate() - 1);
      setSelectedDate(yest.toISOString().split('T')[0]);
    } else if (preset === 'last7') {
      setDateMode('range');
      const start = new Date(today);
      start.setDate(today.getDate() - 7);
      setStartDate(start.toISOString().split('T')[0]);
      setEndDate(today.toISOString().split('T')[0]);
    } else if (preset === 'all') {
      setDateMode('all');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header & Practice Selector */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> Practice Productivity Inspector
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Medical Practice Workload & Output Audit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Analyze coding metrics, billing reviews, and denial resolution efficiency for any Rhino MD clinical practice on any date.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors self-start md:self-auto"
          >
            <Printer className="w-4 h-4 text-cyan-400" /> Print Practice Report
          </button>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          
          {/* Practice Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Select Practice Name <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedPracticeId}
              onChange={(e) => setSelectedPracticeId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {activePractices.map(p => (
                <option key={p.id} value={p.id}>{p.name} {p.category ? `(${p.category})` : ''}</option>
              ))}
            </select>
          </div>

          {/* Date Mode Toggle */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Date Mode
            </label>
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setDateMode('single')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'single' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Specific Date
              </button>
              <button
                type="button"
                onClick={() => setDateMode('range')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'range' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Date Range
              </button>
              <button
                type="button"
                onClick={() => setDateMode('all')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'all' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                All History
              </button>
            </div>
          </div>

          {/* Date Picker Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {dateMode === 'single' ? 'Target Date' : (dateMode === 'range' ? 'Select Range' : 'History View')}
            </label>

            {dateMode === 'single' && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100"
              />
            )}

            {dateMode === 'range' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-1/2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-2 text-xs font-medium"
                />
                <span className="text-slate-400 text-xs">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-1/2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-2 text-xs font-medium"
                />
              </div>
            )}

            {dateMode === 'all' && (
              <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs text-slate-500 font-medium">
                Viewing full accumulated logs for {selectedPractice?.name}
              </div>
            )}
          </div>

        </div>

        {/* Quick Presets Strip */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-400 font-semibold">Quick Filter:</span>
          <button onClick={() => handleQuickPreset('today')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Today</button>
          <button onClick={() => handleQuickPreset('yesterday')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Yesterday</button>
          <button onClick={() => handleQuickPreset('last7')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Last 7 Days</button>
          <button onClick={() => handleQuickPreset('all')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">All Time</button>
        </div>

      </div>

      {/* Practice Header Banner Card */}
      {selectedPractice && (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 p-6 rounded-2xl text-white shadow-lg border border-indigo-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold">{selectedPractice.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  {selectedPractice.category || 'Clinical Practice'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Date Target: {dateMode === 'single' ? (selectedDate || 'Today') : (dateMode === 'range' ? `${startDate || 'Start'} to ${endDate || 'End'}` : 'All Time History')}
              </p>
              <div className="flex items-center gap-3 text-xs text-slate-300 mt-2">
                <span>Assigned Coders Active: <strong className="text-white">{summary.codersCount}</strong></span>
                <span>•</span>
                <span>Entries Logged: <strong className="text-white">{summary.logCount}</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center min-w-[200px]">
            <div className="text-xs text-indigo-200 font-semibold uppercase">Practice Total Output</div>
            <div className="text-3xl font-black text-cyan-300 mt-1">{summary.totalUnits} <span className="text-xs font-normal text-white">units</span></div>
            <div className="text-xs text-emerald-400 font-bold mt-1">
              Denials Solved Rate: {summary.denialEff}%
            </div>
          </div>
        </div>
      )}

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">1. Coded</span>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{summary.coded}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Encounters</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">2. Bills Reviewed</span>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{summary.bills}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Audited Bills</span>
        </div>

        <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase block">3. Denials Reviewed</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{summary.denialsRev}</div>
          <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5 block">From Billing Dept</span>
        </div>

        <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase block">4. Denials Managed</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{summary.denialsMgd}</div>
          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5 block">Solved ({summary.denialEff}%)</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">5. Queries Solved</span>
          <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{summary.queries}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Resolved</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">6. Others</span>
          <div className="text-2xl font-extrabold text-slate-700 dark:text-slate-300 mt-1">{summary.others}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Misc</span>
        </div>
      </div>

      {/* Graphical Presentation Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Coder Contribution Bar Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-500" /> Coder Productivity Contribution for {selectedPractice?.name}
          </h3>

          <div className="h-64 w-full">
            {coderBreakdownData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No coder entries found for this practice on selected date.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={coderBreakdownData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                  <Bar dataKey="total" fill="#6366f1" name="Total Units" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="coded" fill="#3b82f6" name="Coded" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="denialsMgd" fill="#10b981" name="Denials Solved" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Work Distribution Donut */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-emerald-500" /> Work Type Composition for {selectedPractice?.name}
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            {workTypeDonut.length === 0 ? (
              <div className="text-xs text-slate-400">No data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workTypeDonut}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {workTypeDonut.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Practice Log Items Table */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Sign-Off Log Entries for {selectedPractice?.name} ({practiceLogs.length} Records)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Coder Name</th>
                <th className="py-2.5 px-3 text-center text-blue-600">Coded</th>
                <th className="py-2.5 px-3 text-center text-indigo-600">Bills Rev</th>
                <th className="py-2.5 px-3 text-center text-amber-600">Denials Rev</th>
                <th className="py-2.5 px-3 text-center text-emerald-600">Denials Mgd</th>
                <th className="py-2.5 px-3 text-center text-purple-600">Queries</th>
                <th className="py-2.5 px-3 text-center">Others</th>
                <th className="py-2.5 px-3 text-center font-bold">Total Units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {practiceLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-slate-400">
                    No sign-off records found for this practice on the selected date.
                  </td>
                </tr>
              ) : (
                practiceLogs.map(l => {
                  const uName = usersMap.get(l.userId)?.name || 'Unknown';
                  const total = (l.numCoded || 0) + (l.numBillsReviewed || 0) + (l.numDenialsReviewed || 0) + (l.numDenialsManaged || 0) + (l.numQueriesSolved || 0) + (l.others || 0);

                  return (
                    <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold">{l.date}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{uName}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-600">{l.numCoded}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-indigo-600">{l.numBillsReviewed}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-600">{l.numDenialsReviewed}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{l.numDenialsManaged}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-purple-600">{l.numQueriesSolved}</td>
                      <td className="py-2.5 px-3 text-center text-slate-500">{l.others}</td>
                      <td className="py-2.5 px-3 text-center font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800">{total}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
