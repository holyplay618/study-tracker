import React, { useState, useEffect } from 'react';
import { Sun, Moon, Play, Pause, StopCircle, RefreshCw, Trash2, Edit } from 'lucide-react';
import { storage } from '../utils/storage';
import { deleteSession, updateSession } from '../utils/storage';

/**
 * StudyArea – full featured timer and session tracker.
 * Implements normal and Pomodoro modes, subject selection, notes, and daily stats.
 */
export default function StudyArea({ settings, subjects, activeSubjectId, setActiveSubjectId, onSessionComplete, sessions, goals, onSaveGoals, streak, onDeleteSession, onUpdateSession }) {
  // ==== Core timer state ====
  const [mode, setMode] = useState('normal'); // 'normal' | 'pomodoro'
  const [sessionMinutes, setSessionMinutes] = useState(30); // for normal mode
  const [timeLeft, setTimeLeft] = useState(sessionMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  // Pomodoro specifics
  const [pomodoroPhase, setPomodoroPhase] = useState('work'); // 'work' | 'break'
  const [pomodoroCount, setPomodoroCount] = useState(0);

  // Session capture
  const [subjectId, setSubjectId] = useState(activeSubjectId || '');
  const [notes, setNotes] = useState('');

  // Stats & logs
  const [todaySessions, setTodaySessions] = useState([]);
  const [editModal, setEditModal] = useState({ open: false, session: null });

  // Load initial data
  useEffect(() => {
    if (!subjectId && subjects.length > 0) setSubjectId(subjects[0].id);
    // sync with parent activeSubjectId
    if (activeSubjectId && subjectId !== activeSubjectId) setSubjectId(activeSubjectId);
  }, [subjects, activeSubjectId]);

  // Sync today's sessions when the global sessions list changes
  useEffect(() => {
    refreshToday();
  }, [sessions]);

  // Keep timer in sync with selected duration
  useEffect(() => {
    if (mode === 'normal') {
      setTimeLeft(sessionMinutes * 60);
    } else {
      // Pomodoro defaults
      const workSec = 25 * 60;
      const breakSec = 5 * 60;
      setTimeLeft(pomodoroPhase === 'work' ? workSec : breakSec);
    }
  }, [mode, sessionMinutes, pomodoroPhase]);

  // Countdown effect
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimerEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, mode, pomodoroPhase]);

  const formatTime = sec => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleTimerEnd = () => {
    if (mode === 'pomodoro') {
      // Switch phase automatically
      const nextPhase = pomodoroPhase === 'work' ? 'break' : 'work';
      setPomodoroPhase(nextPhase);
      // Increment count only after a work phase completes
      if (pomodoroPhase === 'work') setPomodoroCount(c => c + 1);
      setIsRunning(true); // auto‑start next phase
    } else {
      // Normal mode – stop timer
      setIsRunning(false);
    }
  };

  const startTimer = () => setIsRunning(true);
  const pauseTimer = () => setIsRunning(false);
  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'normal') setTimeLeft(sessionMinutes * 60);
    else setTimeLeft(pomodoroPhase === 'work' ? 25 * 60 : 5 * 60);
  };

  const toggleMode = () => {
    const newMode = mode === 'normal' ? 'pomodoro' : 'normal';
    setMode(newMode);
    setIsRunning(false);
    // Reset pomodoro specifics when leaving pomodoro
    if (newMode === 'normal') {
      setPomodoroPhase('work');
      setPomodoroCount(0);
    }
  };

  const handleSaveSession = () => {
    const durationSec = mode === 'normal' 
      ? (sessionMinutes * 60 - timeLeft) 
      : ((pomodoroPhase === 'work' ? 25 * 60 : 5 * 60) - timeLeft);
    const duration = Math.max(0, durationSec);
    const selectedSubject = subjects.find(s => s.id === subjectId) || subjects[0];
    const subjectName = selectedSubject ? selectedSubject.name : 'Other';
    const timestampStr = new Date().toISOString();
    const dateStr = timestampStr.split('T')[0];

    const sessionData = {
      id: `sess-${Date.now()}`,
      subject: subjectName,
      subjectId: subjectId || (selectedSubject ? selectedSubject.id : ''),
      duration,
      timestamp: timestampStr,
      notes,
      date: dateStr,
      mode,
    };
    onSessionComplete(sessionData);
    setNotes('');
    resetTimer();
  };

  const refreshToday = () => {
  const today = sessions.filter(s => {
    const sessionDate = new Date(s.timestamp).toLocaleDateString();
    const todayDate = new Date().toLocaleDateString();
    return sessionDate === todayDate;
  });
  setTodaySessions(today);
};

  const handleDelete = id => {
    if (onDeleteSession) {
      onDeleteSession(id);
    } else {
      deleteSession(id);
      refreshToday();
    }
  };

  const openEdit = session => {
    setEditModal({ open: true, session });
  };

  const closeEdit = () => {
    setEditModal({ open: false, session: null });
  };

  const saveEdit = () => {
    const { session } = editModal;
    if (!session) return;
    if (onUpdateSession) {
      onUpdateSession(session.id, { notes: session.notes });
    } else {
      updateSession(session.id, { notes: session.notes });
      refreshToday();
    }
    closeEdit();
  };

  // ==== Statistics ====
  const totalMinutes = Math.round(todaySessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 60);
  const sessionCount = todaySessions.length;
  const avgLength = sessionCount ? (totalMinutes / sessionCount).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gray-900 bg-gradient-to-b from-gray-800 to-gray-900 text-gray-100 p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-blue-400">Study Area</h1>
        <button
          onClick={toggleMode}
          className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500 transition"
        >
          Switch to {mode === 'normal' ? 'Pomodoro' : 'Normal'}
        </button>
      </header>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left – Timer */}
        <section className="lg:col-span-2 bg-gray-800 rounded-lg p-6 flex flex-col items-center">
          <div className="text-6xl font-mono text-blue-400 mb-4">{formatTime(timeLeft)}</div>
          <div className="flex space-x-3 mb-4">
            <button
              onClick={startTimer}
              disabled={isRunning}
              className="flex items-center px-4 py-2 bg-green-600 rounded hover:bg-green-500 disabled:opacity-50"
            >
              <Play size={18} className="mr-1" /> Start
            </button>
            <button
              onClick={pauseTimer}
              disabled={!isRunning}
              className="flex items-center px-4 py-2 bg-yellow-500 rounded hover:bg-yellow-400 disabled:opacity-50"
            >
              <Pause size={18} className="mr-1" /> Pause
            </button>
            <button
              onClick={resetTimer}
              className="flex items-center px-4 py-2 bg-gray-600 rounded hover:bg-gray-500"
            >
              <RefreshCw size={18} className="mr-1" /> Reset
            </button>
          </div>

          {/* Mode‑specific controls */}
          {mode === 'normal' && (
            <div className="flex items-center space-x-2 mt-2">
              <label className="text-sm">Duration (min):</label>
              <input
                type="number"
                min={1}
                max={180}
                value={sessionMinutes}
                onChange={e => setSessionMinutes(Math.max(1, Math.min(180, Number(e.target.value))))}
                className="w-16 px-2 py-1 rounded bg-gray-700 text-white"
              />
            </div>
          )}
        </section>

        {/* Right – Quick stats */}
        <section className="space-y-4">
          <div className="bg-gray-800 rounded border border-blue-600 p-4">
            <h2 className="text-sm font-semibold text-blue-300 mb-2">Today's Total Minutes</h2>
            <p className="text-2xl font-bold text-blue-200">{totalMinutes}</p>
          </div>
          <div className="bg-gray-800 rounded border border-blue-600 p-4">
            <h2 className="text-sm font-semibold text-blue-300 mb-2">Sessions Count</h2>
            <p className="text-2xl font-bold text-blue-200">{sessionCount}</p>
          </div>
          <div className="bg-gray-800 rounded border border-blue-600 p-4">
            <h2 className="text-sm font-semibold text-blue-300 mb-2">Average Length (min)</h2>
            <p className="text-2xl font-bold text-blue-200">{avgLength}</p>
          </div>
        </section>
      </div>

      {/* Subject & Notes */}
      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div>
          <label className="block mb-1 text-sm font-medium">Subject</label>
          <select
  value={subjectId}
  onChange={e => {
    setSubjectId(e.target.value);
    setActiveSubjectId(e.target.value);
  }}
  className="w-full bg-gray-800 text-gray-100 p-2 rounded"
