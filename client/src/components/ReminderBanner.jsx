import { Bell, CheckCircle2, Clock, Flame, Play, X } from 'lucide-react';

export default function ReminderBanner({
  user,
  reminders = [],
  todayMinutes = 0,
  onDismiss,
  onCompleteGoal,
  onStartTimer,
}) {
  if (!reminders.length && todayMinutes >= (user?.dailyTargetMinutes || 120)) return null;

  const target = user?.dailyTargetMinutes || 120;
  const remaining = Math.max(0, target - todayMinutes);
  const progressPct = Math.min(100, Math.round((todayMinutes / target) * 100));

  return (
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 text-white p-4 sm:p-5 shadow-lg shadow-indigo-500/20 relative overflow-hidden">
      <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200">
            <Bell className="w-4 h-4 animate-bounce" />
            Today&apos;s Goal &amp; Study Reminder
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold">
            Hey {user?.name?.split(' ')[0]},{' '}
            {remaining > 0
              ? `you have ${remaining} mins left to hit today's ${target}-min study target!`
              : `awesome job! You crushed today's ${target}-min target!`}
          </h3>
          <div className="flex items-center gap-3 pt-1">
            <div className="w-44 h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-indigo-100 font-mono-num">
              {todayMinutes}/{target} min ({progressPct}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartTimer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 font-bold text-xs shadow hover:bg-indigo-50 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Start Focus Timer
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss reminder"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {reminders.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-white/15 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 relative z-10">
          {reminders.slice(0, 3).map((goal) => (
            <div
              key={goal._id}
              className="flex items-center justify-between gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/15"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 text-[10px] font-bold uppercase">
                    {goal.type}
                  </span>
                  <span className="text-[11px] text-indigo-100 truncate">{goal.subjectName}</span>
                </div>
                <p className="text-xs font-semibold text-white truncate mt-0.5">{goal.title}</p>
                <p className="text-[11px] text-indigo-200 flex items-center gap-1 mt-0.5 font-mono-num">
                  <Clock className="w-3 h-3" />
                  {goal.completedMinutes}/{goal.targetMinutes} min
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCompleteGoal(goal._id)}
                title="Mark goal complete"
                className="p-1.5 rounded-lg bg-emerald-400/20 hover:bg-emerald-400/40 text-emerald-200 transition shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
