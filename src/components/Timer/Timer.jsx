import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { saveSession, getSessionsToday } from '../../utils/storage';
import { playBeep } from '../../utils/timerUtils';
import { getPhaseDuration, nextPhase, WORK_MIN, BREAK_MIN } from '../../utils/pomodoroUtils';

export default function Timer() {
  // UI mode: normal or pomodoro
  const [notes, setNotes] = useState('');
  const [mode, setMode] = useState('normal'); // 'normal' | 'pomodoro'
  // Pomodoro specific state
  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [pomodoroCount, setPomodoroCount] = useState(0);

  // For normal mode we allow custom minute input
  const [sessionMinutes, setSessionMinutes] = useState(30);
  // Time left in seconds (derived from mode/phase)
  const [timeLeft, setTimeLeft] = useState(() =>
    mode === 'pomodoro' ? getPhaseDuration('work') : sessionMinutes * 60
  );
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsToday, setSessionsToday] = useState(0);

  const timerRef = useRef(null);

  // Sync sessionMinutes to timeLeft when in normal mode and timer not running
  useEffect(() => {
    if (!isRunning && mode === 'normal') {
      setTimeLeft(sessionMinutes * 60);
    }
  }, [sessionMinutes, isRunning, mode]);

  // Initialise today's session count
  useEffect(() => {
    setSessionsToday(getSessionsToday().length);
  }, []);

  // When mode switches, reset appropriate state
  useEffect(() => {
    if (mode === 'pomodoro') {
      // start fresh pomodoro cycle
      setPhase('work');
      setPomodoroCount(1);
      setTimeLeft(getPhaseDuration('work'));
    } else {
      // normal mode revert to default input minutes
      setIsRunning(false);
      setTimeLeft(sessionMinutes * 60);
    }
  }, [mode, sessionMinutes]);

  // Countdown logic
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  // Handle timer reaching zero
  const handleTimerEnd = () => {
    setIsRunning(false);
    clearInterval(timerRef.current);
    playBeep('success');
    if (mode === 'pomodoro') {
      if (phase === 'work') {
        // Save completed work session
        const durationSec = getPhaseDuration('work');
        saveSession({
          subject: 'Pomodoro Focus',
          duration: durationSec,
          timestamp: new Date().toISOString(),
          notes: `Pomodoro #${pomodoroCount} work completed.`
        });
        // Transition to break automatically
        setPhase('break');
        setTimeLeft(getPhaseDuration('break'));
        setIsRunning(true); // start break timer
      } else {
        // Break finished, start next work phase
        const nextCount = pomodoroCount + 1;
        setPomodoroCount(nextCount);
        setPhase('work');
        setTimeLeft(getPhaseDuration('work'));
        setIsRunning(true);
      }
    } else {
      // Normal mode – save session on completion
      const durationSec = sessionMinutes * 60;
      saveSession({
        subject: 'Normal Study',
        duration: durationSec,
        timestamp: new Date().toISOString(),
        notes: 'Normal study session completed.'
      });
    }
    // Refresh today counter after any save
    setSessionsToday(getSessionsToday().length);
  };

  const startTimer = () => {
    setIsRunning(true);
  };
  const pauseTimer = () => {
    setIsRunning(false);
  };
  const stopTimer = () => {
    if (isRunning || timeLeft < (mode === 'pomodoro' ? getPhaseDuration(phase) : sessionMinutes * 60)) {
      setIsRunning(false);
      clearInterval(timerRef.current);
      // Save partial work only if we are in pomodoro work phase and some time elapsed
      if (mode === 'pomodoro' && phase === 'work') {
        const elapsed = getPhaseDuration('work') - timeLeft;
        if (elapsed > 0) {
          saveSession({
            subject: 'Pomodoro Focus',
            duration: elapsed,
            timestamp: new Date().toISOString(),
            notes: `Pomodoro #${pomodoroCount} stopped early.`
          });
        }
      }
      // Refresh count
      setSessionsToday(getSessionsToday().length);
    }
    // Reset timer to appropriate start value
    if (mode === 'pomodoro') {
      setPhase('work');
      setPomodoroCount(1);
      setTimeLeft(getPhaseDuration('work'));
    } else {
      setTimeLeft(sessionMinutes * 60);
    }
  };
  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'pomodoro') {
      setPhase('work');
      setPomodoroCount(1);
      setTimeLeft(getPhaseDuration('work'));
    } else {
      setTimeLeft(sessionMinutes * 60);
    }
  };

  const formatDisplay = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-2xl w-full max-w-md mx-auto transition-colors duration-300">
      {/* Header with today count */}
      <div className="w-full flex justify-between items-center border-b border-slate-850 pb-4 mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Study Session</span>
        <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
          {sessionsToday} Today
        </div>
      </div>

      {/* Mode toggle */}
      <button
        onClick={() => setMode(prev => prev === 'normal' ? 'pomodoro' : 'normal')}
        disabled={isRunning}
        className="mb-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
      >
        {mode === 'normal' ? 'Switch to Pomodoro' : 'Switch to Normal'}
      </button>

      {/* Pomodoro info */}
      {mode === 'pomodoro' && (
        <div className="flex items-center space-x-4 mb-2 text-sm text-slate-300">
          <span className="font-medium">Phase: {phase === 'work' ? 'Work' : 'Break'}</span>
          <span className="font-medium">Pomodoro #{pomodoroCount}</span>
        </div>
      )}

      {/* Timer display */}
      <div className="text-7xl font-extrabold tracking-tight tabular-nums my-8 select-none font-mono text-slate-100">
        {formatDisplay(timeLeft)}
      </div>

      {/* Session duration input for normal mode */}
      {mode === 'normal' && (
        <div className="w-full mb-4">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Session Duration (min)</label>
          <input
            type="number"
            min="1"
            max="180"
            value={sessionMinutes}
            onChange={e => setSessionMinutes(Math.max(1, parseInt(e.target.value, 10) || 1))}
            disabled={isRunning}
            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
          />
        </div>
      )}

      {/* Controls */}
      <div className="grid grid-cols-2 gap-3 w-full">
        {isRunning ? (
          <button
            onClick={pauseTimer}
            className="flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl transition-all"
          >
            <Pause size={16} fill="currentColor" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            onClick={startTimer}
            className="flex items-center justify-center space-x-2 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/10 transition-all"
          >
            <Play size={16} fill="currentColor" />
            <span>Start</span>
          </button>
        )}
        <button
          onClick={stopTimer}
          className="flex items-center justify-center space-x-2 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 font-bold rounded-xl transition-all"
        >
          <Square size={16} fill="currentColor" />
          <span>Stop</span>
        </button>
        <button
          onClick={resetTimer}
          className="col-span-2 flex items-center justify-center space-x-2 py-2.5 bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-400 hover:text-slate-350 text-xs font-bold rounded-xl border border-slate-800/80 transition-all"
        >
          <RotateCcw size={12} />
          <span>Reset Timer</span>
        </button>
      </div>
    </div>
  );
}
