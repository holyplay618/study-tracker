import React, { useState } from 'react';
import { Trash2, Calendar, Clock, Filter, AlertTriangle } from 'lucide-react';
import { formatTime } from '../utils/timerUtils';

export default function SessionLog({ sessions, subjects, onClearSessions }) {
  const [filterSubjectId, setFilterSubjectId] = useState('all');
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Subject lookup helper
  const getSubjectInfo = (subjId) => {
    const sub = subjects.find(s => s.id === subjId);
    return sub || { name: 'Other', color: '#64748b' };
  };

  const filteredSessions = filterSubjectId === 'all'
    ? sessions
    : sessions.filter(s => s.subjectId === filterSubjectId);

  // Formatting date nicely
  const formatSessionDate = (isoString) => {
    const date = new Date(isoString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${timeStr}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${timeStr}`;
    } else {
      return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${timeStr}`;
    }
  };

  return (
    <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Study Sessions Log</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Review your logged study history</p>
        </div>

        {/* Filter and Clear Buttons */}
        <div className="flex items-center space-x-3 self-end sm:self-auto">
          {/* Subject Filter */}
          <div className="relative flex items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Filter size={12} className="mr-2 text-slate-400" />
            <select
              value={filterSubjectId}
              onChange={(e) => setFilterSubjectId(e.target.value)}
              className="bg-transparent border-none outline-none font-medium pr-4 focus:ring-0 cursor-pointer"
            >
              <option value="all">All Subjects</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Delete All button */}
          {sessions.length > 0 && (
            <button
              onClick={() => setShowConfirmClear(true)}
              className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl border border-rose-500/10 hover:border-rose-500/20 active:scale-95 transition-all duration-200"
              title="Clear all logs"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal overlay */}
      {showConfirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center space-x-3 text-amber-500 mb-4">
              <AlertTriangle size={24} />
              <h3 className="text-md font-bold text-slate-800 dark:text-white">Clear Study History?</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              This action will permanently delete all your logged study sessions. Streaks and goals may reset or recalculate.
            </p>
            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClearSessions();
                  setShowConfirmClear(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 rounded-xl shadow-md transition-colors"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sessions list */}
      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
        {filteredSessions.map((session) => {
          const subject = getSubjectInfo(session.subjectId);
          return (
            <div
              key={session.id}
              className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 rounded-2xl hover:scale-[1.005] transition-all duration-200"
            >
              <div className="flex items-center space-x-4">
                {/* Status Dot */}
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: subject.color }}
                ></div>
                <div>
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {subject.name}
                  </h4>
                  <div className="flex items-center space-x-3 text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                    <span className="flex items-center">
                      <Calendar size={10} className="mr-1" />
                      {formatSessionDate(session.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 font-semibold text-xs py-1 px-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl">
                <Clock size={12} className="text-slate-400 mr-1" />
                <span>{formatTime(session.duration)}</span>
              </div>
            </div>
          );
        })}

        {filteredSessions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Clock size={32} className="text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-xs text-slate-400 dark:text-slate-500">
              No sessions found for the current selection.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
