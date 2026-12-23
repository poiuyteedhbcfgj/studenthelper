import { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  BookOpen,
  BookCopy,
  Building2,
  BarChart3,
  Timer,
  Settings,
  LogOut,
  Flame,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { api, getToken, setToken } from './api';
import AuthScreen from './components/AuthScreen';
import ReminderBanner from './components/ReminderBanner';
import ClassHub from './components/ClassHub';
import JkboseHub from './components/JkboseHub';
import CollegeHub from './components/CollegeHub';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import TimerMockStudio from './components/TimerMockStudio';
import ThemeToggle from './components/ThemeToggle';

const NAV_ITEMS = [
  { id: 'hub', label: 'School (9–12 NCERT)', icon: BookOpen },
  { id: 'jkbose', label: 'JKBOSE (9–12)', icon: BookCopy },
  { id: 'college', label: 'College (JU & CLUJ NEP)', icon: Building2 },
  { id: 'analytics', label: 'Analytics & Goals', icon: BarChart3 },
  { id: 'timer', label: 'Timer & Mock Tests', icon: Timer },
  { id: 'settings', label: 'Profile & Class', icon: Settings },
];

export default function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('sp_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [activeNav, setActiveNav] = useState('college');
  const [showAuth, setShowAuth] = useState(false);

  const [activeClass, setActiveClass] = useState('10');
  const [activeStream, setActiveStream] = useState('General');
  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [goals, setGoals] = useState([]);
  const [showReminder, setShowReminder] = useState(true);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profileClass, setProfileClass] = useState('10');
  const [profileStream, setProfileStream] = useState('General');
  const [profileUniversity, setProfileUniversity] = useState('JU');
  const [profileProgramme, setProfileProgramme] = useState('B.Sc.');
  const [profileSemester, setProfileSemester] = useState('Sem 1-2');
  const [profileTarget, setProfileTarget] = useState(120);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('sp_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setActiveNav('college');
      setBooting(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        setActiveClass(res.user.classLevel || '10');
        setActiveStream(res.user.stream || 'General');
        setActiveNav(res.user.classLevel === 'UG' ? 'college' : 'hub');
      })
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileClass(user.classLevel);
      setProfileStream(user.stream);
      setProfileUniversity(user.university || 'JU');
      setProfileProgramme(user.programme || 'B.Sc.');
      setProfileSemester(user.semester || 'Sem 1-2');
      setProfileTarget(user.dailyTargetMinutes || 120);
    }
  }, [user]);

  const loadWorkspaceData = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      const streamParam = ['11', '12'].includes(activeClass)
        ? activeStream === 'General'
          ? 'Science (PCM)'
          : activeStream
        : 'General';

      const currRes = await api.getCurriculum(activeClass, streamParam);
      setSubjects(currRes.subjects || []);

      if (!user) {
        setAnalytics(null);
        setGoals([]);
        return;
      }

      const [anaRes, goalRes] = await Promise.all([
        api.getAnalytics(activeClass, streamParam),
        api.getGoals(),
      ]);
      setAnalytics(anaRes);
      setGoals(goalRes.goals || []);
    } catch (err) {
      console.error('Failed loading data:', err);
    } finally {
      setLoadingSubjects(false);
    }
  }, [user, activeClass, activeStream]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleAuthenticated = (loggedUser) => {
    setUser(loggedUser);
    setActiveClass(loggedUser.classLevel || '10');
    setActiveStream(loggedUser.stream || 'General');
    setActiveNav(loggedUser.classLevel === 'UG' ? 'college' : 'hub');
    setShowReminder(true);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setSubjects([]);
    setAnalytics(null);
    setActiveNav('college');
    setShowAuth(false);
  };

  const handleClassChange = (cls) => {
    setActiveClass(cls);
    if (['11', '12'].includes(cls) && activeStream === 'General') {
      setActiveStream('Science (PCM)');
    } else if (['9', '10'].includes(cls)) {
      setActiveStream('General');
    }
  };

  const handleCompleteGoalFromBanner = async (goalId) => {
    await api.updateGoal(goalId, { isCompleted: true });
    await loadWorkspaceData();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaved(false);
    const res = await api.updateProfile({
      name: profileName,
      classLevel: profileClass,
      stream: ['11', '12'].includes(profileClass)
        ? profileStream === 'General'
          ? 'Science (PCM)'
          : profileStream
        : 'General',
      university: profileUniversity,
      programme: profileProgramme,
      semester: profileSemester,
      dailyTargetMinutes: profileTarget,
    });
    setUser(res.user);
    setActiveClass(res.user.classLevel);
    setActiveStream(res.user.stream);
    setActiveNav(res.user.classLevel === 'UG' ? 'college' : 'hub');
    setProfileSaved(true);
  };

  if (booting) {
    return (
      <div className={`app-shell min-h-screen flex items-center justify-center ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center animate-pulse">
            <GraduationCap className="w-7 h-7" />
          </div>
          <p className={`app-loading-muted text-sm font-semibold ${theme === 'dark' ? 'text-slate-300' : ''}`}>
            Loading your study workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!user && showAuth) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  const todayReminders = analytics?.todayReminders || [];
  const todayMinutes = analytics?.summary?.todayMinutes || 0;

  return (
    <div className="app-shell min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-68 bg-slate-950 text-white flex flex-col shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <div className="p-5 flex items-center justify-between lg:justify-start gap-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="brand-mark w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight">ScholarPulse</h1>
              <p className="text-[11px] text-indigo-300 font-semibold">
                {!user
                  ? 'School & Jammu UG Study Hub'
                  : user.classLevel === 'UG'
                  ? 'Jammu UG Study Hub'
                  : 'School & JKBOSE Class 9–12'}
              </p>
            </div>
          </div>

          {!user ? (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="lg:hidden px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              Log in
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible flex-1">
          {(user ? NAV_ITEMS : NAV_ITEMS.filter((item) => ['hub', 'jkbose', 'college'].includes(item.id))).map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'app-nav-active text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Student Card */}
        {user ? (
          <div className="hidden lg:block p-4 m-3 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-slate-400">
                  {user.classLevel === 'UG'
                    ? `${user.university || 'JU'} • ${user.programme || 'B.Sc.'} • ${user.semester || 'Sem 1-2'}`
                    : `Class ${user.classLevel} ${['11', '12'].includes(user.classLevel) ? `• ${user.stream}` : '• CBSE'}`}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                <Flame className="w-3 h-3" />
                {analytics?.summary?.streakDays || 0}d
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="hidden lg:block p-4 m-3 rounded-2xl bg-indigo-500/10 border border-indigo-400/20 space-y-3">
            <p className="text-xs leading-relaxed text-indigo-100">
              School and college resources are free. Log in to save progress and use personal study tools.
            </p>
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
            >
              Log in / Create account
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="app-main flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <header className="app-topbar mb-6 flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <p className="app-kicker text-[10px] font-extrabold uppercase tracking-[0.2em]">
              Your learning, in flow
            </p>
            <h2 className="mt-1 truncate text-lg font-extrabold text-slate-900 sm:text-xl">
              {NAV_ITEMS.find((item) => item.id === activeNav)?.label || 'Study workspace'}
            </h2>
          </div>
          <ThemeToggle
            theme={theme}
            onToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          />
        </header>

        {user && showReminder && (
          <ReminderBanner
            user={user}
            reminders={todayReminders}
            todayMinutes={todayMinutes}
            onDismiss={() => setShowReminder(false)}
            onCompleteGoal={handleCompleteGoalFromBanner}
            onStartTimer={() => setActiveNav('timer')}
          />
        )}

        {activeNav === 'hub' && (
          <ClassHub
            activeClass={activeClass}
            activeStream={['11', '12'].includes(activeClass) ? (activeStream === 'General' ? 'Science (PCM)' : activeStream) : 'General'}
            onClassChange={handleClassChange}
            onStreamChange={setActiveStream}
            subjects={subjects}
            loading={loadingSubjects}
            isAuthenticated={!!user}
            onLogin={!user ? () => setShowAuth(true) : undefined}
            onProgressUpdated={loadWorkspaceData}
          />
        )}

        {activeNav === 'jkbose' && (
          <JkboseHub
            isAuthenticated={!!user}
            onLogin={!user ? () => setShowAuth(true) : undefined}
          />
        )}

        {activeNav === 'college' && (
          <CollegeHub
            initialUniversity={user?.university || 'JU'}
            initialProgramme={user?.programme || 'B.Sc.'}
            initialSemester={user?.semester || 'Sem 1-2'}
            isAuthenticated={!!user}
            onLogin={!user ? () => setShowAuth(true) : undefined}
          />
        )}

        {activeNav === 'analytics' && (
          <AnalyticsDashboard
            analytics={analytics}
            goals={goals}
            subjects={subjects}
            activeClass={activeClass}
            onRefreshAll={loadWorkspaceData}
          />
        )}

        {activeNav === 'timer' && (
          <TimerMockStudio
            subjects={subjects}
            activeClass={activeClass}
            onSessionSaved={loadWorkspaceData}
          />
        )}

        {activeNav === 'settings' && (
          <div className="max-w-xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Student Profile &amp; Study Settings</h2>
                <p className="text-xs text-slate-500">Customize your learning level, course, and daily study target.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Learning Level</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: '9', label: 'Class 9' },
                    { id: '10', label: 'Class 10' },
                    { id: '11', label: 'Class 11' },
                    { id: '12', label: 'Class 12' },
                    { id: 'UG', label: 'University / College' },
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      aria-pressed={profileClass === level.id}
                      onClick={() => setProfileClass(level.id)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        profileClass === level.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {profileClass === 'UG' && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="profile-university" className="block text-xs font-bold text-slate-700 mb-1">University</label>
                    <select
                      id="profile-university"
                      value={profileUniversity}
                      onChange={(e) => setProfileUniversity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="JU">University of Jammu (JU)</option>
                      <option value="CLUJ">Cluster University of Jammu (CLUJ)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="profile-programme" className="block text-xs font-bold text-slate-700 mb-1">Programme</label>
                      <select
                        id="profile-programme"
                        value={profileProgramme}
                        onChange={(e) => setProfileProgramme(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="B.Sc.">B.Sc.</option>
                        <option value="B.A.">B.A.</option>
                        <option value="B.Com. / BBA">B.Com. / BBA</option>
                        <option value="B.C.A.">B.C.A.</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="profile-semester" className="block text-xs font-bold text-slate-700 mb-1">Year / Semesters</label>
                      <select
                        id="profile-semester"
                        value={profileSemester}
                        onChange={(e) => setProfileSemester(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="Sem 1-2">Sem 1 &amp; 2</option>
                        <option value="Sem 3-4">Sem 3 &amp; 4</option>
                        <option value="Sem 5-6">Sem 5 &amp; 6</option>
                        <option value="Sem 7-8">Sem 7 &amp; 8</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {['11', '12'].includes(profileClass) && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stream</label>
                  <select
                    value={profileStream === 'General' ? 'Science (PCM)' : profileStream}
                    onChange={(e) => setProfileStream(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Science (PCM)">Science (PCM)</option>
                    <option value="Science (PCB)">Science (PCB)</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Humanities">Humanities</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Daily Study Target: <span className="text-indigo-600">{profileTarget} minutes</span>
                </label>
                <input
                  type="range"
                  min="30"
                  max="480"
                  step="15"
                  value={profileTarget}
                  onChange={(e) => setProfileTarget(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {profileSaved && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile preferences updated!
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow transition cursor-pointer"
              >
                Save Preferences
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
