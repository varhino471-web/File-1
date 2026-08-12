import React, { useState, useEffect } from 'react';
import { ActiveTab, User, Practice, WorkLog } from './types';
import { 
  getStoredUsers, 
  saveStoredUsers, 
  getStoredPractices, 
  saveStoredPractices, 
  getStoredLogs, 
  saveStoredLogs, 
  resetToDefaults 
} from './utils/storage';

import { Navbar } from './components/Navbar';
import { SignOffForm } from './components/SignOffForm';
import { WorkLogsTable } from './components/WorkLogsTable';
import { UserProductivityView } from './components/UserProductivityView';
import { PracticeProductivityView } from './components/PracticeProductivityView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('entry');

  const [users, setUsers] = useState<User[]>([]);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);

  // Load state on mount
  useEffect(() => {
    const loadedUsers = getStoredUsers();
    const loadedPractices = getStoredPractices();
    const loadedLogs = getStoredLogs();

    setUsers(loadedUsers);
    setPractices(loadedPractices);
    setLogs(loadedLogs);
  }, []);

  // Work Log Handlers
  const handleAddLog = (newLogData: Omit<WorkLog, 'id' | 'createdAt' | 'updatedAt'>) => {
    const nowISO = new Date().toISOString();
    const newLog: WorkLog = {
      ...newLogData,
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    saveStoredLogs(updatedLogs);
  };

  const handleUpdateLogStatus = (id: string, status: 'Submitted' | 'Verified' | 'Signed-off') => {
    const updated = logs.map(l => l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l);
    setLogs(updated);
    saveStoredLogs(updated);
  };

  const handleEditLog = (updatedLog: WorkLog) => {
    const updated = logs.map(l => l.id === updatedLog.id ? { ...updatedLog, updatedAt: new Date().toISOString() } : l);
    setLogs(updated);
    saveStoredLogs(updated);
  };

  const handleDeleteLog = (id: string) => {
    const updated = logs.filter(l => l.id !== id);
    setLogs(updated);
    saveStoredLogs(updated);
  };

  // User Master Data Handlers
  const handleAddUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`,
    };
    const updated = [...users, newUser];
    setUsers(updated);
    saveStoredUsers(updated);
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updated = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updated);
    saveStoredUsers(updated);
  };

  const handleDeleteUser = (id: string) => {
    const updated = users.filter(u => u.id !== id);
    setUsers(updated);
    saveStoredUsers(updated);
  };

  // Practice Master Data Handlers
  const handleAddPractice = (practiceData: Omit<Practice, 'id'>) => {
    const newPractice: Practice = {
      ...practiceData,
      id: `prc-${Date.now()}`,
    };
    const updated = [...practices, newPractice];
    setPractices(updated);
    saveStoredPractices(updated);
  };

  const handleUpdatePractice = (updatedPractice: Practice) => {
    const updated = practices.map(p => p.id === updatedPractice.id ? updatedPractice : p);
    setPractices(updated);
    saveStoredPractices(updated);
  };

  const handleDeletePractice = (id: string) => {
    const updated = practices.filter(p => p.id !== id);
    setPractices(updated);
    saveStoredPractices(updated);
  };

  // Reset to Defaults
  const handleResetData = () => {
    if (confirm('Reset all users, practices, and sign-off sheets to initial sample data?')) {
      const { users: defaultUsers, practices: defaultPractices, logs: defaultLogs } = resetToDefaults();
      setUsers(defaultUsers);
      setPractices(defaultPractices);
      setLogs(defaultLogs);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500 selection:text-white pb-12">
      
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalLogsCount={logs.length}
        onResetData={handleResetData}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'entry' && (
          <SignOffForm
            users={users}
            practices={practices}
            onAddLog={handleAddLog}
            onSuccessNavigate={() => setActiveTab('logs')}
          />
        )}

        {activeTab === 'logs' && (
          <WorkLogsTable
            logs={logs}
            users={users}
            practices={practices}
            onDeleteLog={handleDeleteLog}
            onUpdateLogStatus={handleUpdateLogStatus}
            onEditLog={handleEditLog}
          />
        )}

        {activeTab === 'user-analytics' && (
          <UserProductivityView
            logs={logs}
            users={users}
            practices={practices}
          />
        )}

        {activeTab === 'practice-analytics' && (
          <PracticeProductivityView
            logs={logs}
            users={users}
            practices={practices}
          />
        )}

        {activeTab === 'dashboard' && (
          <AnalyticsDashboard
            logs={logs}
            users={users}
            practices={practices}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            users={users}
            practices={practices}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            onAddPractice={handleAddPractice}
            onUpdatePractice={handleUpdatePractice}
            onDeletePractice={handleDeletePractice}
            onResetData={handleResetData}
          />
        )}
      </main>

    </div>
  );
}
