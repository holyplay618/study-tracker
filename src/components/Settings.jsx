import React, { useState } from 'react';
import { Save, Volume2, VolumeX, RotateCcw, AlertTriangle } from 'lucide-react';
import DarkModeToggle from './Settings/DarkModeToggle';

export default function Settings({ settings, onSaveSettings }) {
  const [formData, setFormData] = useState({ ...settings });
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : parseInt(value, 10) || 0
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(formData);
  };

  const handleResetDefaults = () => {
    const defaults = {
      pomodoroTime: 25,
      shortBreakTime: 5,
      longBreakTime: 15,
      longBreakInterval: 4,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundEnabled: true,
      notificationsEnabled: true,
      darkMode: settings.darkMode
    };
    setFormData(defaults);
    onSaveSettings(defaults);
  };

  return (
    <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Timer Configuration</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Configure focus durations and alerts</p>
        </div>
        <button
          onClick={handleResetDefaults}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl transition-all"
        >
          <RotateCcw size={12} />
          <span>Reset Defaults</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Durations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Focus Duration (min)
            </label>
            <input
              type="number"
              name="pomodoroTime"
              value={formData.pomodoroTime}
              onChange={handleChange}
              min="1"
              max="180"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Short Break (min)
            </label>
            <input
              type="number"
              name="shortBreakTime"
              value={formData.shortBreakTime}
              onChange={handleChange}
              min="1"
              max="60"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Long Break (min)
            </label>
            <input
              type="number"
              name="longBreakTime"
              value={formData.longBreakTime}
              onChange={handleChange}
              min="1"
              max="60"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
            />
          </div>
        </div>

        {/* Intervals */}
        <div>
          <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
            Long Break Interval (cycles)
          </label>
          <input
            type="number"
            name="longBreakInterval"
            value={formData.longBreakInterval}
            onChange={handleChange}
            min="1"
            max="12"
            className="w-24 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300"
          />
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5">
            Number of focus cycles to complete before taking a long break.
          </p>
        </div>

        <hr className="border-slate-100 dark:border-slate-800/80 my-6" />

        {/* Toggles Grid */}
        <div className="space-y-4">
          {/* Sound Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 rounded-2xl">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-slate-100 dark:bg-slate-850 rounded-xl text-slate-500">
                {formData.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </div>
              <div>
                <span className="block text-sm font-bold text-slate-700 dark:text-slate-200">Alert Sound Effects</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Play standard completion chimes</span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                name="soundEnabled"
                checked={formData.soundEnabled}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
            </label>
          </div>

          {/* Auto Start Breaks */}
          <div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 rounded-2xl">
            <div>
              <span className="block text-sm font-bold text-slate-700 dark:text-slate-200">Auto-Start Breaks</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Start breaks automatically after a focus session</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                name="autoStartBreaks"
                checked={formData.autoStartBreaks}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
            </label>
          </div>

          {/* Auto Start Pomodoros */}
          <div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 rounded-2xl">
            <div>
              <span className="block text-sm font-bold text-slate-700 dark:text-slate-200">Auto-Start Pomodoros</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Resume work focus automatically after a break ends</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                name="autoStartPomodoros"
                checked={formData.autoStartPomodoros}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/10 hover:scale-[1.02] active:scale-98 transition-all duration-200"
          >
            <Save size={16} />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
