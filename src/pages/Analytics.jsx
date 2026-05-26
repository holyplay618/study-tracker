import React from 'react';
import { BarChart3, TrendingUp, Calendar, Clock, Award } from 'lucide-react';
import { getSubjectBreakdown, getWeeklyStudyHistory, calculateTotalHours } from '../utils/analytics';
import SessionLog from '../components/SessionLog/SessionLog';

export default function Analytics({ sessions, subjects, goals, onClearSessions }) {
  const weeklyHistory = getWeeklyStudyHistory(sessions);
  const subjectBreakdown = getSubjectBreakdown(sessions, subjects);
  const totalHours = parseFloat(calculateTotalHours(sessions));

  // Calculate weekly target progress
  const weeklyTarget = goals.weeklyHours;
  const weeklyProgressPercentage = Math.min(Math.round((totalHours / weeklyTarget) * 100), 100);

  // Find max hours studied in a single day (for scaling bar heights)
  const maxDayHours = Math.max(...weeklyHistory.map(day => day.hours), 1);

  return (
    <div className="space-y-8">
      {/* Overview Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Weekly Progress Overview */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm md:col-span-2">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <TrendingUp size={16} className="mr-2 text-primary-500" />
            <span>Weekly Target Tracking</span>
          </h2>
          
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Total Logged This Week</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {totalHours} / {weeklyTarget} hrs
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden mb-4">
            <div
              className="bg-gradient-to-r from-primary-500 to-indigo-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${weeklyProgressPercentage}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
            You've completed <span className="font-bold text-slate-600 dark:text-slate-300">{weeklyProgressPercentage}%</span> of your weekly target. Let's finish strong!
          </p>
        </div>

        {/* Focus Efficiency Card */}
        <div className="p-6 bg-gradient-to-br from-primary-600 to-indigo-700 text-white rounded-3xl shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-200">Performance</span>
              <Award size={18} className="text-primary-300" />
            </div>
            <h3 className="text-xl font-bold mt-2">Activity Overview</h3>
            <p className="text-xs text-primary-100 mt-2 leading-relaxed">
              Consistent focus intervals lock in knowledge. Keep your study intervals between 25 and 45 minutes for optimal memory retention.
            </p>
          </div>
          <div className="border-t border-white/10 pt-4 mt-4 flex justify-between items-baseline">
            <span className="text-[10px] text-primary-200 font-medium">Logged Sessions</span>
            <span className="text-2xl font-extrabold">{sessions.length}</span>
          </div>
        </div>
      </div>

      {/* Main Analytics Content Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Custom CSS Bar Chart (Weekly Hours) */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-8 flex items-center">
            <BarChart3 size={16} className="mr-2 text-primary-500" />
            <span>Weekly Focus Activity (Hours)</span>
          </h2>

          <div className="h-48 flex items-end justify-between px-2">
            {weeklyHistory.map((day, index) => {
              // Calculate percent height (minimum 8% height so empty bars have a subtle shadow anchor)
              const percentHeight = Math.max((day.hours / maxDayHours) * 100, 8);
              return (
                <div key={index} className="flex flex-col items-center flex-1 group">
                  {/* Tooltip on hover */}
                  <div className="absolute mb-20 transform scale-0 group-hover:scale-100 bg-slate-900 dark:bg-slate-800 text-white text-[10px] font-bold py-1.5 px-2.5 rounded-lg shadow-md transition-all duration-150 z-20 pointer-events-none whitespace-nowrap">
                    {day.hours} hrs ({day.sessionCount} sessions)
                  </div>
                  
                  {/* Bar */}
                  <div
                    className={`w-7 md:w-8 rounded-t-lg transition-all duration-300 relative ${
                      day.hours > 0
                        ? 'bg-gradient-to-t from-primary-600 to-indigo-500 shadow-md shadow-primary-500/10'
                        : 'bg-slate-100 dark:bg-slate-800/40'
                    }`}
                    style={{ height: `${percentHeight}%` }}
                  ></div>
                  
                  {/* Label */}
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-3">
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subject Focus Distribution */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <Clock size={16} className="mr-2 text-primary-500" />
            <span>Focus Time by Subject</span>
          </h2>

          <div className="space-y-5">
            {subjectBreakdown.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-600 dark:text-slate-350">
                  <span className="flex items-center">
                    <span
                      className="w-2.5 h-2.5 rounded-full mr-2.5"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    {item.name}
                  </span>
                  <span>
                    {item.hours} hrs ({item.percentage}%)
                  </span>
                </div>
                {/* Visual bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color
                    }}
                  ></div>
                </div>
              </div>
            ))}

            {subjectBreakdown.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
                <Clock size={28} className="mb-1.5 opacity-50" />
                <p className="text-xs">No focus data has been logged yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Study Sessions Log */}
      <SessionLog />
    </div>
  );
}
