import React, { useEffect, useState } from 'react';
import { Fire } from 'lucide-react';
import { getStudyStreak } from '@/utils/analytics';
import { getAllSessions, getStreak } from '@/utils/storage';

/**
 * StreakDisplay – visualises study streak information.
 * Features:
 *   • Current consecutive‑day streak.
 *   • Best (all‑time) streak.
 *   • 14‑day activity timeline (filled day = session logged).
 *   • Motivational message when the streak increases.
 *   • Styled with a flame icon and Tailwind classes.
 */
const StreakDisplay = () => {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [activityDays, setActivityDays] = useState([]); // array of date strings "YYYY-MM-DD"
  const [showMotivation, setShowMotivation] = useState(false);
  const [prevStreak, setPrevStreak] = useState(0);

  // Helper: generate last N dates (including today) in YYYY‑MM‑DD format
  const getLastNDates = (n) => {
    const dates = [];
    const today = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  // Refresh data – called on mount and when storage changes
  const refreshData = () => {
    const streak = getStudyStreak();
    setCurrentStreak(streak);
    // compare with previous to trigger motivation
    if (streak > prevStreak) {
      setShowMotivation(true);
      setTimeout(() => setShowMotivation(false), 5000);
    }
    setPrevStreak(streak);

    const storedStreak = getStreak();
    setBestStreak(storedStreak?.max ?? streak);

    const sessions = getAllSessions();
    const datesWithSession = new Set(
      sessions.map((s) => new Date(s.timestamp).toISOString().split('T')[0])
    );
    const last14 = getLastNDates(14);
    setActivityDays(last14.map((d) => datesWithSession.has(d)));
  };

  useEffect(() => {
    refreshData();
    // Listen for storage events (other tabs/component updates)
    const handler = () => refreshData();
    window.addEventListener('storage', handler);
    // Simple daily timer – re‑run at midnight
    const now = new Date();
    const msUntilMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
    const midnightTimer = setTimeout(refreshData, msUntilMidnight);
    return () => {
      window.removeEventListener('storage', handler);
      clearTimeout(midnightTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6 bg-gray-900 rounded-xl shadow-lg border border-gray-800 text-white">
      <div className="flex items-center mb-4">
        <Fire className="text-amber-400 mr-2" size={28} />
        <h2 className="text-2xl font-bold">Study Streak</h2>
      </div>
      <p className="text-xl mb-2">Current: {currentStreak} day{currentStreak !== 1 && 's'}</p>
      <p className="text-lg mb-4">Best Streak: {bestStreak} day{bestStreak !== 1 && 's'}</p>

      {/* 14‑day activity grid */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {activityDays.map((hasSession, idx) => (
          <div
            key={idx}
            className={`h-8 w-8 rounded transition-colors duration-200 ${hasSession ? 'bg-emerald-500' : 'bg-gray-700'} `}
            title={new Date(Date.now() - (13 - idx) * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          />
        ))}
      </div>

      {showMotivation && (
        <div className="mt-2 p-2 bg-emerald-600/20 text-emerald-300 rounded animate-pulse">
          🎉 Great job! Your streak just grew – keep the momentum!
        </div>
      )}
    </div>
  );
};

export default StreakDisplay;