>
            {subjects.map(s => (
              <option key={s.id} value={s.id}> {s.name} </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block mb-1 text-sm font-medium">Notes (max 500 chars)</label>
          <textarea
            maxLength={500}
            rows={4}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full bg-gray-800 text-gray-100 p-2 rounded resize-none"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={handleSaveSession}
          className="px-6 py-2 bg-blue-600 rounded hover:bg-blue-500 transition"
        >
          Stop &amp; Save
        </button>
      </div>

      {/* Session Log */}
      <section className="mt-8">
        <h2 className="text-xl font-bold mb-4 text-blue-300">Today's Sessions</h2>
        {todaySessions.length === 0 ? (
          <p className="text-gray-400">No sessions logged yet.</p>
        ) : (
          <ul className="space-y-3">
            {todaySessions.map(session => (
              <li
                key={session.id}
                className="bg-gray-800 rounded p-3 flex justify-between items-center"
              >
                <div>
                  <p className="text-sm text-blue-200">
                    {session.subject} — {Math.round((session.duration || 0) / 60)} min
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex space-x-2 items-center">
                  <button
                    onClick={() => openEdit(session)}
                    className="p-1 text-yellow-400 hover:text-yellow-300"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(session.id)}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Edit Modal */}
      {editModal.open && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
          <div className="bg-gray-800 rounded-lg w-11/12 max-w-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-blue-300">Edit Notes</h3>
            <textarea
              maxLength={500}
              rows={6}
              value={editModal.session.notes}
              onChange={e =>
                setEditModal(prev => ({
                  ...prev,
                  session: { ...prev.session, notes: e.target.value },
                }))
              }
              className="w-full bg-gray-700 text-gray-100 p-2 rounded"
            />
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={closeEdit}
                className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
