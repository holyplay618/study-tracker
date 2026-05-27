import { getAllSessions, getSubjects } from './storage';

// Helper to convert seconds to rounded hours (1 decimal)
const secondsToHours = (seconds) => Number((seconds / 3600).toFixed(2));

/**
 * Total study hours across all sessions.
 */
export const getTotalHours = (sessions) => {
  const finalSessions = sessions || getAllSessions();
  const totalSeconds = finalSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  return secondsToHours(totalSeconds);
};

export const getTotalSessions = (sessions) => {
  const finalSessions = sessions || getAllSessions();
  return finalSessions.length;
};

/**
 * Total study hours across all sessions.
 */
export const getTotalStudyHours = getTotalHours;

// Alias for backward compatibility
export const calculateTotalHours = getTotalHours;

/**
 * Hours aggregated by subject name.
 * Returns an object: { [subjectName]: hours }
 */
export const getHoursBySubject = (sessions) => {
  const finalSessions = sessions || getAllSessions();
  const subjects = getSubjects();
  const unknown = 'Other';
  const hoursMap = {};

  // Initialize map with known subjects
  subjects.forEach((sub) => {
    hoursMap[sub.name] = 0;
  });
  hoursMap[unknown] = 0;

  finalSessions.forEach((s) => {
    const sub = subjects.find((subj) => subj.id === s.subjectId);
    const name = sub ? sub.name : (s.subject || unknown);
    hoursMap[name] = (hoursMap[name] || 0) + (s.duration || 0);
  });

  // Convert seconds to hours
  Object.keys(hoursMap).forEach((k) => {
    hoursMap[k] = secondsToHours(hoursMap[k]);
  });
  return hoursMap;
};

/**
 * Daily breakdown for the last 7 days (including today).
 * Returns [{ date: 'YYYY-MM-DD', hours: number }, ...]
 */
export const getDailyBreakdown = (sessions) => {
  const finalSessions = sessions || getAllSessions();
  const result = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const daySessions = finalSessions.filter((s) => {
      const sDate = s.date || (s.timestamp ? s.timestamp.split('T')[0] : '');
      return sDate === dateStr;
    });
    const totalSec = daySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    result.push({ date: dateStr, hours: secondsToHours(totalSec) });
  }
  return result;
};

/**
 * Subject with the most study hours.
 */
export const getMostStudiedSubject = () => {
  const hoursMap = getHoursBySubject();
  let topSubject = null;
  let maxHours = -1;
  Object.entries(hoursMap).forEach(([subject, hrs]) => {
    if (hrs > maxHours) {
      maxHours = hrs;
      topSubject = subject;
    }
  });
  return topSubject;
};

/**
 * Consecutive days with at least one study session up to today.
 */
export const getStudyStreak = (sessions) => {
  const finalSessions = sessions || getAllSessions();
  const studyDays = new Set(
    finalSessions.map((s) => {
      try {
        return s.date || new Date(s.timestamp).toISOString().split('T')[0];
      } catch {
        return '';
      }
    }).filter(d => d !== '')
  );
  let streak = 0;
  let cursor = new Date(); // today
  while (true) {
    const cursorStr = cursor.toISOString().split('T')[0];
    if (studyDays.has(cursorStr)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
};

// Alias for backward compatibility with previous function name
export const calculateStreak = getStudyStreak;

/**
 * Total study hours for the current calendar week (Sunday‑to‑today).
 */
export const getWeeklyTotal = () => {
  const sessions = getAllSessions();
  const now = new Date();
  const startOfWeek = new Date(now);
  // Sunday is 0 in getDay()
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const totalSec = sessions.reduce((sum, s) => {
    const sessionDate = new Date(s.timestamp);
    return sessionDate >= startOfWeek ? sum + (s.duration || 0) : sum;
  }, 0);
  return secondsToHours(totalSec);
};

/**
 * Progress towards a subject‑specific goal (hours).
 * Returns { completed, goal, percentage }
 */
export const getGoalProgress = (subjectName) => {
  const subjects = getSubjects();
  const subject = subjects.find((s) => s.name === subjectName);
  const goal = subject?.targetHours ?? 0;
  const hoursMap = getHoursBySubject();
  const completed = hoursMap[subjectName] ?? 0;
  const percentage = goal ? Math.round((completed / goal) * 100) : 0;
  return { completed, goal, percentage };
};

// Alias for backward compatibility: calculateTotalHours returns total study hours
export const getWeeklyStudyHistory = (sessions) => {
  const result = [];
  const today = new Date();
  // create map of dates for last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const daySessions = sessions.filter(
      (s) => new Date(s.timestamp).toISOString().split('T')[0] === dateStr
    );
    const totalSec = daySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    result.push({ date: dateStr, hours: Number((totalSec / 3600).toFixed(2)) });
  }
  return result;
};

export const getSubjectBreakdown = (sessions, subjects) => {
  const totalSeconds = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const totalHours = Number((totalSeconds / 3600).toFixed(2));
  const hoursMap = {};
  subjects.forEach((sub) => {
    hoursMap[sub.id] = { name: sub.name, color: sub.color, seconds: 0 };
  });
  sessions.forEach((s) => {
    const subId = s.subjectId;
    if (hoursMap[subId]) {
      hoursMap[subId].seconds += s.duration || 0;
    }
  });
  const result = subjects.map((sub) => {
    const hours = Number((hoursMap[sub.id].seconds / 3600).toFixed(2));
    const percentage = totalHours > 0 ? Math.round((hours / totalHours) * 100) : 0;
    return { id: sub.id, name: sub.name, color: sub.color, hours, percentage };
  });
  return result;
};
