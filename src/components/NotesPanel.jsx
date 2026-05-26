import React, { useState, useEffect } from 'react';
import { FileText, Save, Trash2, CheckCircle } from 'lucide-react';

export default function NotesPanel() {
  const [note, setNote] = useState(() => {
    return localStorage.getItem('study_tracker_scratchpad') || '';
  });
  const [savedStatus, setSavedStatus] = useState(false);

  // Autosave notes
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('study_tracker_scratchpad', note);
      if (note) {
        setSavedStatus(true);
        const resetStatus = setTimeout(() => setSavedStatus(false), 2000);
        return () => clearTimeout(resetStatus);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [note]);

  const handleClear = () => {
    setNote('');
    localStorage.removeItem('study_tracker_scratchpad');
  };

  const insertTemplate = (type) => {
    let template = '';
    if (type === 'todo') {
      template = '\n### Today\'s Targets\n- [ ] Task 1\n- [ ] Task 2\n- [ ] Task 3\n';
    } else if (type === 'summary') {
      template = '\n### Session Summary\n- **Key Concept:** \n- **Key Takeaways:** \n- **Next Steps:** \n';
    }
    setNote(prev => prev + template);
  };

  return (
    <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-primary-500/10 text-primary-500 rounded-xl">
            <FileText size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Focus Scratchpad</h2>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">Auto-saves your thoughts</span>
          </div>
        </div>

        {/* Saved status indicators */}
        <div className="flex items-center space-x-2 text-[10px]">
          {savedStatus && (
            <span className="flex items-center text-emerald-500 font-semibold animate-fade-in">
              <CheckCircle size={10} className="mr-1" />
              Saved
            </span>
          )}
          <button
            onClick={handleClear}
            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
            title="Clear Scratchpad"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Template helpers */}
      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => insertTemplate('todo')}
          className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors"
        >
          + Add Todo List
        </button>
        <button
          onClick={() => insertTemplate('summary')}
          className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors"
        >
          + Add Summary Layout
        </button>
      </div>

      {/* Editor text area */}
      <div className="relative">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Jot down formulas, concepts, or reminders here while working..."
          rows={10}
          className="w-full p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-350 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none"
        ></textarea>
        
        {/* Character Counter */}
        <span className="absolute bottom-3 right-4 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
          {note.length} chars
        </span>
      </div>
    </div>
  );
}
