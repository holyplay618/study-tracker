const KEYS = {
  SESSIONS: 'studySessions',
  SETTINGS: 'study_tracker_settings',
  GOALS: 'study_tracker_goals',
  SUBJECTS: 'study_tracker_subjects',
  STREAK: 'study_tracker_streak',
};

const DEFAULT_SETTINGS = {
  pomodoroTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  soundEnabled: true,
  notificationsEnabled: true,
  darkMode: true,
};

const DEFAULT_SUBJECTS = [
  { id: 'subj-1', name: 'Mathematics', color: '#3b82f6', targetHours: 10 },
  { id: 'subj-2', name: 'Computer Science', color: '#8b5cf6', targetHours: 15 },
  { id: 'subj-3', name: 'Physics', color: '#ec4899', targetHours: 8 },
  { id: 'subj-4', name: 'Literature', color: '#10b981', targetHours: 5 },
];

const DEFAULT_GOALS = {
  dailyHours: 4,
  weeklyHours: 25,
};

// 2. getAllSessions() - returns array of all sessions from localStorage
export const getAllSessions = () => {
  try {
    const data = localStorage.getItem(KEYS.SESSIONS);
    const sessions = data ? JSON.parse(data) : [];
    console.log(`[Storage Debug] Retrieved all sessions count: ${sessions.length}`);
    return sessions;
  } catch (error) {
    console.error('[Storage Debug] Error reading all sessions:', error);
    return [];
  }
};

// 1. saveSession(sessionData, notes?) - stores: {id, subject, duration, timestamp, notes}
export const saveSession = (sessionData) => {
  try {
    const sessions = getAllSessions();
    const newSession = {
      id: sessionData.id || `sess-${Date.now()}`,
      subject: sessionData.subject,
      subjectId: sessionData.subjectId || '',
      duration: sessionData.duration,
      timestamp: sessionData.timestamp || new Date().toISOString(),
      notes: sessionData.notes || '',
      date: sessionData.date || new Date().toISOString().split('T')[0]
    };
    sessions.unshift(newSession);
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
    console.log('[Storage] Session saved successfully');
    return true;
  } catch (error) {
    console.error('[Storage] Error saving session:', error);
    return false;
  }
};

// 3. getSessionsToday() - returns sessions from today
export const getSessionsToday = () => {
  try {
    const sessions = getAllSessions();
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySessions = sessions.filter(session => {
      const dateStr = new Date(session.timestamp).toISOString().split('T')[0];
      return dateStr === todayStr;
    });
    console.log(`[Storage Debug] Retrieved today's sessions count: ${todaySessions.length}`);
    return todaySessions;
  } catch (error) {
    console.error('[Storage Debug] Error filtering sessions for today:', error);
    return [];
  }
};

// 4. deleteSession(id) - removes a session
export const deleteSession = (id) => {
  try {
    const sessions = getAllSessions();
    const updatedSessions = sessions.filter(session => session.id !== id);
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updatedSessions));
    console.log(`[Storage] Deleted session ${id}`);
    return true;
  } catch (error) {
    console.error(`[Storage] Error deleting session ${id}:`, error);
    return false;
  }
};

// 5. getSessionsBySubject(subjectName) - filters sessions by subject name
export const getSessionsBySubject = (subjectName) => {
  try {
    const sessions = getAllSessions();
    const filtered = sessions.filter(
      session => session.subject && session.subject.toLowerCase() === subjectName.toLowerCase()
    );
    console.log(`[Storage Debug] Found ${filtered.length} sessions for subject: ${subjectName}`);
    return filtered;
  } catch (error) {
    console.error(`[Storage Debug] Error filtering sessions by subject ${subjectName}:`, error);
    return [];
  }
};

// 6. updateSession(id, data) - updates a session
export const updateSession = (id, data) => {
  try {
    const sessions = getAllSessions();
    const index = sessions.findIndex(session => session.id === id);
    if (index !== -1) {
      sessions[index] = { ...sessions[index], ...data };
      localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
      console.log(`[Storage] Updated session ${id}`);
      return true;
    }
    console.warn(`[Storage] Session ${id} not found`);
    return false;
  } catch (error) {
    console.error(`[Storage] Error updating session ${id}:`, error);
    return false;
  }
};

// App compatibility helpers:
export const getSessions = getAllSessions;
export const clearAllSessions = () => {
  try {
    localStorage.removeItem(KEYS.SESSIONS);
    console.log('[Storage] All sessions cleared');
    return true;
  } catch (error) {
    console.error('[Storage] Error clearing sessions:', error);
    return false;
  }
};
// export const clearSessions = clearAllSessions; // removed per spec

export const getSettings = () => {
  try {
    const stored = localStorage.getItem(KEYS.SETTINGS);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings', e);
  }
};

export const getSubjects = () => {
  try {
    const stored = localStorage.getItem(KEYS.SUBJECTS);
    return stored ? JSON.parse(stored) : DEFAULT_SUBJECTS;
  } catch {
    return DEFAULT_SUBJECTS;
  }
};

export const saveSubjects = (subjects) => {
  try {
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));
  } catch (e) {
    console.error('Error saving subjects', e);
  }
};

export const getGoals = () => {
  try {
    const stored = localStorage.getItem(KEYS.GOALS);
    return stored ? JSON.parse(stored) : DEFAULT_GOALS;
  } catch {
    return DEFAULT_GOALS;
  }
};

export const saveGoals = (goals) => {
  try {
    localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  } catch (e) {
    console.error('Error saving goals', e);
  }
};

export const getStreak = () => {
  try {
    const stored = localStorage.getItem(KEYS.STREAK);
    return stored ? JSON.parse(stored) : { current: 0, max: 0, lastStudyDate: null };
  } catch {
    return { current: 0, max: 0, lastStudyDate: null };
  }
};

export const saveStreak = (streak) => {
  try {
    localStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
  } catch (e) {
    console.error('Error saving streak', e);
  }
};

export const storage = {
  saveSession,
  getAllSessions,
  getSessionsToday,
  deleteSession,
  getSessionsBySubject,
  updateSession,
  getSessions,
  clearAllSessions,
  getSettings,
  saveSettings,
  getSubjects,
  saveSubjects,
  getGoals,
  saveGoals,
  getStreak,
  saveStreak,
};
