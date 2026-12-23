import { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Building2,
  BarChart3,
  Timer,
  FileText,
  ArrowRight,
  Zap,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { api, setToken } from '../api';
import ThemeToggle from './ThemeToggle';

const LEARNING_LEVELS = [
  { id: '9', label: 'Class 9' },
  { id: '10', label: 'Class 10' },
  { id: '11', label: 'Class 11' },
  { id: '12', label: 'Class 12' },
  { id: 'UG', label: 'University / College' },
];
const STREAMS = ['Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'];
const UNIVERSITIES = [
  { id: 'JU', label: 'University of Jammu (JU)' },
  { id: 'CLUJ', label: 'Cluster University of Jammu (CLUJ)' },
];
const PROGRAMMES = ['B.Sc.', 'B.A.', 'B.Com. / BBA', 'B.C.A.'];
const SEMESTERS = ['Sem 1-2', 'Sem 3-4', 'Sem 5-6', 'Sem 7-8'];

export default function AuthScreen({ onAuthenticated, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [classLevel, setClassLevel] = useState('10');
  const [stream, setStream] = useState('Science (PCM)');
  const [university, setUniversity] = useState('JU');
  const [programme, setProgramme] = useState('B.Sc.');
  const [semester, setSemester] = useState('Sem 1-2');
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(120);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({
              name,
              email,
              password,
              classLevel,
              stream: ['11', '12'].includes(classLevel) ? stream : 'General',
              ...(classLevel === 'UG' ? { university, programme, semester } : {}),
              dailyTargetMinutes,
            });
      setToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.demoLogin();
      setToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-shell min-h-screen flex items-center justify-center p-4 pt-20 lg:p-8 relative overflow-hidden ${theme === 'dark' ? 'auth-shell-dark text-white' : 'auth-shell-light text-slate-900'}`}>
      {/* Decorative glows */}
      <div className="auth-glow auth-glow-left absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none" />
      <div className="auth-glow auth-glow-right absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl pointer-events-none" />

      <div className="absolute right-4 top-4 z-20 lg:right-8 lg:top-8">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="max-w-6xl w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        {/* Left Hero */}
        <div className="lg:col-span-7 space-y-6">
          <div className="auth-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[11px] font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Your study workspace • School + Jammu UG
          </div>

          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Make every study session{' '}
            <span className="auth-highlight bg-clip-text text-transparent">
              move you forward.
            </span>{' '}
          </h1>

          <p className="auth-muted text-base lg:text-lg max-w-2xl leading-relaxed">
            Organize your learning in one place: explore NCERT and CBSE study resources for Classes
            9–12, find official NEP/FYUGP syllabus catalogues for Jammu University and Cluster
            University, set goals, practise with timers, and keep track of your progress.
          </p>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {[
              { icon: BookOpen, title: 'School study hub', desc: 'NCERT resources and CBSE practice for Classes 9–12.' },
              { icon: Building2, title: 'Jammu UG resources', desc: 'Official NEP/FYUGP syllabus links for JU and CLUJ.' },
              { icon: BarChart3, title: 'Goals that feel doable', desc: 'Plan weekly targets and see your study progress.' },
              { icon: Timer, title: 'Focus and practice', desc: 'Timed study sessions, mock-test workflows and unit tracking.' },
            ].map((item) => (
              <div
                key={item.title}
                className="auth-feature flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-sm transition"
              >
                <div className="auth-feature-icon p-2.5 rounded-xl shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="auth-feature-title font-bold text-sm">{item.title}</h3>
                  <p className="auth-feature-desc text-xs leading-relaxed mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {import.meta.env.DEV && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDemo}
                disabled={loading}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition cursor-pointer disabled:opacity-60"
              >
                <Zap className="w-4 h-4" />
                1-Click Demo Student (Class 10)
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="auth-muted text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Try a demo workspace with sample goals and progress
              </span>
            </div>
          )}
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-5 bg-white text-slate-900 rounded-[28px] shadow-2xl shadow-slate-950/30 p-6 sm:p-8 border border-white/70">
          <div className="flex items-center gap-3 mb-7">
            <div className="auth-mark w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'login' ? 'Pick up where your learning left off.' : 'Set up your personal study workspace.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              disabled={loading}
              aria-pressed={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Login
            </button>
            <button
              type="button"
              disabled={loading}
              aria-pressed={mode === 'register'}
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" aria-busy={loading}>
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ananya Verma"
                  autoComplete="name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] text-slate-400">{mode === 'register' ? 'At least 6 characters' : 'Your account password'}</span>
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Create a password' : 'Enter your password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Learning Level</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {LEARNING_LEVELS.map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        aria-pressed={classLevel === level.id}
                        onClick={() => setClassLevel(level.id)}
                        className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          classLevel === level.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                {classLevel === 'UG' && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="auth-university" className="block text-xs font-semibold text-slate-700 mb-1.5">University</label>
                      <select
                        id="auth-university"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {UNIVERSITIES.map((item) => (
                          <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="auth-programme" className="block text-xs font-semibold text-slate-700 mb-1.5">Programme</label>
                        <select
                          id="auth-programme"
                          value={programme}
                          onChange={(e) => setProgramme(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {PROGRAMMES.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="auth-semester" className="block text-xs font-semibold text-slate-700 mb-1.5">Year / Semesters</label>
                        <select
                          id="auth-semester"
                          value={semester}
                          onChange={(e) => setSemester(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {SEMESTERS.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {['11', '12'].includes(classLevel) && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Stream</label>
                    <select
                      aria-label="Select your stream"
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {STREAMS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Daily Study Target: <span className="text-indigo-600 font-bold">{dailyTargetMinutes} mins</span>
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="480"
                    step="15"
                    value={dailyTargetMinutes}
                    onChange={(e) => setDailyTargetMinutes(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="auth-submit w-full py-3 rounded-xl text-white font-bold text-sm shadow-lg transition cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In to Dashboard' : 'Start Learning Free'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Your study space is tied to your student account.
          </div>
        </div>
      </div>
    </div>
  );
}
