import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, Clock, Award, Trash2 } from 'lucide-react';
import { 
  getTotalHours, 
  getTotalSessions, 
  getHoursBySubject, 
  getDailyBreakdown,
  getSubjectBreakdown,
  getWeeklyStudyHistory
} from '../utils/analytics';
import { storage } from '../utils/storage';
import SessionLog from '../components/SessionLog/SessionLog';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function Analytics({ sessions: propsSessions, subjects, goals, onClearSessions, onDeleteSession, onUpdateSession }) {
  const [sessions, setSessions] = useState(() => storage.getAllSessions());

  // Keep state in sync with parent props
  useEffect(() => {
    setSessions(storage.getAllSessions());
  }, [propsSessions]);

  const totalHours = getTotalHours(sessions);
  const totalSessions = getTotalSessions(sessions);
  const dailyBreakdown = getDailyBreakdown(sessions);
  const subjectBreakdown = getSubjectBreakdown(sessions, subjects);

  // Calculate weekly target progress
  const weeklyTarget = goals.weeklyHours || 25;
  const weeklyProgressPercentage = Math.min(Math.round((totalHours / weeklyTarget) * 100), 100);

  // Format daily history for Recharts AreaChart
  const chartData = dailyBreakdown.map(item => {
    try {
      const dateObj = new Date(item.date + 'T00:00:00');
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
      const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        ...item,
        name: dayName,
        label: formattedDate
      };
    } catch {
      return { ...item, name: item.date, label: item.date };
    }
  });

  // Filter out subjects with no study hours for the Pie Chart
  const activeSubjectBreakdown = subjectBreakdown.filter(item => item.hours > 0);

  return (
    <div className="space-y-8">
      {/* Overview Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Weekly Progress Overview */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm md:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center">
              <TrendingUp size={16} className="mr-2 text-primary-500" />
              <span>Weekly Target Tracking</span>
            </h2>
            {onClearSessions && (
              <button
                onClick={onClearSessions}
                className="flex items-center text-xs font-semibold text-rose-500 hover:text-rose-600 transition"
              >
                <Trash2 size={13} className="mr-1" /> Clear All Logs
              </button>
            )}
          </div>
          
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
            <span className="text-2xl font-extrabold">{totalSessions}</span>
          </div>
        </div>
      </div>

      {/* Main Analytics Content Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Focus Activity Chart */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <BarChart3 size={16} className="mr-2 text-primary-500" />
            <span>Weekly Focus Activity (Hours)</span>
          </h2>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/40" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderRadius: '12px', 
                    border: 'none', 
                    color: '#fff',
                    fontSize: '11px'
                  }}
                  labelFormatter={(label, items) => {
                    if (items && items[0]) {
                      return items[0].payload.label;
                    }
                    return label;
                  }}
                  formatter={(value) => [`${value} hrs`]}
                />
                <Area type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Focus Distribution */}
        <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <Clock size={16} className="mr-2 text-primary-500" />
            <span>Focus Time by Subject</span>
          </h2>

          {activeSubjectBreakdown.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
              <Clock size={28} className="mb-1.5 opacity-50" />
              <p className="text-xs">No focus data has been logged yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              {/* Donut Chart */}
              <div className="h-48 flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeSubjectBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="hours"
                    >
                      {activeSubjectBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: '#0f172a', 
                        borderRadius: '12px', 
                        border: 'none', 
                        color: '#fff',
                        fontSize: '11px'
                      }}
                      formatter={(value) => [`${value} hrs`]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Progress Lists */}
              <div className="space-y-4 max-h-48 overflow-y-auto pr-1">
                {subjectBreakdown.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex justify-between items-center text-[11px] font-semibold text-slate-650 dark:text-slate-300">
                      <span className="flex items-center">
                        <span
                          className="w-2 h-2 rounded-full mr-2"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        {item.name}
                      </span>
                      <span>
                        {item.hours} hrs ({item.percentage}%)
                      </span>
                    </div>
                    {/* Visual bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-full h-1.5 overflow-hidden">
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
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Embedded Study Sessions Log */}
      <SessionLog 
        sessions={sessions} 
        onDeleteSession={onDeleteSession} 
        onUpdateSession={onUpdateSession} 
      />
    </div>
  );
}
