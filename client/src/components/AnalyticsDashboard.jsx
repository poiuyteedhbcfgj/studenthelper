import { useState } from 'react';
import {
  BarChart3,
  Clock,
  Flame,
  Target,
  TrendingUp,
  CheckCircle2,
  Plus,
  Trash2,
  Bell,
  Award,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { api } from '../api';

export default function AnalyticsDashboard({
  analytics,
  goals,
  subjects,
  activeClass,
  onRefreshAll,
}) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('weekly');
  const [subjectName, setSubjectName] = useState('All Subjects');
  const [targetMinutes, setTargetMinutes] = useState(180);
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10));
  const [remindOnVisit, setRemindOnVisit] = useState(true);
  const [savingGoal, setSavingGoal] = useState(false);

  const summary = analytics?.summary || {};
  const isCollege = activeClass === 'UG';
  const unitBreakdown = analytics?.subjectBreakdown || [];
  const todayActivity = analytics?.todaySubjectsActivity || [];
  const weeklyTrend = analytics?.weeklyTrend || [];
  const subjectDist = analytics?.subjectTimeDistribution || [];

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSavingGoal(true);
    try {
      await api.createGoal({
        title,
        type,
        classLevel: activeClass,
        subjectName,
        targetMinutes: Number(targetMinutes),
        dueDate,
        remindOnVisit,
      });
      setTitle('');
      await onRefreshAll();
    } finally {
      setSavingGoal(false);
    }
  };

  const handleToggleGoal = async (goal) => {
    await api.updateGoal(goal._id, { isCompleted: !goal.isCompleted });
    await onRefreshAll();
  };

  const handleAdd15Min = async (goal) => {
    await api.updateGoal(goal._id, { completedMinutes: (goal.completedMinutes || 0) + 15 });
    await onRefreshAll();
  };

  const handleDeleteGoal = async (id) => {
    await api.deleteGoal(id);
    await onRefreshAll();
  };

  const BAR_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* KPI Hero Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Studied Today</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono-num">
            {summary.todayMinutes || 0} <span className="text-sm font-semibold text-slate-400">min</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Target: {summary.dailyTargetMinutes || 120}m ({summary.targetAdherencePercent || 0}%) •{' '}
            <span className="font-semibold text-indigo-600">{summary.todayTopicsCount || 0} topics today</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">
              {isCollege ? 'College Progress' : 'Syllabus Completed'}
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          {isCollege ? (
            <p className="text-sm font-bold text-slate-800 mt-3">See your course outline progress in the College Hub.</p>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono-num">
                {summary.overallSyllabusPercent || 0}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {summary.completedSubtopics || 0}/{summary.totalSubtopics || 0} done •{' '}
                <span className="text-amber-600 font-semibold">
                  {summary.inProgressSubtopics || 0} under completion
                </span>
              </p>
            </>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Productivity Score</span>
            <div className="p-2 rounded-xl bg-violet-50 text-violet-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono-num">
            {summary.productivityScore || 0}
            <span className="text-sm font-semibold text-slate-400">/100</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Avg Focus: <span className="font-semibold text-violet-600">{summary.avgFocusScore || 0}%</span> (Timer + Target adherence)
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Streak &amp; Mock Avg</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono-num">
            {summary.streakDays || 0} <span className="text-sm font-semibold text-slate-400">days</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {summary.mockTestsTaken || 0} mock tests • Avg Score:{' '}
            <span className="font-semibold text-emerald-600">{summary.avgMockScore || 0}%</span>
          </p>
        </div>
      </div>

      {/* Today's Subjects & Topics Studied + Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-600" />
            Today&apos;s Study Log (Topics Across Subjects)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Automatically updated whenever you finish a Focus Timer or Mock Test.
          </p>

          {todayActivity.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Clock className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-600">No timer sessions logged today yet.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Run the Focus Timer or a Mock Test to populate today&apos;s analytics.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayActivity.map((item) => (
                <div key={item.subjectName} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{item.subjectName}</span>
                    <span className="text-xs font-extrabold text-indigo-600 font-mono-num">
                      {item.minutes} min ({item.sessionsCount} sessions)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.topics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            Last 7 Days Study Minutes (Timer Analytics)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Daily study duration tracked via Pomodoro, Focus &amp; Mock timers.</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} unit="m" />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(val) => [`${val} min`, 'Study Time']}
                />
                <Bar dataKey="minutes" fill="#6366f1" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {subjectDist.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-600 mb-2">Total Time by Subject</p>
              <div className="flex flex-wrap gap-2">
                {subjectDist.map((s, idx) => (
                  <div
                    key={s.name}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-800">{s.name}:</span>
                    <span className="font-mono-num font-bold text-slate-600">{s.minutes}m</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {isCollege ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-base">College syllabus progress</h3>
          <p className="text-xs text-slate-500 mt-1">
            Progress for the optional sample course outlines is available in the College Hub. Always verify course
            details and completion against your university&apos;s official syllabus.
          </p>
        </div>
      ) : (
      /* Unit-Wise Syllabus Completion Breakdown */
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Unit-Wise Syllabus Completion (Class {activeClass})
            </h3>
            <p className="text-xs text-slate-500">
              Tracks Completed, Under Completion, and Not Started units across all your NCERT subjects.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1 text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed
            </span>
            <span className="flex items-center gap-1 text-amber-700">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Under Completion
            </span>
            <span className="flex items-center gap-1 text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Not Started
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {unitBreakdown.map((subj) => (
            <div key={subj.subjectCode} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm">{subj.subjectName}</h4>
                <span className="text-xs font-extrabold font-mono-num text-indigo-600">
                  {subj.percent}% ({subj.completed}/{subj.total})
                </span>
              </div>

              <div className="space-y-2.5">
                {subj.units.map((u) => {
                  const statusColor =
                    u.unitStatus === 'Completed'
                      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      : u.unitStatus === 'Under Completion'
                      ? 'text-amber-700 bg-amber-50 border-amber-200'
                      : 'text-slate-500 bg-slate-50 border-slate-200';
                  const completedWidth = u.total ? (u.completed / u.total) * 100 : 0;
                  const inProgWidth = u.total ? (u.inProgress / u.total) * 100 : 0;

                  return (
                    <div key={u.unitId} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-700 truncate">{u.unitTitle}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusColor}`}>
                          {u.unitStatus} • {u.percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${completedWidth}%` }} />
                        <div className="h-full bg-amber-400 transition-all" style={{ width: `${inProgWidth}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Weekly & Monthly Targets + Login Reminders */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2 mb-1">
            <Target className="w-4 h-4 text-indigo-600" />
            Create Daily / Weekly / Monthly Target
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Targets with &quot;Remind on visit&quot; appear as your daily mission banner when you open the website.
          </p>

          <form onSubmit={handleAddGoal} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Goal Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Complete Calculus Integrals + 2019-2024 PYQs"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Horizon</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="daily">Daily Goal</option>
                  <option value="weekly">Weekly Target</option>
                  <option value="monthly">Monthly Target</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="All Subjects">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.subjectCode} value={s.subjectName}>
                      {s.subjectName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Minutes</label>
                <input
                  type="number"
                  min="15"
                  max="3000"
                  value={targetMinutes}
                  onChange={(e) => setTargetMinutes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={remindOnVisit}
                onChange={(e) => setRemindOnVisit(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              <Bell className="w-3.5 h-3.5 text-indigo-600" />
              Remind me when I show up on the website
            </label>

            <button
              type="submit"
              disabled={savingGoal}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              Add Study Target
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900 text-base mb-4">
            Your Active &amp; Completed Targets ({goals.length})
          </h3>
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {goals.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No study targets created yet. Add your first daily, weekly, or monthly target!
              </p>
            ) : (
              goals.map((g) => {
                const pct = Math.min(100, Math.round(((g.completedMinutes || 0) / g.targetMinutes) * 100));
                return (
                  <div
                    key={g._id}
                    className={`p-3.5 rounded-xl border transition ${
                      g.isCompleted ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              g.type === 'daily'
                                ? 'bg-rose-100 text-rose-700'
                                : g.type === 'weekly'
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-violet-100 text-violet-700'
                            }`}
                          >
                            {g.type}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-600">{g.subjectName}</span>
                          <span className="text-[11px] text-slate-400">
                            Due {new Date(g.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                        <p
                          className={`text-sm font-bold mt-1 ${
                            g.isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {g.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!g.isCompleted && (
                          <button
                            type="button"
                            onClick={() => handleAdd15Min(g)}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-[11px] font-bold text-indigo-600 cursor-pointer"
                          >
                            +15m
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleGoal(g)}
                          title={g.isCompleted ? 'Reopen' : 'Mark complete'}
                          className={`p-1.5 rounded-lg border cursor-pointer ${
                            g.isCompleted
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-white text-slate-400 border-slate-200 hover:text-emerald-600'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGoal(g._id)}
                          title="Delete goal"
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            g.isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono-num font-bold text-slate-600">
                        {g.completedMinutes}/{g.targetMinutes}m ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
