import React, { useEffect, useState } from 'react';
import { getSubjects, saveSubjects } from '../../utils/storage';
import { getAllSessions } from '../../utils/storage';

/**
 * Helper to get or initialise per‑subject targets stored in localStorage.
 * Structure: { [subjectId]: { weekly: number, monthly: number } }
 */
const loadSubjectGoals = (subjects) => {
  const raw = localStorage.getItem('subjectGoals');
  let goals = {};
  if (raw) {
    try {
      goals = JSON.parse(raw);
    } catch (e) {
      console.error('[GoalsPanel] Failed to parse stored goals:', e);
    }
  }
  // Ensure every subject has an entry with defaults
  subjects.forEach((sub) => {
    if (!goals[sub.id]) {
      goals[sub.id] = { weekly: 5, monthly: 20 };
    }
  });
  return goals;
};

const saveSubjectGoals = (goals) => {
  try {
    localStorage.setItem('subjectGoals', JSON.stringify(goals));
  } catch (e) {
    console.error('[GoalsPanel] Failed to save goals:', e);
  }
};

// Calculate completed hours for a given subject within the last N days
const calculateCompletedHours = (sessions, subjectId, days) => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const totalSec = sessions
    .filter((s) => s.subjectId === subjectId && new Date(s.timestamp) >= cutoff)
    .reduce((sum, s) => sum + (s.duration || 0), 0);
  return totalSec / 3600; // convert to hours
};

const GoalsPanel = () => {
  const [subjects, setSubjects] = useState([]);
  const [goals, setGoals] = useState({});
  const [sessions, setSessions] = useState([]);
  const [editMode, setEditMode] = useState({}); // { [subjectId]: true }

  // Load data on mount and whenever storage changes
  useEffect(() => {
    const subs = getSubjects();
    setSubjects(subs);
    setGoals(loadSubjectGoals(subs));
    setSessions(getAllSessions());
    const handler = () => {
      setSubjects(getSubjects());
      setGoals(loadSubjectGoals(getSubjects()));
      setSessions(getAllSessions());
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const handleGoalChange = (subjectId, field, value) => {
    const updated = {
      ...goals,
      [subjectId]: { ...goals[subjectId], [field]: Number(value) },
    };
    setGoals(updated);
    saveSubjectGoals(updated);
  };

  const toggleEdit = (subjectId) => {
    setEditMode((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Study Goals</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((sub) => {
          const weeklyCompleted = calculateCompletedHours(sessions, sub.id, 7);
          const monthlyCompleted = calculateCompletedHours(sessions, sub.id, 30);
          const targetWeekly = goals[sub.id]?.weekly || 5;
          const targetMonthly = goals[sub.id]?.monthly || 20;
          const weeklyPct = Math.min((weeklyCompleted / targetWeekly) * 100, 100);
          const monthlyPct = Math.min((monthlyCompleted / targetMonthly) * 100, 100);
          const weeklyStatus = weeklyCompleted >= targetWeekly ? 'On track' : 'Behind';
          const monthlyStatus = monthlyCompleted >= targetMonthly ? 'On track' : 'Behind';
          return (
            <div
              key={sub.id}
              className="bg-white rounded-lg shadow p-4 border-l-8"
              style={{ borderColor: sub.color }}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-semibold" style={{ color: sub.color }}>
                  {sub.name}
                </h3>
                <button
                  onClick={() => toggleEdit(sub.id)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {editMode[sub.id] ? 'Done' : 'Edit'}
                </button>
              </div>

              {/* Weekly Goal */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>Weekly Target: {targetWeekly}h</span>
                  <span>{weeklyCompleted.toFixed(1)}h ({weeklyPct.toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-gray-200 h-4 rounded">
                  <div
                    className="bg-green-500 h-4 rounded"
                    style={{ width: `${weeklyPct}%` }}
                  ></div>
                </div>
                <p className={`mt-1 text-sm ${weeklyStatus === 'On track' ? 'text-green-600' : 'text-red-600'}`}>Weekly: {weeklyStatus}</p>
              </div>

              {/* Monthly Goal */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>Monthly Target: {targetMonthly}h</span>
                  <span>{monthlyCompleted.toFixed(1)}h ({monthlyPct.toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-gray-200 h-4 rounded">
                  <div
                    className="bg-green-500 h-4 rounded"
                    style={{ width: `${monthlyPct}%` }}
                  ></div>
                </div>
                <p className={`mt-1 text-sm ${monthlyStatus === 'On track' ? 'text-green-600' : 'text-red-600'}`}>Monthly: {monthlyStatus}</p>
              </div>

              {/* Edit fields */}
              {editMode[sub.id] && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Weekly</label>
                    <input
                      type="number"
                      min="0"
                      value={targetWeekly}
                      onChange={(e) => handleGoalChange(sub.id, 'weekly', e.target.value)}
                      className="mt-1 w-full px-2 py-1 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Monthly</label>
                    <input
                      type="number"
                      min="0"
                      value={targetMonthly}
                      onChange={(e) => handleGoalChange(sub.id, 'monthly', e.target.value)}
                      className="mt-1 w-full px-2 py-1 border rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GoalsPanel;
