import { WorkLog, User, Practice } from '../types';

export function exportWorkLogsToCSV(logs: WorkLog[], usersMap: Map<string, User>, practicesMap: Map<string, Practice>, filename = 'rhino_md_coding_sign_off.csv') {
  const headers = [
    'Log ID',
    'Date',
    'Coder Name',
    'Practice Name',
    'No. of Coded',
    'No. of Bills Reviewed',
    'No. of Denials Reviewed',
    'No. of Denials Managed (Solved)',
    'No. of Queries Solved',
    'Others',
    'Total Units',
    'Denial Solved Rate (%)',
    'Status',
    'Signed By',
    'Notes'
  ];

  const rows = logs.map(log => {
    const user = usersMap.get(log.userId)?.name || 'Unknown';
    const practice = practicesMap.get(log.practiceId)?.name || 'Unknown';
    const totalUnits = (log.numCoded || 0) + (log.numBillsReviewed || 0) + (log.numDenialsReviewed || 0) + (log.numDenialsManaged || 0) + (log.numQueriesSolved || 0) + (log.others || 0);
    const solvedRate = log.numDenialsReviewed > 0 ? Math.round((log.numDenialsManaged / log.numDenialsReviewed) * 100) : 100;

    return [
      `"${log.id}"`,
      `"${log.date}"`,
      `"${user}"`,
      `"${practice}"`,
      log.numCoded || 0,
      log.numBillsReviewed || 0,
      log.numDenialsReviewed || 0,
      log.numDenialsManaged || 0,
      log.numQueriesSolved || 0,
      log.others || 0,
      totalUnits,
      `${solvedRate}%`,
      `"${log.status}"`,
      `"${log.signedBy || ''}"`,
      `"${(log.notes || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
