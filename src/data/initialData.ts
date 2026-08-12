import { User, Practice, WorkLog } from '../types';

export const INITIAL_USERS: User[] = [
  { id: 'usr-1', name: 'Anum Hassan', role: 'Senior Coding Specialist', active: true, email: 'anum.hassan@rhinomd.com', avatarColor: '#3b82f6' },
  { id: 'usr-2', name: 'M Umair Khan', role: 'Medical Coding Specialist', active: true, email: 'umair.khan@rhinomd.com', avatarColor: '#10b981' },
  { id: 'usr-3', name: 'Saud', role: 'Medical Coding Specialist', active: true, email: 'saud@rhinomd.com', avatarColor: '#f59e0b' },
  { id: 'usr-4', name: 'Usama', role: 'Denial Management Specialist', active: true, email: 'usama@rhinomd.com', avatarColor: '#8b5cf6' },
  { id: 'usr-5', name: 'Kanwal Wajid', role: 'Coding & Billing Reviewer', active: true, email: 'kanwal.wajid@rhinomd.com', avatarColor: '#ec4899' },
  { id: 'usr-6', name: 'Iqra', role: 'Medical Coding Specialist', active: true, email: 'iqra@rhinomd.com', avatarColor: '#06b6d4' },
];

export const INITIAL_PRACTICES: Practice[] = [
  { id: 'prc-1', name: 'Clearmind and Dominion', active: true, category: 'Psychiatry & Behavioral' },
  { id: 'prc-2', name: 'Anchor Care', active: true, category: 'Primary & Family Care' },
  { id: 'prc-3', name: 'B and D', active: true, category: 'General Medicine' },
  { id: 'prc-4', name: 'Orchid Wellness', active: true, category: 'Wellness & Preventive' },
  { id: 'prc-5', name: 'Youbridge', active: true, category: 'Multi-Specialty Care' },
  { id: 'prc-6', name: '1st Stop Urgent Care', active: true, category: 'Urgent Care' },
  { id: 'prc-7', name: 'Acupuncture', active: true, category: 'Pain Management & Rehab' },
];

// Helper to generate seed work logs for recent dates
export function generateSeedWorkLogs(users: User[], practices: Practice[]): WorkLog[] {
  const logs: WorkLog[] = [];
  const today = new Date();

  // Generate logs for the last 14 days
  for (let d = 0; d < 14; d++) {
    const dateObj = new Date(today);
    dateObj.setDate(today.getDate() - d);
    const dateStr = dateObj.toISOString().split('T')[0];

    // Each user works on 2-3 practices per day
    users.forEach((user, userIdx) => {
      // Pick 2 practices based on user and day seed
      const practiceIndex1 = (userIdx + d) % practices.length;
      const practiceIndex2 = (userIdx + d + 3) % practices.length;
      const selectedPractices = [practices[practiceIndex1], practices[practiceIndex2]];

      selectedPractices.forEach((practice, pIdx) => {
        const seed = (userIdx + 1) * 7 + (pIdx + 1) * 3 + d * 11;
        
        const numCoded = 25 + (seed % 35);
        const numBillsReviewed = 10 + (seed % 20);
        const numDenialsReviewed = 5 + (seed % 15);
        // Solved denials should be <= reviewed, usually 70-100% of reviewed
        const numDenialsManaged = Math.min(numDenialsReviewed, Math.floor(numDenialsReviewed * (0.75 + ((seed % 25) / 100))));
        const numQueriesSolved = 2 + (seed % 8);
        const others = 1 + (seed % 5);

        const statusOptions: ('Submitted' | 'Verified' | 'Signed-off')[] = ['Signed-off', 'Verified', 'Submitted'];
        const status = d > 2 ? 'Signed-off' : (d === 1 ? 'Verified' : statusOptions[seed % 3]);

        logs.push({
          id: `log-seed-${dateStr}-${user.id}-${practice.id}`,
          date: dateStr,
          userId: user.id,
          practiceId: practice.id,
          numCoded,
          numBillsReviewed,
          numDenialsReviewed,
          numDenialsManaged,
          numQueriesSolved,
          others,
          notes: d % 3 === 0 ? `Completed daily volume for ${practice.name}. All pending billing denial queries addressed.` : undefined,
          status,
          signedBy: status === 'Signed-off' ? 'Medical Coding Supervisor' : undefined,
          createdAt: new Date(dateObj.getTime() + (17 * 3600 * 1000)).toISOString(),
          updatedAt: new Date(dateObj.getTime() + (17 * 3600 * 1000)).toISOString(),
        });
      });
    });
  }

  return logs;
}
