import React from 'react';
import { Flame, Trophy, Check, X } from 'lucide-react';
import { storage } from '../utils/storage';

/**
 * StreakDisplay – shows the current study streak and the personal record.
 * Props:
 *   { number } streak – current streak length in days (optional, defaults to stored value).
 */
export default function StreakDisplay({ streak: propStreak }) {
  // Retrieve persisted streak information; fall back to prop if provided.
  const persisted = storage.getStreak();
  const current = propStreak ?? persisted?.current ?? 0;
  const max = persisted?.max ?? 0;

  // Determine the message based on the current streak.
  const getMessage = () => {
    if (current === 0) {
      return {
        title: 'Ready to start?',
        desc: 'Log a focus session today to start a new study streak!'
      };
    }
    if (current < 3) {
      return { title: 'Off to a great start!', desc: 'Keep the flame burning. Study again tomorrow!' };
    }
    if (current < 7) {
      return { title: 'You are on fire!', desc: 'Outstanding dedication. A full week is just around the corner!' };
    }
    return { title: 'Legendary Focus!', desc: 'You have completed a full week of consistent study. Incredible job!' };
  };

  const { title, desc } = getMessage();

  // Build a simple 7‑day preview – assumes no session data is needed for the UI.
  const getLast7Days = () => {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const list = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      list.push({
        dayName: daysOfWeek[date.getDay()],
        dateNum: date.getDate(),
        // No session data – mark as studied only if within the current streak range.
        isStudied: i < current
      });
    }
    return list;
  };

  const last7Days = getLast7Days();

  return (
    <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
      {/* Current streak panel */}
      <div className="flex items-center space-x-5 mb-4">
        <div className={`p-4 bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-2xl shadow-lg ${current > 0 ? 'animate-pulse-slow' : ''}`}>
          <Flame size={32} fill={current > 0 ? 'currentColor' : 'none'} />
        </div>
        <div>
          <div className="flex items-baseline space-x-1">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">{current}</span>
            <span className="text-xs font-semibold text-slate-400">days streak</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">{desc}</p>
        </div>
      </div>

      {/* Personal record */}
      <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-850 px-4 py-3 rounded-2xl border border-slate-100 dark:border-slate-800 mb-4">
        <Trophy className="text-amber-500" size={18} />
        <div>
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Personal Record</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{max} days focus</span>
        </div>
      </div>

      {/* 7‑day habit tracker */}
      <div>
        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">Habit Tracker (Last 7 Days)</label>
        <div className="grid grid-cols-7 gap-2">
          {last7Days.map((day, i) => (
            <div
              key={i}
              className={`flex flex-col items-center p-3 rounded-2xl border transition-colors ${day.isStudied ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/60 text-slate-400'}`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider mb-1">{day.dayName}</span>
              <span className="text-md font-extrabold mb-3">{day.dateNum}</span>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center border shadow-sm ${day.isStudied ? 'bg-gradient-to-br from-orange-500 to-red-500 border-orange-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}
              >
                {day.isStudied ? <Check size={12} strokeWidth={3} /> : <X size={10} strokeWidth={2} className="opacity-30" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
