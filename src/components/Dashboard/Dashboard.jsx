import React, { useEffect, useState } from 'react';
import {
  getTotalStudyHours,
  getHoursBySubject,
  getDailyBreakdown,
  getMostStudiedSubject,
  getStudyStreak,
  getWeeklyTotal,
  getGoalProgress,
} from '../../utils/analytics';
import { getSubjects } from '../../utils/storage';

/**
 * Simple bar component for displaying a horizontal bar with a label and value.
 * Width is calculated as a percentage of the maximum value in the dataset.
 */
const HorizontalBar = ({ label, value, max, color }) => {
  const widthPercent = max ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span>{value.toFixed(1)}h</span>
      </div>
      <div className="w-full bg-gray-200 rounded h-4">
        <div
          className="h-4 rounded"
          style={{ width: `${widthPercent}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [totalWeek, setTotalWeek] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mostStudied, setMostStudied] = useState('');
  const [subjectHours, setSubjectHours] = useState({});
  const [dailyBreakdown, setDailyBreakdown] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    // Load static subject list for colors
    setSubjects(getSubjects());
    // Load analytics data
    const loadData = () => {
      setTotalWeek(getWeeklyTotal());
      setStreak(getStudyStreak());
      setMostStudied(getMostStudiedSubject());
      setSubjectHours(getHoursBySubject());
      setDailyBreakdown(getDailyBreakdown());
    };
    loadData();
    // Simple refresh when a new session is added – rely on storage event
    const handler = () => loadData();
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  // Helper to get color for a subject name
  const getColorForSubject = name => {
    const subj = subjects.find(s => s.name === name);
    return subj ? subj.color : '#6b7280'; // fallback gray
  };

  const maxSubjectHours = Math.max(...Object.values(subjectHours), 0);
  const maxDailyHours = Math.max(...dailyBreakdown.map(d => d.hours), 0);

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Top Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-6 flex flex-col justify-center items-center">
          <h2 className="text-xl font-semibold mb-2">Total Hours This Week</h2>
          <p className="text-3xl font-bold text-indigo-600">{totalWeek.toFixed(1)}h</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 flex flex-col justify-center items-center">
          <h2 className="text-xl font-semibold mb-2">Longest Streak</h2>
          <p className="text-3xl font-bold text-green-600">{streak} days</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 flex flex-col justify-center items-center">
          <h2 className="text-xl font-semibold mb-2">Most Studied</h2>
          <p className="text-3xl font-bold text-blue-600">{mostStudied}</p>
        </div>
      </div>

      {/* Middle Section – Subject Breakdown */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">Study Hours by Subject</h2>
        {Object.entries(subjectHours).length === 0 && (
          <p className="text-gray-500">No subjects logged yet.</p>
        )}
        {Object.entries(subjectHours).map(([name, hours]) => (
          <HorizontalBar
            key={name}
            label={name}
            value={hours}
            max={maxSubjectHours}
            color={getColorForSubject(name)}
          />
        ))}
      </div>

      {/* Bottom Section – Daily Breakdown */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">Last 7 Days</h2>
        {dailyBreakdown.length === 0 && (
          <p className="text-gray-500">No activity recorded for the last week.</p>
        )}
        {dailyBreakdown.map(day => (
          <HorizontalBar
            key={day.date}
            label={day.date}
            value={day.hours}
            max={maxDailyHours}
            color="#10b981"
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
