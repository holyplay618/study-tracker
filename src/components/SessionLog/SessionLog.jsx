import React, { useState, useEffect } from 'react';
import { Trash2, Edit3, Calendar, Clock, FileText, X } from 'lucide-react';
import { getAllSessions, deleteSession, updateSession, getSubjects } from '../../utils/storage';

export default function SessionLog({ sessions: propsSessions, onDeleteSession, onUpdateSession }) {
  const [sessions, setSessions] = useState(() => propsSessions || getAllSessions());
  const [subjects, setSubjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [notesText, setNotesText] = useState('');

  // Initial load of subjects
  useEffect(() => {
    setSubjects(getSubjects());
  }, []);

  // Sync sessions when propsSessions change
  useEffect(() => {
    if (propsSessions) {
      setSessions(propsSessions);
    } else {
      setSessions(getAllSessions());
    }
  }, [propsSessions]);

  const refreshData = () => {
    if (!propsSessions) {
      setSessions(getAllSessions());
    }
    setSubjects(getSubjects());
  };

  const handleDelete = (id) => {
    if (onDeleteSession) {
      onDeleteSession(id);
    } else {
      deleteSession(id);
      refreshData();
    }
  };

  const handleOpenEdit = (session) => {
    setEditingSession(session);
    setNotesText(session.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveNotes = () => {
    if (editingSession) {
      if (onUpdateSession) {
        onUpdateSession(editingSession.id, { notes: notesText });
      } else {
        updateSession(editingSession.id, { notes: notesText });
        refreshData();
      }
      setIsModalOpen(false);
      setEditingSession(null);
    }
  };

  // Helper to match subject name to preset theme color
  const getSubjectColor = (subjectName) => {
    if (!subjectName) return '#64748b';
    const sub = subjects.find(s => s.name.toLowerCase() === subjectName.toLowerCase());
    return sub ? sub.color : '#64748b';
  };

  // Date format: "May 25, 2:30 PM"
  const formatSessionDateTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return 'Unknown date';
    }
  };

  return (
    <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Study Sessions</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Review, delete, or add notes to study logs</p>
      </div>

      {/* Sessions Rows container */}
      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
        {sessions.map((session) => {
          const color = getSubjectColor(session.subject);
          const durationMins = Math.round(session.duration / 60);

          return (
            <div
              key={session.id}
              style={{ borderLeftColor: color }}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-850/20 border-l-[5px] border-y border-r border-slate-100 dark:border-slate-800 rounded-2xl hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-all duration-200 gap-3"
            >
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {session.subject}
                </span>
                
                <div className="flex items-center space-x-3 text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  <span className="flex items-center">
                    <Calendar size={11} className="mr-1.5" />
                    {formatSessionDateTime(session.timestamp)}
                  </span>
                  <span className="flex items-center">
                    <Clock size={11} className="mr-1.5" />
                    {durationMins} mins
                  </span>
                </div>

                {session.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 bg-white/40 dark:bg-slate-900/30 p-2 rounded-lg border border-slate-100 dark:border-slate-800/80 italic flex items-start">
                    <FileText size={12} className="mr-1.5 mt-0.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate max-w-md">{session.notes}</span>
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 self-end sm:self-auto">
                <button
                  onClick={() => handleOpenEdit(session)}
                  className="p-2 text-slate-500 hover:text-primary-500 hover:bg-primary-500/10 rounded-xl transition-all"
                  title="Edit Notes"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(session.id)}
                  className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                  title="Delete Log"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}

        {sessions.length === 0 && (
          <div className="text-center py-16">
            <Clock size={36} className="mx-auto text-slate-350 dark:text-slate-750 mb-3" />
            <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">
              No study sessions yet
            </p>
          </div>
        )}
      </div>

      {/* Edit Notes Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>

            <h3 className="text-md font-bold text-slate-800 dark:text-white mb-2 flex items-center">
              <FileText size={18} className="mr-2 text-primary-500" />
              <span>Session Notes</span>
            </h3>
            <p className="text-[10px] text-slate-400 mb-4 uppercase tracking-wider font-bold">
              {editingSession?.subject} • {formatSessionDateTime(editingSession?.timestamp)}
            </p>

            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Write down any notes, insights, or links for this session..."
              rows={6}
              className="w-full p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-250 dark:border-slate-800 rounded-2xl text-sm leading-relaxed text-slate-750 dark:text-slate-300 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none mb-6"
            ></textarea>

            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNotes}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 rounded-xl shadow-md transition-all hover:scale-102"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
