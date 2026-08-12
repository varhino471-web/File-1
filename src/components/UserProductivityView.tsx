import React, { useState, useMemo } from 'react';
import { WorkLog, User, Practice } from '../types';
import { 
  UserCheck, 
  Calendar, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  FileCheck2, 
  PieChart as PieIcon, 
  BarChart3, 
  Printer,
  Sparkles,
  ArrowRight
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

interface UserProductivityViewProps {
  logs: WorkLog[];
  users: User[];
  practices: Practice[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const UserProductivityView: React.FC<UserProductivityViewProps> = ({
  logs,
  users,
  practices
}) => {
  const activeUsers = users.filter(u => u.active);
  const practicesMap = useMemo(() => new Map(practices.map(p => [p.id, p])), [practices]);

  const todayStr = new Date().toISOString().split('T')[0];

  // Selection state
  const [selectedUserId, setSelectedUserId] = useState<string>(activeUsers[0]?.id || '');
  const [dateMode, setDateMode] = useState<'single' | 'range' | 'all'>('single');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const selectedUser = users.find(u => u.id === selectedUserId);

  // Filter logs for selected user & date
  const userLogs = useMemo(() => {
    if (!selectedUserId) return [];

    return logs.filter(log => {
      if (log.userId !== selectedUserId) return false;

      if (dateMode === 'single') {
        if (selectedDate && log.date !== selectedDate) return false;
      } else if (dateMode === 'range') {
        if (startDate && log.date < startDate) return false;
        if (endDate && log.date > endDate) return false;
      }

      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, selectedUserId, dateMode, selectedDate, startDate, endDate]);

  // Compute metrics summary
  const summary = useMemo(() => {
    let coded = 0;
    let bills = 0;
    let denialsRev = 0;
    let denialsMgd = 0;
    let queries = 0;
    let others = 0;

    userLogs.forEach(log => {
      coded += Number(log.numCoded) || 0;
      bills += Number(log.numBillsReviewed) || 0;
      denialsRev += Number(log.numDenialsReviewed) || 0;
      denialsMgd += Number(log.numDenialsManaged) || 0;
      queries += Number(log.numQueriesSolved) || 0;
      others += Number(log.others) || 0;
    });

    const totalUnits = coded + bills + denialsRev + denialsMgd + queries + others;
    const denialEff = denialsRev > 0 ? Math.round((denialsMgd / denialsRev) * 100) : 100;

    return { coded, bills, denialsRev, denialsMgd, queries, others, totalUnits, denialEff, count: userLogs.length };
  }, [userLogs]);

  // Data for Metric Distribution Bar Chart
  const barChartData = [
    { name: 'Coded', count: summary.coded, fill: '#3b82f6' },
    { name: 'Bills Rev', count: summary.bills, fill: '#6366f1' },
    { name: 'Denials Rev', count: summary.denialsRev, fill: '#f59e0b' },
    { name: 'Denials Mgd', count: summary.denialsMgd, fill: '#10b981' },
    { name: 'Queries Solved', count: summary.queries, fill: '#a855f7' },
    { name: 'Others', count: summary.others, fill: '#64748b' },
  ];

  // Data for Practice Distribution Donut Chart
  const practiceDonutData = useMemo(() => {
    const pMap = new Map<string, number>();

    userLogs.forEach(log => {
      const pName = practicesMap.get(log.practiceId)?.name || 'Unknown Practice';
      const units = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);
      pMap.set(pName, (pMap.get(pName) || 0) + units);
    });

    return Array.from(pMap.entries()).map(([name, value]) => ({ name, value }));
  }, [userLogs, practicesMap]);

  // Data for Daily Trend Area Chart
  const trendData = useMemo(() => {
    const dayMap = new Map<string, { coded: number; denialsMgd: number; total: number }>();

    userLogs.forEach(log => {
      const d = log.date;
      const current = dayMap.get(d) || { coded: 0, denialsMgd: 0, total: 0 };
      const units = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);

      dayMap.set(d, {
        coded: current.coded + (log.numCoded || 0),
        denialsMgd: current.denialsMgd + (log.numDenialsManaged || 0),
        total: current.total + units,
      });
    });

    return Array.from(dayMap.entries())
      .map(([date, val]) => ({ date, ...val }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [userLogs]);

  // Quick Date Setters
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
      
      {/* Header & Selector Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <UserCheck className="w-4 h-4" /> Coder Performance Verification
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Individual Coder Productivity Inspector
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any Rhino MD coder and date to analyze daily charts coded, bill reviews, and denial management output.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors self-start md:self-auto"
          >
            <Printer className="w-4 h-4 text-cyan-400" /> Print Coder Report
          </button>
        </div>

        {/* Selection Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          
          {/* Coder Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Select Coder / User <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {activeUsers.map(u => (
                <option key={u.id} value={u.id}>{u.name} — {u.role}</option>
              ))}
            </select>
          </div>

          {/* Date Filter Mode Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Date Mode
            </label>
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setDateMode('single')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'single' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Specific Date
              </button>
              <button
                type="button"
                onClick={() => setDateMode('range')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'range' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                Date Range
              </button>
              <button
                type="button"
                onClick={() => setDateMode('all')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  dateMode === 'all' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                All History
              </button>
            </div>
          </div>

          {/* Date Picker Input / Presets */}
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
                Viewing full accumulated logs for {selectedUser?.name}
              </div>
            )}
          </div>

        </div>

        {/* Quick Date Presets Strip */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-400 font-semibold">Quick Filter:</span>
          <button onClick={() => handleQuickPreset('today')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Today</button>
          <button onClick={() => handleQuickPreset('yesterday')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Yesterday</button>
          <button onClick={() => handleQuickPreset('last7')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">Last 7 Days</button>
          <button onClick={() => handleQuickPreset('all')} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg">All Time</button>
        </div>

      </div>

      {/* Coder Profile Summary Card */}
      {selectedUser && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 rounded-2xl text-white shadow-lg border border-blue-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          
          <div className="flex items-center gap-4">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shadow-inner ring-4 ring-white/10"
              style={{ backgroundColor: selectedUser.avatarColor || '#3b82f6' }}
            >
              {selectedUser.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold">{selectedUser.name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                  {selectedUser.role}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-1">
                Selected Period: {dateMode === 'single' ? (selectedDate || 'Today') : (dateMode === 'range' ? `${startDate || 'Start'} to ${endDate || 'End'}` : 'All Time History')}
              </p>
              <div className="flex items-center gap-3 text-xs text-blue-300 mt-2">
                <span>Sign-Off Sheets: <strong className="text-white">{summary.count}</strong></span>
                <span>•</span>
                <span>Email: <strong className="text-white">{selectedUser.email || 'N/A'}</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center min-w-[200px]">
            <div className="text-xs text-blue-200 font-semibold uppercase">Total Productivity Score</div>
            <div className="text-3xl font-black text-cyan-300 mt-1">{summary.totalUnits} <span className="text-xs font-normal text-white">units</span></div>
            <div className="text-xs text-emerald-400 font-bold mt-1">
              Denial Resolution Efficiency: {summary.denialEff}%
            </div>
          </div>

        </div>
      )}

      {/* KPI Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* 1. Coded */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">1. No. of Coded</span>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{summary.coded}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Charts Coded</span>
        </div>

        {/* 2. Bills Reviewed */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">2. Bills Reviewed</span>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{summary.bills}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Claims Audited</span>
        </div>

        {/* 3. Denials Reviewed */}
        <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase block">3. Denials Reviewed</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{summary.denialsRev}</div>
          <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5 block">Sent by Billing</span>
        </div>

        {/* 4. Denials Managed */}
        <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase block">4. Denials Managed</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{summary.denialsMgd}</div>
          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5 block">Solved by Coder ({summary.denialEff}%)</span>
        </div>

        {/* 5. Queries Solved */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">5. Queries Solved</span>
          <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{summary.queries}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Queries Answered</span>
        </div>

        {/* 6. Others */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">6. Others</span>
          <div className="text-2xl font-extrabold text-slate-700 dark:text-slate-300 mt-1">{summary.others}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Misc Tasks</span>
        </div>

      </div>

      {/* Graphical Presentation Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Bar Chart of Metrics */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Productivity Breakdown by Work Category
            </h3>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ fontSize: '12px', color: '#38bdf8' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Practice Contribution Donut Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-500" /> Work Distribution Across Practices
            </h3>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {practiceDonutData.length === 0 ? (
              <div className="text-xs text-slate-400">No practice entries for this date/user.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={practiceDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {practiceDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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

      {/* Chart 3: Daily Output Trend (if range or all mode) */}
      {trendData.length > 1 && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-500" /> Daily Productivity Trend Over Time ({selectedUser?.name})
          </h3>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                <Area type="monotone" dataKey="total" stroke="#3b82f6" fillOpacity={1} fill="url(#totalGrad)" name="Total Units" />
                <Area type="monotone" dataKey="coded" stroke="#10b981" fill="none" name="Charts Coded" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Detailed Log Entries Table for Selected User on Date */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
          <span>Sign-Off Sheet Logs ({userLogs.length} Records Found)</span>
          <span className="text-xs text-slate-400 font-normal">Rhino MD Official Sign-Off Entries</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Practice Name</th>
                <th className="py-2.5 px-3 text-center text-blue-600">Coded</th>
                <th className="py-2.5 px-3 text-center text-indigo-600">Bills Rev</th>
                <th className="py-2.5 px-3 text-center text-amber-600">Denials Rev</th>
                <th className="py-2.5 px-3 text-center text-emerald-600">Denials Mgd</th>
                <th className="py-2.5 px-3 text-center text-purple-600">Queries</th>
                <th className="py-2.5 px-3 text-center">Others</th>
                <th className="py-2.5 px-3 text-center font-bold">Total Units</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {userLogs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-slate-400">
                    No productivity logs recorded for {selectedUser?.name} on this date.
                  </td>
                </tr>
              ) : (
                userLogs.map(l => {
                  const pName = practicesMap.get(l.practiceId)?.name || 'Unknown';
                  const total = (l.numCoded || 0) + (l.numBillsReviewed || 0) + (l.numDenialsReviewed || 0) + (l.numDenialsManaged || 0) + (l.numQueriesSolved || 0) + (l.others || 0);

                  return (
                    <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-semibold">{l.date}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{pName}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-600">{l.numCoded}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-indigo-600">{l.numBillsReviewed}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-600">{l.numDenialsReviewed}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{l.numDenialsManaged}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-purple-600">{l.numQueriesSolved}</td>
                      <td className="py-2.5 px-3 text-center text-slate-500">{l.others}</td>
                      <td className="py-2.5 px-3 text-center font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800">{total}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          {l.status}
                        </span>
                      </td>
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
