import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Brain, Coffee, Clock } from 'lucide-react';
import { formatTime, playBeep } from '../utils/timerUtils';
import { MODES, getNextMode, getModeLabel, getModeDuration } from '../utils/pomodoroUtils';

export default function Timer({ settings, subjects, activeSubjectId, setActiveSubjectId, onSessionComplete }) {
  const [mode, setMode] = useState(MODES.FOCUS);
  const [timeLeft, setTimeLeft] = useState(getModeDuration(MODES.FOCUS, settings));
  const [isRunning, setIsRunning] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(0);
  
  const timerRef = useRef(null);
  const initialDuration = getModeDuration(mode, settings);

  // Reset timer duration when settings or mode change
  useEffect(() => {
    setTimeLeft(getModeDuration(mode, settings));
    setIsRunning(false);
  }, [mode, settings]);

  // Main countdown effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, mode, completedCycles]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    clearInterval(timerRef.current);
    
    // Play audio alert
    if (settings.soundEnabled) {
      playBeep('success');
    }

    if (mode === MODES.FOCUS) {
      // Focus session complete
      const duration = getModeDuration(MODES.FOCUS, settings);
      onSessionComplete({
        id: `sess-${Date.now()}`,
        subjectId: activeSubjectId || (subjects[0] ? subjects[0].id : 'unknown'),
        duration: duration,
        timestamp: new Date().toISOString(),
        mode: MODES.FOCUS
      });

      setCompletedCycles((prev) => prev + 1);
    }

    // Auto-transition to next mode
    const nextMode = getNextMode(mode, completedCycles, settings);
    setMode(nextMode);

    // Auto-start next session if configured
    if (
      (nextMode === MODES.FOCUS && settings.autoStartPomodoros) ||
      (nextMode !== MODES.FOCUS && settings.autoStartBreaks)
    ) {
      setTimeout(() => setIsRunning(true), 500);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(initialDuration);
  };

  const skipSession = () => {
    setIsRunning(false);
    const nextMode = getNextMode(mode, completedCycles, settings);
    setMode(nextMode);
  };

  // Circular progress calculations
  const progress = initialDuration > 0 ? (timeLeft / initialDuration) * 100 : 0;
  const strokeDashoffset = 2 * Math.PI * 90 * (1 - progress / 100);

  // Active mode styling
  const modeColors = {
    [MODES.FOCUS]: {
      text: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-500/10',
      border: 'border-violet-500/20',
      progress: 'stroke-violet-500',
      gradient: 'from-violet-500 to-purple-600',
      glow: 'shadow-violet-500/20'
    },
    [MODES.SHORT_BREAK]: {
      text: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      progress: 'stroke-emerald-500',
      gradient: 'from-emerald-500 to-teal-600',
      glow: 'shadow-emerald-500/20'
    },
    [MODES.LONG_BREAK]: {
      text: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      progress: 'stroke-blue-500',
      gradient: 'from-blue-500 to-indigo-600',
      glow: 'shadow-blue-500/20'
    }
  };

  const activeColor = modeColors[mode];

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xl transition-all duration-300">
      
      {/* Mode Selector Tabs */}
      <div className="flex space-x-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-8 w-full max-w-sm">
        {Object.values(MODES).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all duration-200 ${
              mode === m
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {m === MODES.FOCUS ? (
              <Brain size={14} />
            ) : (
              <Coffee size={14} />
            )}
            <span>{m === MODES.FOCUS ? 'Focus' : m === MODES.SHORT_BREAK ? 'Short Break' : 'Long Break'}</span>
          </button>
        ))}
      </div>

      {/* Circular Progress Container */}
      <div className="relative flex items-center justify-center w-64 h-64 mb-8">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="128"
            cy="128"
            r="90"
            className="stroke-slate-100 dark:stroke-slate-800 fill-none"
            strokeWidth="8"
          />
          {/* Active progress circle */}
          <circle
            cx="128"
            cy="128"
            r="90"
            className={`fill-none transition-all duration-300 ease-linear ${activeColor.progress}`}
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * 90}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Text countdown overlays */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold tracking-tight tabular-nums text-slate-800 dark:text-white select-none">
            {formatTime(timeLeft)}
          </span>
          <span className={`text-xs font-semibold tracking-wider uppercase mt-1 ${activeColor.text}`}>
            {getModeLabel(mode)}
          </span>
          {mode === MODES.FOCUS && (
            <div className="mt-2 px-3 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Session #{completedCycles + 1}
            </div>
          )}
        </div>
      </div>

      {/* Subject Dropdown Selector (Only shown during focus sessions) */}
      {mode === MODES.FOCUS && (
        <div className="w-full max-w-xs mb-8">
          <label className="block text-center text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Focusing on
          </label>
          <select
            value={activeSubjectId || ''}
            onChange={(e) => setActiveSubjectId(e.target.value)}
            disabled={isRunning}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
            {subjects.length === 0 && (
              <option value="">No Subjects Configured</option>
            )}
          </select>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex items-center space-x-4">
        <button
          onClick={resetTimer}
          className="p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-2xl hover:scale-105 active:scale-95 transition-all duration-200"
          title="Reset Session"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={toggleTimer}
          className={`flex items-center justify-center p-5 rounded-2xl text-white shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 ${activeColor.glow} bg-gradient-to-br ${activeColor.gradient}`}
        >
          {isRunning ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={skipSession}
          className="p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-2xl hover:scale-105 active:scale-95 transition-all duration-200"
          title="Skip Mode"
        >
          <SkipForward size={20} />
        </button>
      </div>

    </div>
  );
}
