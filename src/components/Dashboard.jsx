import React from 'react';
import { Clock, Flame, CheckCircle2, Award, Calendar, BarChart3, ChevronRight } from 'lucide-react';
import { calculateTotalHours } from '../utils/analytics';

export default function Dashboard({ sessions, subjects, goals, streak, setActiveTab }) {
  // Aggregate stats
  const totalHours = calculateTotalHours(sessions);
  const sessionCount = sessions.length;
  
  // Calculate daily progress
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(
    (s) => new Date(s.timestamp).toISOString().split('T')[0] === todayStr
  );
  const todaySeconds = todaySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const todayHours = (todaySeconds / 3600).toFixed(2);
  const dailyProgress = Math.min(Math.round((parseFloat(todayHours) / goals.dailyHours) * 100), 100);

  // Quick stats array
  const stats = [
    {
      label: 'Total Focus Time',
      value: `${totalHours} hrs`,
      icon: Clock,
      color: 'from-blue-500 to-cyan-500',
      glow: 'shadow-blue-500/10'
    },
    {
      label: 'Active Streak',
      value: `${streak} days`,
      icon: Flame,
      color: 'from-orange-500 to-amber-500',
      glow: 'shadow-orange-500/10'
    },
    {
      label: 'Sessions Logged',
      value: sessionCount,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-500',
      glow: 'shadow-emerald-500/10'
    },
    {
      label: "Today's Target",
      value: `${todayHours} / ${goals.dailyHours} hrs`,
      icon: Award,
      color: 'from-violet-500 to-fuchsia-500',
      glow: 'shadow-violet-500/10'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              Hello, Achiever!
            </h1>
            <p className="text-slate-400 mt-2 max-w-md text-sm">
              Your focus and habits shape your future. Tackle your goals one Pomodoro cycle at a time today.
            </p>
          </div>
          <div className="flex items-center space-x-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-md">
            <Calendar size={24} className="text-primary-400" />
            <div>
              <div className="text-xs text-slate-400 font-medium">Current Date</div>
              <div className="text-sm font-semibold">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Key Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="flex items-center p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-2xl shadow-sm transition-transform hover:-translate-y-0.5 duration-200"
          >
            <div className={`p-3 bg-gradient-to-br ${stat.color} text-white rounded-xl mr-4 shadow-sm`}>
              <stat.icon size={20} />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
              <span className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                {stat.value}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Focus Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Goal Card */}
        <div className="p-6 lg:col-span-2 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center justify-between">
            <span>Daily Focus Goal</span>
            <span className="text-xs font-semibold px-2.5 py-1 bg-primary-500/10 text-primary-500 rounded-full">
              {dailyProgress}% Complete
            </span>
          </h2>

          <div className="space-y-6">
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-2xl h-5 overflow-hidden p-1">
              <div
                className="bg-gradient-to-r from-primary-500 to-indigo-500 h-full rounded-xl transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${dailyProgress}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center mt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <span className="block text-xs font-medium text-slate-400">Target</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{goals.dailyHours} hrs</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <span className="block text-xs font-medium text-slate-400">Completed</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{todayHours} hrs</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <span className="block text-xs font-medium text-slate-400">Remaining</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {Math.max(0, goals.dailyHours - parseFloat(todayHours)).toFixed(2)} hrs
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Nav Card */}
        <div className="p-6 bg-gradient-to-br from-primary-600 to-indigo-700 text-white rounded-3xl shadow-lg flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-200">Insights</span>
            <h3 className="text-xl font-bold mt-2">Visualize Your Progress</h3>
            <p className="text-xs text-primary-100 mt-2 leading-relaxed">
              Check out detailed charts, weekly study trends, and subject performance analysis in the Analytics panel.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('analytics')}
            className="flex items-center justify-between w-full mt-6 px-4 py-2.5 bg-white text-primary-700 hover:bg-slate-50 font-semibold rounded-xl text-sm transition-all duration-200 shadow-md group"
          >
            <span>View Full Analytics</span>
            <ChevronRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

      {/* Active Subjects List */}
      <div className="p-6 bg-white/70 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 backdrop-blur-xl rounded-3xl shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Your Subjects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((sub) => {
            const subSeconds = sessions
              .filter((s) => s.subjectId === sub.id)
              .reduce((acc, s) => acc + s.duration, 0);
            const subHours = (subSeconds / 3600).toFixed(2);
            const subjectProgress = Math.min(Math.round((parseFloat(subHours) / sub.targetHours) * 100), 100);

            return (
              <div
                key={sub.id}
                className="p-5 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl relative overflow-hidden"
              >
                {/* Subject Color Pill */}
                <div
                  className="absolute top-0 left-0 w-1.5 h-full"
                  style={{ backgroundColor: sub.color }}
                ></div>
                
                <h3 className="font-bold text-slate-800 dark:text-white text-sm truncate pl-1">
                  {sub.name}
                </h3>
                <div className="flex items-baseline space-x-1 mt-1 pl-1">
                  <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{subHours}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">/ {sub.targetHours} hrs target</span>
                </div>
                
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${subjectProgress}%`,
                      backgroundColor: sub.color
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
          {subjects.length === 0 && (
            <div className="col-span-full py-6 text-center text-sm text-slate-400 dark:text-slate-500">
              No subjects configured yet. Head to Settings to add one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
