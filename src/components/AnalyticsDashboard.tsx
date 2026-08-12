import React, { useMemo } from 'react';
import { WorkLog, User, Practice } from '../types';
import { computeProductivitySummary } from '../utils/storage';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  ShieldAlert, 
  Building2, 
  Users, 
  Sparkles,
  PieChart as PieIcon,
  Activity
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

interface AnalyticsDashboardProps {
  logs: WorkLog[];
  users: User[];
  practices: Practice[];
}

const PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  logs,
  users,
  practices
}) => {
  const usersMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
  const practicesMap = useMemo(() => new Map(practices.map(p => [p.id, p])), [practices]);

  const summary = useMemo(() => computeProductivitySummary(logs), [logs]);

  // Coder Leaderboard Data
  const leaderboardData = useMemo(() => {
    const map = new Map<string, { coded: number; bills: number; denialsMgd: number; queries: number; total: number }>();

    logs.forEach(l => {
      const uName = usersMap.get(l.userId)?.name || 'Unknown Coder';
      const curr = map.get(uName) || { coded: 0, bills: 0, denialsMgd: 0, queries: 0, total: 0 };
      const totalUnits = (l.numCoded || 0) + (l.numBillsReviewed || 0) + (l.numDenialsReviewed || 0) + (l.numDenialsManaged || 0) + (l.numQueriesSolved || 0) + (l.others || 0);

      map.set(uName, {
        coded: curr.coded + (l.numCoded || 0),
        bills: curr.bills + (l.numBillsReviewed || 0),
        denialsMgd: curr.denialsMgd + (l.numDenialsManaged || 0),
        queries: curr.queries + (l.numQueriesSolved || 0),
        total: curr.total + totalUnits,
      });
    });

    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [logs, usersMap]);

  // Practice Share Donut
  const practiceShareData = useMemo(() => {
    const map = new Map<string, number>();

    logs.forEach(l => {
      const pName = practicesMap.get(l.practiceId)?.name || 'Unknown Practice';
      const totalUnits = (l.numCoded || 0) + (l.numBillsReviewed || 0) + (l.numDenialsReviewed || 0) + (l.numDenialsManaged || 0) + (l.numQueriesSolved || 0) + (l.others || 0);
      map.set(pName, (map.get(pName) || 0) + totalUnits);
    });

    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [logs, practicesMap]);

  // Department Daily Work Trend
  const dailyTrend = useMemo(() => {
    const map = new Map<string, { coded: number; denialsMgd: number; total: number }>();

    logs.forEach(l => {
      const d = l.date;
      const curr = map.get(d) || { coded: 0, denialsMgd: 0, total: 0 };
      const totalUnits = (l.numCoded || 0) + (l.numBillsReviewed || 0) + (l.numDenialsReviewed || 0) + (l.numDenialsManaged || 0) + (l.numQueriesSolved || 0) + (l.others || 0);

      map.set(d, {
        coded: curr.coded + (l.numCoded || 0),
        denialsMgd: curr.denialsMgd + (l.numDenialsManaged || 0),
        total: curr.total + totalUnits,
      });
    });

    return Array.from(map.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [logs]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Executive Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 rounded-2xl border border-slate-800 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Rhino MD Medical Coding Operations
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Department Productivity & Denial Management Portal
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Real-time analytics across all 6 coders, 7 medical practices, chart coding output, and billing denial resolution workflows.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15 text-center">
              <span className="text-[11px] text-slate-300 block">Total Volume Produced</span>
              <span className="text-3xl font-extrabold text-cyan-300">{summary.totalUnits}</span>
              <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">Across {summary.logCount} Sign-Off Sheets</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* 1. Total Coded */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">1. Total Coded</span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{summary.totalCoded}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Medical Charts Coded</span>
        </div>

        {/* 2. Total Bills Reviewed */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">2. Bills Reviewed</span>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{summary.totalBillsReviewed}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Billing Audits</span>
        </div>

        {/* 3. Denials Reviewed */}
        <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase block">3. Denials Reviewed</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{summary.totalDenialsReviewed}</div>
          <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5 block">Sent by Billing Dept</span>
        </div>

        {/* 4. Denials Managed */}
        <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 shadow-sm">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase block">4. Denials Managed</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{summary.totalDenialsManaged}</div>
          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5 block">Solved ({summary.denialResolutionRate}%)</span>
        </div>

        {/* 5. Queries Solved */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">5. Queries Solved</span>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{summary.totalQueriesSolved}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Queries Clarified</span>
        </div>

        {/* 6. Others */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">6. Others</span>
          <div className="text-2xl font-black text-slate-700 dark:text-slate-300 mt-1">{summary.totalOthers}</div>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Misc Tasks</span>
        </div>

      </div>

      {/* Graphical Presentation Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Coder Leaderboard Stacked Bar */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> Coder Productivity Leaderboard
            </span>
            <span className="text-xs text-slate-400 font-normal">All Active Coders</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leaderboardData} layout="vertical" margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                <Bar dataKey="coded" stackId="a" fill="#3b82f6" name="Coded" />
                <Bar dataKey="bills" stackId="a" fill="#6366f1" name="Bills Rev" />
                <Bar dataKey="denialsMgd" stackId="a" fill="#10b981" name="Denials Solved" />
                <Bar dataKey="queries" stackId="a" fill="#a855f7" name="Queries" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Practice Volume Share Donut */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-500" /> Practice Workload Share
            </span>
            <span className="text-xs text-slate-400 font-normal">All 7 Rhino MD Practices</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={practiceShareData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {practiceShareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Chart 3: Department Daily Output Trend */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-500" /> Daily Department Coding & Denial Resolution Volume
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCoded" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" name="Total Department Output" />
              <Area type="monotone" dataKey="coded" stroke="#10b981" fillOpacity={1} fill="url(#colorCoded)" name="Charts Coded" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
