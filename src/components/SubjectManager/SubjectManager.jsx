import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, BookOpen, Clock, X, Award } from 'lucide-react';
import { getAllSubjects, saveSubject, deleteSubject, updateSubject } from '../../utils/subjects';
import { getAllSessions } from '../../utils/storage';

const PRESET_COLORS = [
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
];

export default function SubjectManager({ subjects = [], onSaveSubjects }) {
  const [sessions, setSessions] = useState([]);
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [goalHours, setGoalHours] = useState(10);
  const [error, setError] = useState('');

  // Editing state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState(PRESET_COLORS[0]);
  const [editGoalHours, setEditGoalHours] = useState(10);

  useEffect(() => {
    setSessions(getAllSessions());
  }, [subjects]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }

    if (subjects.some(s => s.name.toLowerCase() === name.trim().toLowerCase())) {
      setError('This subject already exists.');
      return;
    }

    saveSubject({ name, color, goalHours });
    setName('');
    setError('');
    
    // Sync with parent state
    if (onSaveSubjects) {
      onSaveSubjects(getAllSubjects());
    }
  };

  const handleDelete = (id) => {
    deleteSubject(id);
    if (onSaveSubjects) {
      onSaveSubjects(getAllSubjects());
    }
  };

  const handleOpenEdit = (sub) => {
    setEditingSub(sub);
    setEditName(sub.name);
    setEditColor(sub.color);
    setEditGoalHours(sub.goalHours);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingSub && editName.trim()) {
      updateSubject(editingSub.id, {
        name: editName.trim(),
        color: editColor,
        goalHours: parseFloat(editGoalHours) || 5
      });
      setIsEditModalOpen(false);
      setEditingSub(null);
      
      if (onSaveSubjects) {
        onSaveSubjects(getAllSubjects());
      }
    }
  };

  // Logged hours calculator
  const getHoursLogged = (subjectName) => {
    const totalSeconds = sessions
      .filter(s => s.subject && s.subject.toLowerCase() === subjectName.toLowerCase())
      .reduce((acc, s) => acc + s.duration, 0);
    return parseFloat((totalSeconds / 3600).toFixed(1));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Add New Subject Card */}
      <div className="lg:col-span-1 p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm h-fit">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Create Subject</h2>
        
        <form onSubmit={handleAdd} className="space-y-5">
          {/* Subject Name */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Subject Name
            </label>
            <input
              type="text"
              placeholder="e.g. History, Biology"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-350 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
            />
            {error && <p className="text-[10px] text-rose-500 mt-1.5 font-medium">{error}</p>}
          </div>

          {/* Goal Hours */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Target Duration (Hours)
            </label>
            <div className="relative flex items-center">
              <Clock size={14} className="absolute left-4 text-slate-400" />
              <input
                type="number"
                min="1"
                max="200"
                value={goalHours}
                onChange={(e) => setGoalHours(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-350 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Presets color grid */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Theme Accent
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-full h-8 rounded-lg relative hover:scale-105 transition-transform"
                  style={{ backgroundColor: c }}
                >
                  {color === c && (
                    <div className="absolute inset-0 m-auto w-2 h-2 bg-white rounded-full shadow-sm"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/10 hover:scale-[1.02] active:scale-98 transition-all duration-200"
          >
            <Plus size={16} />
            <span>Add Subject</span>
          </button>
        </form>
      </div>

      {/* List Subjects Card */}
      <div className="lg:col-span-2 p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Study Subjects</h2>
        
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {subjects.map((sub) => {
            const hoursLogged = getHoursLogged(sub.name);
            const progressPct = Math.min(Math.round((hoursLogged / sub.goalHours) * 100), 100);

            return (
              <div
                key={sub.id}
                className="p-5 bg-slate-50/50 dark:bg-slate-850/20 border border-slate-100 dark:border-slate-800/80 rounded-2xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3.5">
                    {/* Visual Color Square */}
                    <div
                      className="w-4.5 h-4.5 rounded-lg flex-shrink-0 shadow-sm"
                      style={{ backgroundColor: sub.color }}
                    ></div>
                    <div>
                      <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                        {sub.name}
                      </h3>
                      <div className="flex items-center text-[10px] text-slate-405 mt-0.5 font-medium">
                        <Clock size={11} className="mr-1" />
                        <span>Logged: {hoursLogged} hrs • Target: {sub.goalHours} hrs</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(sub)}
                      className="p-2 text-slate-450 hover:text-emerald-500 hover:bg-emerald-500/10 rounded-xl transition-all"
                      title="Edit Subject"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(sub.id)}
                      className="p-2 text-slate-455 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                      title="Delete Subject"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Goal Progress bar */}
                <div className="space-y-1.5">
                  <div className="w-full bg-slate-200 dark:bg-slate-850 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300 shadow-sm"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: sub.color
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>{progressPct}% Progress</span>
                    <span>{Math.max(0, sub.goalHours - hoursLogged).toFixed(1)} hrs remaining</span>
                  </div>
                </div>

              </div>
            );
          })}

          {subjects.length === 0 && (
            <div className="text-center py-16">
              <BookOpen size={36} className="mx-auto text-slate-350 dark:text-slate-700 mb-3" />
              <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                No subjects yet
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Subject Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>

            <h3 className="text-md font-bold text-slate-800 dark:text-white mb-6 flex items-center">
              <Award size={18} className="mr-2 text-emerald-500" />
              <span>Modify Subject</span>
            </h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Goal Hours
                </label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={editGoalHours}
                  onChange={(e) => setEditGoalHours(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Color Theme
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setEditColor(c)}
                      className="w-full h-8 rounded-lg relative hover:scale-105 transition-transform"
                      style={{ backgroundColor: c }}
                    >
                      {editColor === c && (
                        <div className="absolute inset-0 m-auto w-2 h-2 bg-white rounded-full shadow-sm"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-xl shadow-md transition-all hover:scale-102"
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
