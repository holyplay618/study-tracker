import React, { useState } from 'react';
import { Plus, Trash2, BookOpen, Clock } from 'lucide-react';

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

export default function SubjectManager({ subjects, onSaveSubjects }) {
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState(PRESET_COLORS[0]);
  const [newSubHours, setNewSubHours] = useState(10);
  const [error, setError] = useState('');

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubName.trim()) {
      setError('Subject name cannot be empty.');
      return;
    }
    
    // Check for duplicates
    if (subjects.some(s => s.name.toLowerCase() === newSubName.trim().toLowerCase())) {
      setError('This subject already exists.');
      return;
    }

    const newSub = {
      id: `subj-${Date.now()}`,
      name: newSubName.trim(),
      color: newSubColor,
      targetHours: parseInt(newSubHours, 10) || 5
    };

    const updated = [...subjects, newSub];
    onSaveSubjects(updated);
    
    // Clear inputs
    setNewSubName('');
    setError('');
  };

  const handleDeleteSubject = (id) => {
    const updated = subjects.filter(s => s.id !== id);
    onSaveSubjects(updated);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Create Subject Card */}
      <div className="lg:col-span-1 p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm h-fit">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Add New Subject</h2>
        
        <form onSubmit={handleAddSubject} className="space-y-5">
          {/* Subject Name */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Subject Name
            </label>
            <input
              type="text"
              placeholder="e.g. Chemistry, Philosophy"
              value={newSubName}
              onChange={(e) => {
                setNewSubName(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
            />
            {error && <p className="text-[10px] text-rose-500 mt-1.5 font-medium">{error}</p>}
          </div>

          {/* Weekly Target Hours */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Weekly Target (Hours)
            </label>
            <div className="relative flex items-center">
              <Clock size={14} className="absolute left-4 text-slate-400" />
              <input
                type="number"
                min="1"
                max="100"
                value={newSubHours}
                onChange={(e) => setNewSubHours(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
              />
            </div>
          </div>

          {/* Theme Color Presets */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Theme Color
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setNewSubColor(c)}
                  className={`w-full h-8 rounded-lg relative hover:scale-105 active:scale-95 transition-transform`}
                  style={{ backgroundColor: c }}
                >
                  {newSubColor === c && (
                    <div className="absolute inset-0 m-auto w-2.5 h-2.5 bg-white rounded-full shadow-sm"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/10 hover:scale-[1.02] active:scale-98 transition-all duration-200"
          >
            <Plus size={16} />
            <span>Create Subject</span>
          </button>
        </form>
      </div>

      {/* List Subjects Card */}
      <div className="lg:col-span-2 p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Subject List</h2>
        
        <div className="space-y-3">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-850/20 border border-slate-100 dark:border-slate-800 rounded-2xl"
            >
              <div className="flex items-center space-x-4">
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: sub.color }}
                ></div>
                <div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                    {sub.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center mt-0.5">
                    <Clock size={10} className="mr-1" />
                    Target: {sub.targetHours} hours/week
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                onClick={() => handleDeleteSubject(sub.id)}
                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                title="Remove Subject"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          {subjects.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <BookOpen size={36} className="text-slate-300 dark:text-slate-700 mb-2" />
              <p className="text-xs text-slate-400 dark:text-slate-500">
                No subjects defined yet. Add one to track your studies!
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
