export interface User {
  id: string;
  name: string;
  role: string;
  active: boolean;
  email?: string;
  avatarColor?: string;
}

export interface Practice {
  id: string;
  name: string;
  active: boolean;
  category?: string;
}

export interface WorkLog {
  id: string;
  date: string; // YYYY-MM-DD
  userId: string;
  practiceId: string;
  numCoded: number;
  numBillsReviewed: number;
  numDenialsReviewed: number;
  numDenialsManaged: number; // Solved by coding team from billing
  numQueriesSolved: number;
  others: number;
  notes?: string;
  status: 'Submitted' | 'Verified' | 'Signed-off';
  signedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductivitySummary {
  totalCoded: number;
  totalBillsReviewed: number;
  totalDenialsReviewed: number;
  totalDenialsManaged: number;
  totalQueriesSolved: number;
  totalOthers: number;
  totalUnits: number; // Sum of all activities
  denialResolutionRate: number; // (Managed / Reviewed) * 100
  logCount: number;
}

export type ActiveTab = 'entry' | 'logs' | 'user-analytics' | 'practice-analytics' | 'dashboard' | 'settings';
