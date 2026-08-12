import { User, Practice, WorkLog, ProductivitySummary } from '../types';
import { INITIAL_USERS, INITIAL_PRACTICES, generateSeedWorkLogs } from '../data/initialData';

const USERS_KEY = 'rhino_md_users';
const PRACTICES_KEY = 'rhino_md_practices';
const LOGS_KEY = 'rhino_md_worklogs';

export function getStoredUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      saveStoredUsers(INITIAL_USERS);
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_USERS;
  }
}

export function saveStoredUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getStoredPractices(): Practice[] {
  try {
    const raw = localStorage.getItem(PRACTICES_KEY);
    if (!raw) {
      saveStoredPractices(INITIAL_PRACTICES);
      return INITIAL_PRACTICES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRACTICES;
  }
}

export function saveStoredPractices(practices: Practice[]): void {
  localStorage.setItem(PRACTICES_KEY, JSON.stringify(practices));
}

export function getStoredLogs(): WorkLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (!raw) {
      const users = getStoredUsers();
      const practices = getStoredPractices();
      const seeds = generateSeedWorkLogs(users, practices);
      saveStoredLogs(seeds);
      return seeds;
    }
    return JSON.parse(raw);
  } catch {
    const seeds = generateSeedWorkLogs(INITIAL_USERS, INITIAL_PRACTICES);
    return seeds;
  }
}

export function saveStoredLogs(logs: WorkLog[]): void {
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function resetToDefaults(): { users: User[]; practices: Practice[]; logs: WorkLog[] } {
  localStorage.removeItem(USERS_KEY);
  localStorage.removeItem(PRACTICES_KEY);
  localStorage.removeItem(LOGS_KEY);
  
  const users = INITIAL_USERS;
  const practices = INITIAL_PRACTICES;
  const logs = generateSeedWorkLogs(users, practices);

  saveStoredUsers(users);
  saveStoredPractices(practices);
  saveStoredLogs(logs);

  return { users, practices, logs };
}

export function computeProductivitySummary(logs: WorkLog[]): ProductivitySummary {
  const summary: ProductivitySummary = {
    totalCoded: 0,
    totalBillsReviewed: 0,
    totalDenialsReviewed: 0,
    totalDenialsManaged: 0,
    totalQueriesSolved: 0,
    totalOthers: 0,
    totalUnits: 0,
    denialResolutionRate: 0,
    logCount: logs.length,
  };

  logs.forEach(log => {
    summary.totalCoded += Number(log.numCoded) || 0;
    summary.totalBillsReviewed += Number(log.numBillsReviewed) || 0;
    summary.totalDenialsReviewed += Number(log.numDenialsReviewed) || 0;
    summary.totalDenialsManaged += Number(log.numDenialsManaged) || 0;
    summary.totalQueriesSolved += Number(log.numQueriesSolved) || 0;
    summary.totalOthers += Number(log.others) || 0;
  });

  summary.totalUnits = 
    summary.totalCoded + 
    summary.totalBillsReviewed + 
    summary.totalDenialsReviewed + 
    summary.totalDenialsManaged + 
    summary.totalQueriesSolved + 
    summary.totalOthers;

  summary.denialResolutionRate = summary.totalDenialsReviewed > 0
    ? Math.min(100, Math.round((summary.totalDenialsManaged / summary.totalDenialsReviewed) * 100))
    : 100;

  return summary;
}
