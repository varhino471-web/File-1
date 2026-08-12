import React, { useState, useMemo } from 'react';
import { WorkLog, User, Practice } from '../types';
import { exportWorkLogsToCSV } from '../utils/export';
import { 
  Search, 
  Download, 
  Filter, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Eye, 
  X, 
  Printer, 
  FileCheck, 
  ShieldAlert,
  Calendar,
  Building2,
  User as UserIcon
} from 'lucide-react';

interface WorkLogsTableProps {
  logs: WorkLog[];
  users: User[];
  practices: Practice[];
  onDeleteLog: (id: string) => void;
  onUpdateLogStatus: (id: string, status: 'Submitted' | 'Verified' | 'Signed-off') => void;
  onEditLog: (updatedLog: WorkLog) => void;
}

export const WorkLogsTable: React.FC<WorkLogsTableProps> = ({
  logs,
  users,
  practices,
  onDeleteLog,
  onUpdateLogStatus,
  onEditLog,
}) => {
  const usersMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
  const practicesMap = useMemo(() => new Map(practices.map(p => [p.id, p])), [practices]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserFilter, setSelectedUserFilter] = useState('ALL');
  const [selectedPracticeFilter, setSelectedPracticeFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal States
  const [selectedLogForReceipt, setSelectedLogForReceipt] = useState<WorkLog | null>(null);
  const [editingLog, setEditingLog] = useState<WorkLog | null>(null);

  // Filter Logic
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // User filter
      if (selectedUserFilter !== 'ALL' && log.userId !== selectedUserFilter) return false;
      // Practice filter
      if (selectedPracticeFilter !== 'ALL' && log.practiceId !== selectedPracticeFilter) return false;
      // Status filter
      if (selectedStatusFilter !== 'ALL' && log.status !== selectedStatusFilter) return false;
      // Start date filter
      if (startDate && log.date < startDate) return false;
      // End date filter
      if (endDate && log.date > endDate) return false;

      // Keyword search
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const userName = (usersMap.get(log.userId)?.name || '').toLowerCase();
        const practiceName = (practicesMap.get(log.practiceId)?.name || '').toLowerCase();
        const notes = (log.notes || '').toLowerCase();
        const date = log.date.toLowerCase();
        return userName.includes(term) || practiceName.includes(term) || notes.includes(term) || date.includes(term);
      }

      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, selectedUserFilter, selectedPracticeFilter, selectedStatusFilter, startDate, endDate, searchTerm, usersMap, practicesMap]);

  // Aggregate stats for filtered view
  const totals = useMemo(() => {
    let coded = 0;
    let bills = 0;
    let denialsRev = 0;
    let denialsMgd = 0;
    let queries = 0;
    let others = 0;

    filteredLogs.forEach(l => {
      coded += Number(l.numCoded) || 0;
      bills += Number(l.numBillsReviewed) || 0;
      denialsRev += Number(l.numDenialsReviewed) || 0;
      denialsMgd += Number(l.numDenialsManaged) || 0;
      queries += Number(l.numQueriesSolved) || 0;
      others += Number(l.others) || 0;
    });

    const totalUnits = coded + bills + denialsRev + denialsMgd + queries + others;
    const denialEff = denialsRev > 0 ? Math.round((denialsMgd / denialsRev) * 100) : 100;

    return { coded, bills, denialsRev, denialsMgd, queries, others, totalUnits, denialEff };
  }, [filteredLogs]);

  const handleExportCSV = () => {
    exportWorkLogsToCSV(filteredLogs, usersMap, practicesMap, `rhino_md_sign_off_sheet_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Title Bar & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-blue-500" /> Medical Coding Sign-Off Records
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View, verify, edit, and export daily coder sign-off entries for Rhino MD practices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Export CSV Sheet
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          
          {/* Keyword Search */}
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search coder, practice..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* User Filter */}
          <div>
            <select
              value={selectedUserFilter}
              onChange={(e) => setSelectedUserFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="ALL">All Coders / Users</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Practice Filter */}
          <div>
            <select
              value={selectedPracticeFilter}
              onChange={(e) => setSelectedPracticeFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="ALL">All Practices</option>
              {practices.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="ALL">All Sign-Off Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Verified">Verified</option>
              <option value="Signed-off">Signed-off</option>
            </select>
          </div>

          {/* Date Range Start & End */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-1/2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-2 text-[11px] font-medium text-slate-900 dark:text-slate-100"
              title="Start Date"
            />
            <span className="text-slate-400 text-xs">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-1/2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-2 text-[11px] font-medium text-slate-900 dark:text-slate-100"
              title="End Date"
            />
          </div>

        </div>

        {/* Filter Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <div>
            Showing <strong className="text-slate-900 dark:text-white">{filteredLogs.length}</strong> sign-off entries
          </div>

          <div className="flex flex-wrap items-center gap-3 font-semibold">
            <span className="text-blue-600 dark:text-blue-400">Coded: {totals.coded}</span>
            <span className="text-indigo-600 dark:text-indigo-400">Bills: {totals.bills}</span>
            <span className="text-amber-600 dark:text-amber-400">Denials Rev: {totals.denialsRev}</span>
            <span className="text-emerald-600 dark:text-emerald-400">Denials Mgd: {totals.denialsMgd} ({totals.denialEff}%)</span>
            <span className="text-purple-600 dark:text-purple-400">Queries: {totals.queries}</span>
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[11px]">Total Units: {totals.totalUnits}</span>
          </div>
        </div>

      </div>

      {/* Main Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Coder Name</th>
                <th className="py-3 px-4">Practice Name</th>
                <th className="py-3 px-4 text-center text-blue-600 dark:text-blue-400">Coded</th>
                <th className="py-3 px-4 text-center text-indigo-600 dark:text-indigo-400">Bills Rev</th>
                <th className="py-3 px-4 text-center text-amber-600 dark:text-amber-400">Denials Rev</th>
                <th className="py-3 px-4 text-center text-emerald-600 dark:text-emerald-400">Denials Mgd</th>
                <th className="py-3 px-4 text-center text-purple-600 dark:text-purple-400">Queries</th>
                <th className="py-3 px-4 text-center">Others</th>
                <th className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white">Total</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-slate-400">
                    No sign-off logs match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const user = usersMap.get(log.userId);
                  const practice = practicesMap.get(log.practiceId);
                  const total = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);
                  const solvedRate = log.numDenialsReviewed > 0 ? Math.round((log.numDenialsManaged / log.numDenialsReviewed) * 100) : 100;

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {log.date}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                            style={{ backgroundColor: user?.avatarColor || '#3b82f6' }}
                          />
                          <span>{user?.name || 'Unknown User'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                        {practice?.name || 'Unknown Practice'}
                      </td>

                      {/* Counts */}
                      <td className="py-3 px-4 text-center font-bold text-blue-600 dark:text-blue-400">
                        {log.numCoded}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-indigo-600 dark:text-indigo-400">
                        {log.numBillsReviewed}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-amber-600 dark:text-amber-400">
                        {log.numDenialsReviewed}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        <span title={`Resolution Rate: ${solvedRate}%`}>
                          {log.numDenialsManaged}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-purple-600 dark:text-purple-400">
                        {log.numQueriesSolved}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">
                        {log.others}
                      </td>
                      <td className="py-3 px-4 text-center font-extrabold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/40">
                        {total}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          log.status === 'Signed-off'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                            : log.status === 'Verified'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        }`}>
                          {log.status}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* Receipt / View Details */}
                          <button
                            onClick={() => setSelectedLogForReceipt(log)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View Printable Sign-Off Receipt"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Quick Toggle Status */}
                          <button
                            onClick={() => {
                              const nextStatus = log.status === 'Submitted' ? 'Verified' : (log.status === 'Verified' ? 'Signed-off' : 'Submitted');
                              onUpdateLogStatus(log.id, nextStatus);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Toggle Status (Submitted -> Verified -> Signed-off)"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => setEditingLog(log)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit Record"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this sign-off entry?')) {
                                onDeleteLog(log.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECEIPT / PRINT MODAL */}
      {selectedLogForReceipt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-5 animate-scaleUp">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 dark:text-white">Daily Sign-Off Verification Certificate</h3>
              </div>
              <button 
                onClick={() => setSelectedLogForReceipt(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Body */}
            <div id="printable-receipt" className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-4">
              <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-3">
                <h4 className="text-lg font-black tracking-wide text-slate-900 dark:text-white">RHINO MD</h4>
                <p className="text-xs text-slate-500 font-semibold">MEDICAL CODING DEPARTMENT SIGN-OFF</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Date: {selectedLogForReceipt.date}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">CODER NAME</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {usersMap.get(selectedLogForReceipt.userId)?.name || 'Unknown'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">PRACTICE NAME</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {practicesMap.get(selectedLogForReceipt.practiceId)?.name || 'Unknown'}
                  </span>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">1. No. of Coded:</span>
                  <span className="font-bold text-blue-600">{selectedLogForReceipt.numCoded}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">2. No. of Bills Reviewed:</span>
                  <span className="font-bold text-indigo-600">{selectedLogForReceipt.numBillsReviewed}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">3. No. of Denials Reviewed (From Billing):</span>
                  <span className="font-bold text-amber-600">{selectedLogForReceipt.numDenialsReviewed}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">4. No. of Denials Managed (Solved):</span>
                  <span className="font-bold text-emerald-600">{selectedLogForReceipt.numDenialsManaged}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">5. No. of Queries Solved:</span>
                  <span className="font-bold text-purple-600">{selectedLogForReceipt.numQueriesSolved}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">6. Others:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{selectedLogForReceipt.others}</span>
                </div>

                <div className="flex justify-between pt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>TOTAL PRODUCTIVITY UNITS:</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    {(selectedLogForReceipt.numCoded || 0) + (selectedLogForReceipt.numBillsReviewed || 0) + (selectedLogForReceipt.numDenialsReviewed || 0) + (selectedLogForReceipt.numDenialsManaged || 0) + (selectedLogForReceipt.numQueriesSolved || 0) + (selectedLogForReceipt.others || 0)}
                  </span>
                </div>
              </div>

              {selectedLogForReceipt.notes && (
                <div className="text-xs text-slate-600 dark:text-slate-300 italic bg-slate-100 dark:bg-slate-900/50 p-2.5 rounded-lg">
                  "{selectedLogForReceipt.notes}"
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-700">
                <span>Status: <strong className="text-emerald-600">{selectedLogForReceipt.status}</strong></span>
                <span>Signed By: <strong>{selectedLogForReceipt.signedBy || 'Supervisor'}</strong></span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handlePrintReceipt}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* EDIT LOG MODAL */}
      {editingLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white">Edit Sign-Off Log Entry</h3>
              <button onClick={() => setEditingLog(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              onEditLog(editingLog);
              setEditingLog(null);
            }} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Date</label>
                  <input
                    type="date"
                    value={editingLog.date}
                    onChange={(e) => setEditingLog({ ...editingLog, date: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={editingLog.status}
                    onChange={(e) => setEditingLog({ ...editingLog, status: e.target.value as any })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Verified">Verified</option>
                    <option value="Signed-off">Signed-off</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">1. Coded</label>
                  <input
                    type="number"
                    value={editingLog.numCoded}
                    onChange={(e) => setEditingLog({ ...editingLog, numCoded: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">2. Bills Rev</label>
                  <input
                    type="number"
                    value={editingLog.numBillsReviewed}
                    onChange={(e) => setEditingLog({ ...editingLog, numBillsReviewed: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">3. Denials Rev</label>
                  <input
                    type="number"
                    value={editingLog.numDenialsReviewed}
                    onChange={(e) => setEditingLog({ ...editingLog, numDenialsReviewed: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">4. Denials Mgd</label>
                  <input
                    type="number"
                    value={editingLog.numDenialsManaged}
                    onChange={(e) => setEditingLog({ ...editingLog, numDenialsManaged: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">5. Queries Solved</label>
                  <input
                    type="number"
                    value={editingLog.numQueriesSolved}
                    onChange={(e) => setEditingLog({ ...editingLog, numQueriesSolved: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">6. Others</label>
                  <input
                    type="number"
                    value={editingLog.others}
                    onChange={(e) => setEditingLog({ ...editingLog, others: Number(e.target.value) || 0 })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium text-xs mb-1">Notes</label>
                <input
                  type="text"
                  value={editingLog.notes || ''}
                  onChange={(e) => setEditingLog({ ...editingLog, notes: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
