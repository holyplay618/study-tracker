import React, { useState } from 'react';
import { Target, Award, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

import { getTotalStudyHours } from '../utils/analytics';

export default function GoalsPanel({ goals, sessions, onSaveGoals }) {
  const [dailyVal, setDailyVal] = useState(goals.dailyHours);
  const [weeklyVal, setWeeklyVal] = useState(goals.weeklyHours);
  const [isEditing, setIsEditing] = useState(false);

  // Calculate current logged times
  const totalHours = parseFloat(getTotalStudyHours());
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(
    (s) => new Date(s.timestamp).toISOString().split('T')[0] === todayStr
  );
  const todayHours = parseFloat((todaySessions.reduce((acc, s) => acc + s.duration, 0) / 3600).toFixed(1));

  // Weekly calculations
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Sunday
  startOfWeek.setHours(0,0,0,0);
  
  const weeklySessions = sessions.filter(
    (s) => new Date(s.timestamp) >= startOfWeek
  );
  const weeklyHours = parseFloat((weeklySessions.reduce((acc, s) => acc + s.duration, 0) / 3600).toFixed(1));

  const handleSave = (e) => {
    e.preventDefault();
    onSaveGoals({
      dailyHours: parseFloat(dailyVal) || 1,
      weeklyHours: parseFloat(weeklyVal) || 5
    });
    setIsEditing(false);
  };

  const dailyProgress = Math.min(Math.round((todayHours / goals.dailyHours) * 100), 100);
  const weeklyProgress = Math.min(Math.round((weeklyHours / goals.weeklyHours) * 100), 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Target Progress Card */}
      <div className="lg:col-span-2 space-y-6">
        {/* Daily Goal card */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-violet-500/10 text-violet-500 rounded-xl">
                <Target size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-sm">Daily Study Goal</h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Reset daily at midnight</span>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-full">
              {dailyHours} / {goals.dailyHours} hrs
            </span>
          </div>

          <div className="space-y-2 mt-6">
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${dailyProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1 font-semibold">
              <span>{dailyProgress}% Progress</span>
              <span>{Math.max(0, goals.dailyHours - todayHours).toFixed(1)} hrs left</span>
            </div>
          </div>
        </div>

        {/* Weekly Goal card */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <Award size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-sm">Weekly Study Goal</h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Calculated this week</span>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full">
              {weeklyHours} / {goals.weeklyHours} hrs
            </span>
          </div>

          <div className="space-y-2 mt-6">
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${weeklyProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1 font-semibold">
              <span>{weeklyProgress}% Progress</span>
              <span>{Math.max(0, goals.weeklyHours - weeklyHours).toFixed(1)} hrs left</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Goals Card */}
      <div className="lg:col-span-1 p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm h-fit">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Modify Targets</h2>

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                Daily Goal (Hours)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={dailyVal}
                onChange={(e) => setDailyVal(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                Weekly Goal (Hours)
              </label>
              <input
                type="number"
                step="1"
                min="1"
                max="168"
                value={weeklyVal}
                onChange={(e) => setWeeklyVal(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
              />
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Set clear study goals to build discipline and maintain your focus habits.
            </p>
            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:scale-[1.02] active:scale-98 transition-all duration-205"
            >
              Adjust Goals
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
