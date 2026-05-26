import React from 'react';
import Timer from '../components/Timer/Timer';
import StreakDisplay from '../components/StreakDisplay';
import GoalsPanel from '../components/GoalsPanel';
import NotesPanel from '../components/NotesPanel';

export default function Home({
  settings,
  subjects,
  activeSubjectId,
  setActiveSubjectId,
  onSessionComplete,
  sessions,
  goals,
  onSaveGoals,
  streak
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Primary Study Workspace Column (Timer + Notes) */}
      <div className="lg:col-span-2 space-y-6">
        <Timer />
        <NotesPanel />
      </div>

      {/* Habits and Targets Column (Streak + Goals) */}
      <div className="lg:col-span-1 space-y-6">
        <StreakDisplay streak={streak} sessions={sessions} />
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Goal Tracker</h2>
          <GoalsPanel goals={goals} sessions={sessions} onSaveGoals={onSaveGoals} />
        </div>
      </div>
    </div>
  );
}
