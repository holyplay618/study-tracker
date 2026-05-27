import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Brain, BarChart3, Sliders, BookOpen, Sun, Moon, Flame } from 'lucide-react';
import { storage } from './utils/storage';
import { calculateStreak } from './utils/analytics';
import { getAllSubjects } from './utils/subjects';
import DarkModeToggle from './components/Settings/DarkModeToggle';

// Import Pages/Components
import StudyArea from './pages/StudyArea';
import Analytics from './pages/Analytics';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import SubjectManager from './components/SubjectManager/SubjectManager';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // App Core States
  const [sessions, setSessions] = useState(() => storage.getSessions());
  const [settings, setSettings] = useState(() => storage.getSettings());
  const [subjects, setSubjects] = useState(() => getAllSubjects());
  const [goals, setGoals] = useState(() => storage.getGoals());
  const [streak, setStreak] = useState(() => {
    const stored = storage.getStreak();
    return stored && typeof stored.current === 'number' ? stored.current : 0;
  });
  const [activeSubjectId, setActiveSubjectId] = useState('');

  // Set default subject if available
  useEffect(() => {
    if (subjects.length > 0 && !activeSubjectId) {
      setActiveSubjectId(subjects[0].id);
    }
  }, [subjects, activeSubjectId]);

  // Dark Mode Sync Effect
  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Recalculate streak once on load or sessions change
  useEffect(() => {
    const updatedStreak = calculateStreak(sessions);
    if (updatedStreak !== streak) {
      setStreak(updatedStreak);
      // Optionally persist the numeric streak
      storage.saveStreak({ current: updatedStreak, max: Math.max(updatedStreak, storage.getStreak().max || 0), lastStudyDate: new Date().toISOString() });
    }
  }, [sessions]);

  // Core Event Handlers
  const handleSessionComplete = (newSession) => {
    const success = storage.saveSession(newSession);
    if (success) {
      const updatedSessions = storage.getSessions();
      setSessions(updatedSessions);
      
      // Update streak immediately
      const updatedStreak = calculateStreak(updatedSessions);
      setStreak(updatedStreak);
      storage.saveStreak({ current: updatedStreak, max: Math.max(updatedStreak, storage.getStreak().max || 0), lastStudyDate: new Date().toISOString() });
    }
  };

  const handleDeleteSession = (id) => {
    const success = storage.deleteSession(id);
    if (success) {
      const updatedSessions = storage.getSessions();
      setSessions(updatedSessions);
      
      // Update streak immediately
      const updatedStreak = calculateStreak(updatedSessions);
      setStreak(updatedStreak);
      storage.saveStreak({ current: updatedStreak, max: Math.max(updatedStreak, storage.getStreak().max || 0), lastStudyDate: new Date().toISOString() });
    }
  };

  const handleUpdateSession = (id, data) => {
    const success = storage.updateSession(id, data);
    if (success) {
      const updatedSessions = storage.getSessions();
      setSessions(updatedSessions);
    }
  };

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    storage.saveSettings(newSettings);
  };

  const handleSaveSubjects = (newSubjects) => {
    setSubjects(newSubjects);
    localStorage.setItem('studySubjects', JSON.stringify(newSubjects));
    if (newSubjects.length > 0 && !newSubjects.some(s => s.id === activeSubjectId)) {
      setActiveSubjectId(newSubjects[0].id);
    }
  };

  const handleSaveGoals = (newGoals) => {
    setGoals(newGoals);
    storage.saveGoals(newGoals);
  };

  const handleClearSessions = () => {
    storage.clearAllSessions();
    setSessions([]);
    const resetStreak = 0;
    setStreak(resetStreak);
    storage.saveStreak({ current: resetStreak, max: 0, lastStudyDate: null });
  };

  const toggleTheme = () => {
    const newSettings = { ...settings, darkMode: !settings.darkMode };
    handleSaveSettings(newSettings);
  };

  // Nav configuration
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'study', label: 'Study Area', icon: Brain },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20">
              <Brain size={20} className="animate-pulse-slow" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-primary-600 via-indigo-600 to-violet-700 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
              StudySpace
            </span>
          </div>

          {/* Quick Header Widget Controls */}
          <div className="flex items-center space-x-4">
            
            {/* Quick Streak Display */}
            <div className="flex items-center space-x-1.5 py-1.5 px-3 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-full font-bold text-xs">
              <Flame size={14} fill="currentColor" />
               <span>{streak} Day Streak</span>
            </div>

            {/* Dark Mode Switcher */}
            <DarkModeToggle />

          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Navigation Sidebar (Large screens) */}
        <aside className="hidden md:block w-64 flex-shrink-0">
          <nav className="space-y-1.5 sticky top-24">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3.5 px-4.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-md shadow-primary-500/15'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content Wrapper */}
        <main className="flex-1 overflow-hidden min-w-0">
  <div className={activeTab === 'dashboard' ? '' : 'hidden'}>
    <Dashboard
      sessions={sessions}
      subjects={subjects}
      goals={goals}
      streak={streak}
      setActiveTab={setActiveTab}
    />
  </div>

          <div className={activeTab === 'study' ? '' : 'hidden'}>
            <StudyArea
              settings={settings}
              subjects={subjects}
              activeSubjectId={activeSubjectId}
              setActiveSubjectId={setActiveSubjectId}
              onSessionComplete={handleSessionComplete}
              sessions={sessions}
              goals={goals}
              onSaveGoals={handleSaveGoals}
              streak={streak}
              onDeleteSession={handleDeleteSession}
              onUpdateSession={handleUpdateSession}
            />
          </div>

          <div className={activeTab === 'analytics' ? '' : 'hidden'}>
            <Analytics
              sessions={sessions}
              subjects={subjects}
              goals={goals}
              onClearSessions={handleClearSessions}
              onDeleteSession={handleDeleteSession}
              onUpdateSession={handleUpdateSession}
            />
          </div>

          <div className={activeTab === 'subjects' ? '' : 'hidden'}>
            <SubjectManager
              subjects={subjects}
              onSaveSubjects={handleSaveSubjects}
            />
          </div>

          <div className={activeTab === 'settings' ? '' : 'hidden'}>
            <Settings
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          </div>
        </main>
      </div>

      {/* Navigation Bar (Mobile bottom menu) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center justify-around backdrop-blur-md">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center p-2 rounded-xl text-[10px] font-bold ${
              activeTab === item.id
                ? 'text-primary-600 dark:text-primary-400'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <item.icon size={18} className="mb-1" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Spacing padding helper on mobile for floating bottom nav */}
      <div className="h-16 md:hidden"></div>

    </div>
  );
}
