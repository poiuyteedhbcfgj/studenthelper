import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  GraduationCap,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Clock3,
  Circle,
  PlayCircle,
  Sparkles,
  Award,
  Youtube,
  FileText,
  Layers,
} from 'lucide-react';
import { api } from '../api';
import ChatGptPromptModal from './ChatGptPromptModal';
import YouTubeLink from './YouTubeLink';
import {
  copyPromptToClipboard,
  createCollegeStudyPrompt,
  isMobileDevice,
} from '../utils/chatgpt';

const UNIVERSITIES = [
  {
    id: 'JU',
    name: 'University of Jammu (JU)',
    subtitle: 'FYUGP NEP 2020 • official UG syllabus archive',
    portalUrl: 'https://jammuuniversity.ac.in/student/UG-NEP',
    frameworkUrl: 'https://jammuuniversity.ac.in/NEP/Introduction',
    badge: 'State University',
  },
  {
    id: 'CLUJ',
    name: 'Cluster University of Jammu (CLUJ)',
    subtitle: 'FYUGP NEP • official UG syllabus catalogue',
    portalUrl: 'https://clujammu.ac.in/v1/nep_syllabus.php',
    frameworkUrl: 'https://clujammu.ac.in/v1/nep_syllabus_integrated.php',
    badge: 'Cluster University',
  },
];

const PROGRAMMES = ['B.Sc.', 'B.A.', 'B.Com. / BBA', 'B.C.A.'];

const SEMESTERS = [
  { id: 'Sem 1-2', label: 'Sem 1 & 2', exitNote: 'Yr 1 • UG Certificate' },
  { id: 'Sem 3-4', label: 'Sem 3 & 4', exitNote: 'Yr 2 • UG Diploma' },
  { id: 'Sem 5-6', label: 'Sem 5 & 6', exitNote: "Yr 3 • Bachelor's Degree" },
  { id: 'Sem 7-8', label: 'Sem 7 & 8', exitNote: 'Yr 4 • Honours / Research' },
];

const NEP_CATEGORIES = [
  { id: 'ALL', label: 'All NEP Courses' },
  { id: 'MJ', label: 'MJ • Major' },
  { id: 'MI', label: 'MI • Minor' },
  { id: 'MDC', label: 'MDC • Multidisciplinary' },
  { id: 'AEC', label: 'AEC • Ability Enh.' },
  { id: 'SEC', label: 'SEC • Skill Enh.' },
  { id: 'VAC', label: 'VAC • Value Added' },
];

const CATEGORY_STYLE = {
  MJ: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  MI: 'bg-sky-100 text-sky-700 border-sky-200',
  MDC: 'bg-amber-100 text-amber-800 border-amber-200',
  AEC: 'bg-pink-100 text-pink-700 border-pink-200',
  SEC: 'bg-violet-100 text-violet-700 border-violet-200',
  VAC: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export default function CollegeHub({
  initialUniversity = 'JU',
  initialProgramme = 'B.Sc.',
  initialSemester = 'Sem 1-2',
  isAuthenticated = false,
  onLogin,
}) {
  const [university, setUniversity] = useState(initialUniversity);
  const [programme, setProgramme] = useState(initialProgramme);
  const [semester, setSemester] = useState(initialSemester);
  const [nepCategory, setNepCategory] = useState('ALL');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingTopic, setUpdatingTopic] = useState(null);
  const [showStudyOutlines, setShowStudyOutlines] = useState(false);
  const [promptCopied, setPromptCopied] = useState('');
  const [activePrompt, setActivePrompt] = useState(null);

  const readGuestProgress = () => {
    try {
      return JSON.parse(localStorage.getItem('sp_college_guest_progress') || '{}');
    } catch {
      return {};
    }
  };

  const loadCourses = useCallback(async () => {
    if (!showStudyOutlines) return;
    setLoading(true);
    try {
      const res = await api.getCollegeCurriculum({
        university,
        programme,
        semester,
        nepCategory,
      });
      const guestProgress = isAuthenticated ? {} : readGuestProgress();
      const enrichedCourses = (res.courses || []).map((course) => ({
        ...course,
        units: course.units.map((unit) => ({
          ...unit,
          topics: unit.topics.map((topic) => ({
            ...topic,
            status: guestProgress[`${course.courseCode}::${topic.topicId}`] || topic.status,
          })),
        })),
      }));
      setCourses(enrichedCourses);
    } catch (err) {
      console.error('Failed loading college courses:', err);
    } finally {
      setLoading(false);
    }
  }, [university, programme, semester, nepCategory, showStudyOutlines, isAuthenticated]);

  const prepareProviderPrompt = async (title, prompt) => {
    setPromptCopied(await copyPromptToClipboard(prompt));
    setActivePrompt({ title, prompt });
  };

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const cycleTopicStatus = async (courseCode, unitId, topic) => {
    const order = ['not_started', 'in_progress', 'completed'];
    const nextStatus = order[(order.indexOf(topic.status) + 1) % order.length];
    setUpdatingTopic(topic.topicId);
    try {
      if (!isAuthenticated) {
        const guestProgress = readGuestProgress();
        guestProgress[`${courseCode}::${topic.topicId}`] = nextStatus;
        localStorage.setItem('sp_college_guest_progress', JSON.stringify(guestProgress));
        setCourses((current) =>
          current.map((course) =>
            course.courseCode !== courseCode
              ? course
              : {
                  ...course,
                  units: course.units.map((unit) =>
                    unit.unitId !== unitId
                      ? unit
                      : {
                          ...unit,
                          topics: unit.topics.map((item) =>
                            item.topicId === topic.topicId ? { ...item, status: nextStatus } : item
                          ),
                        }
                  ),
                }
          )
        );
        return;
      }
      await api.updateCollegeProgress({
        courseCode,
        unitId,
        topicId: topic.topicId,
        status: nextStatus,
      });
      await loadCourses();
    } finally {
      setUpdatingTopic(null);
    }
  };

  const activeUni = UNIVERSITIES.find((u) => u.id === university);

  return (
    <div className="space-y-6">
      <ChatGptPromptModal
        promptState={activePrompt}
        copied={promptCopied}
        onCopyResult={setPromptCopied}
        onClose={() => setActivePrompt(null)}
      />
      {!isAuthenticated && (
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-extrabold text-slate-900">Free guest access — no login required</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Browse eBooks, syllabus links, units and AI study prompts. Topic progress is saved on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogin}
            className="shrink-0 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
          >
            Optional: log in to sync progress
          </button>
        </div>
      )}
      <section className="college-hero relative overflow-hidden rounded-[28px] p-6 sm:p-8 lg:p-10">
        <div className="college-hero-glow" aria-hidden="true" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_260px]">
          <div className="max-w-2xl">
            <div className="college-hero-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em]">
              <span className="college-live-dot" />
              Jammu • FYUGP study space
            </div>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[38px]">
              Your Jammu UG
              <br className="hidden sm:block" /> study space.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              Find official syllabus sources, explore study resources, and plan your semester with confidence.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={activeUni?.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="college-hero-action inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold transition"
              >
                <FileText className="h-4 w-4" />
                Official {university} syllabus
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <span className="text-xs font-semibold text-indigo-100/80">NEP 2020 • JU &amp; CLUJ</span>
            </div>
          </div>
          <div className="college-hero-art hidden lg:flex" aria-hidden="true">
            <div className="college-hero-ring college-hero-ring-one" />
            <div className="college-hero-ring college-hero-ring-two" />
            <div className="college-hero-emblem">
              <Building2 className="h-10 w-10" />
            </div>
            <span className="college-hero-tag college-hero-tag-top">JU • CLUJ</span>
            <span className="college-hero-tag college-hero-tag-bottom">One study space</span>
          </div>
        </div>
      </section>

      <div className="space-y-5 rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-amber-950">Use the syllabus PDF for your exact course and batch</p>
              <p className="text-xs leading-relaxed text-amber-900">
                Major, minor, multidisciplinary and other course options vary by programme and session. Open the official catalogue and check the syllabus PDF’s course code, applicable examination years, latest revisions and reference-books section before studying.
              </p>
              <a
                href={activeUni?.frameworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-amber-900 underline underline-offset-2"
              >
                {university === 'JU' ? 'Read JU NEP-2020 framework and statutes' : 'Open CLUJ integrated syllabus catalogue'}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="https://directory.doabooks.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="resource-card resource-card-indigo group"
          >
            <div className="flex items-center justify-between">
              <span className="resource-card-icon"><BookOpen className="h-5 w-5" /></span>
              <ExternalLink className="resource-card-external h-3.5 w-3.5" />
            </div>
            <p className="resource-card-title mt-3 text-xs font-extrabold">Free academic eBooks</p>
            <p className="resource-card-copy mt-1 text-[11px] leading-relaxed">
              Browse peer-reviewed open-access textbooks and subject resources.
            </p>
          </a>
          <a
            href={activeUni?.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="resource-card resource-card-sky group"
          >
            <div className="flex items-center justify-between">
              <span className="resource-card-icon"><FileText className="h-5 w-5" /></span>
              <ExternalLink className="resource-card-external h-3.5 w-3.5" />
            </div>
            <p className="resource-card-title mt-3 text-xs font-extrabold">Official syllabus PDFs</p>
            <p className="resource-card-copy mt-1 text-[11px] leading-relaxed">
              Open the {university} NEP catalogue for the exact course and revision.
            </p>
          </a>
          <a
            href={`${activeUni?.portalUrl}#examination`}
            target="_blank"
            rel="noopener noreferrer"
            className="resource-card resource-card-emerald group"
          >
            <div className="flex items-center justify-between">
              <span className="resource-card-icon"><Award className="h-5 w-5" /></span>
              <ExternalLink className="resource-card-external h-3.5 w-3.5" />
            </div>
            <p className="resource-card-title mt-3 text-xs font-extrabold">University PYQs & exam notices</p>
            <p className="resource-card-copy mt-1 text-[11px] leading-relaxed">
              Find previous papers and examination updates on the official {university} portal.
            </p>
          </a>
          <button
            type="button"
            onClick={() =>
              prepareProviderPrompt(
                `${activeUni?.name} ${programme} (${semester}) — ChatGPT`,
                createCollegeStudyPrompt({
                  university: activeUni?.name,
                  programme,
                  semester,
                  mode: 'pyq',
                })
              )
            }
            className="resource-card resource-card-chatgpt text-left group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="resource-card-icon"><Sparkles className="h-5 w-5" /></span>
              <ExternalLink className="resource-card-external h-3.5 w-3.5" />
            </div>
            <p className="resource-card-title mt-3 text-xs font-extrabold">Study in ChatGPT</p>
            <p className="resource-card-copy mt-1 text-[11px] leading-relaxed">
              {isMobileDevice()
                ? 'Opens ChatGPT app (or web fallback) with a NEP UG prompt.'
                : 'Opens ChatGPT web with a tailored JU/CLUJ NEP UG prompt.'}
            </p>
          </button>
        </div>

        {/* University Cards */}
        <div className="grid sm:grid-cols-2 gap-3.5">
          {UNIVERSITIES.map((uni) => {
            const selected = university === uni.id;
            return (
              <button
                key={uni.id}
                type="button"
                onClick={() => setUniversity(uni.id)}
                className={`uni-choice text-left p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3.5 ${selected ? 'is-selected' : ''}`}
              >
                <div
                  className={`uni-choice-icon w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${selected ? 'is-selected' : ''}`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm">{uni.name}</h3>
                    <span className="uni-choice-badge text-[10px] font-bold px-2 py-0.5 rounded-full border">
                      {uni.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{uni.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] leading-relaxed text-slate-500">
          The programme, semester and category controls below filter only the optional sample outlines. Official university catalogues open unfiltered so you can select the exact course and applicable session there.
        </p>

        {/* Programme + Semester + NEP Category Filters */}
        <div className="grid lg:grid-cols-12 gap-4 pt-2 border-t border-slate-100">
          <div className="lg:col-span-5 space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-slate-500">UG Programme</span>
            <div className="flex flex-wrap gap-2">
              {PROGRAMMES.map((prog) => (
                <button
                  key={prog}
                  type="button"
                  onClick={() => setProgramme(prog)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    programme === prog
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {prog}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-slate-500">FYUGP Semester</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SEMESTERS.map((sem) => (
                <button
                  key={sem.id}
                  type="button"
                  onClick={() => setSemester(sem.id)}
                  className={`p-2 rounded-xl text-left border transition cursor-pointer ${
                    semester === sem.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="text-xs font-extrabold">{sem.label}</div>
                  <div
                    className={`text-[10px] ${
                      semester === sem.id ? 'text-sky-300' : 'text-slate-500'
                    }`}
                  >
                    {sem.exitNote}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* NEP Course Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 mr-1">
            <Layers className="w-3.5 h-3.5 text-sky-600" />
            NEP Pool:
          </span>
          {NEP_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setNepCategory(cat.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                nepCategory === cat.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-extrabold text-slate-900">Study outlines in this app</p>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">
            Existing course outlines and book links are sample data, not verified JU or CLUJ curriculum. Use them only as personal study-tracking examples; the official syllabus PDFs above are authoritative.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowStudyOutlines((visible) => !visible)}
          className="shrink-0 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-sky-400 hover:bg-sky-50"
        >
          {showStudyOutlines ? 'Hide sample outlines' : 'Show sample outlines'}
        </button>
      </div>

      {/* Sample outlines are opt-in so they cannot be mistaken for official university content. */}
      {showStudyOutlines && (loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm font-bold text-slate-700">
            No courses found for {nepCategory} in {semester} ({programme}).
          </p>
          <button
            type="button"
            onClick={() => setNepCategory('ALL')}
            className="mt-3 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
          >
            Show All NEP Courses
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {courses.map((course) => (
            <div
              key={course.courseCode}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              {/* Course Header */}
              <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                          CATEGORY_STYLE[course.nepCategory] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {course.nepCategory}
                      </span>
                      <span className="text-xs font-mono-num font-bold text-slate-500">
                        {course.courseCode}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        • {course.credits} Credits • {course.semester}
                      </span>
                      <span className="text-xs font-extrabold text-sky-700 font-mono-num">
                        • {course.stats?.percent || 0}% Done
                      </span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                        Sample outline
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">{course.courseTitle}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={activeUni?.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Official syllabus catalogue
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        prepareProviderPrompt(
                          `${course.courseTitle} — ChatGPT`,
                          createCollegeStudyPrompt({
                            university: course.universityName,
                            programme: course.programme,
                            semester: course.semester,
                            courseTitle: course.courseTitle,
                          })
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Practice in ChatGPT
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {course.openEbooks?.length > 0 ? (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-indigo-800">
                      <BookOpen className="h-3.5 w-3.5" />
                      Free eBooks &amp; open reading resources
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {course.openEbooks.map((book) => (
                        <div key={book.url} className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
                          <a
                            href={book.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-800 underline underline-offset-2"
                          >
                            {book.title}
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                          {book.note && <p className="mt-1 text-[10px] leading-relaxed text-slate-600">{book.note}</p>}
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] text-slate-500">
                      These are supplementary open resources, not confirmed prescribed JU/CLUJ textbooks. Follow your
                      official syllabus for required readings.
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] text-slate-500">
                    No verified open eBook link is available for this sample course yet.
                  </p>
                )}

                {/* Sample references are not confirmed against university syllabus PDFs. */}
                {course.referenceBooks?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      Sample references — verify against the official syllabus:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {course.referenceBooks.map((book) => (
                        <a
                          key={book.title}
                          href={book.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 text-[11px] font-semibold transition"
                        >
                          <span>
                            {book.title} — <strong>{book.author}</strong>
                          </span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Units & Topics */}
              <div className="p-5 space-y-4">
                {course.units.map((unit) => (
                  <div key={unit.unitId} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-sky-600 uppercase">
                          Unit {unit.unitNumber} • {unit.stats.completed}/{unit.stats.total} Done
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{unit.unitTitle}</h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 self-start">
                        <YouTubeLink
                          href={unit.playlistUrl}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition"
                        >
                          <Youtube className="w-3.5 h-3.5" />
                          Lectures
                          <ExternalLink className="w-3 h-3" />
                        </YouTubeLink>
                        <button
                          type="button"
                          onClick={() =>
                            prepareProviderPrompt(
                              `${unit.unitTitle} — ChatGPT`,
                              createCollegeStudyPrompt({
                                university: course.universityName,
                                programme: course.programme,
                                semester: course.semester,
                                courseTitle: course.courseTitle,
                                unitTitle: unit.unitTitle,
                              })
                            )
                          }
                          title="Open ChatGPT app (mobile) or web (laptop) with this unit's study prompt"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Practice in ChatGPT
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {unit.topics.map((topic) => {
                        const isDone = topic.status === 'completed';
                        const isProg = topic.status === 'in_progress';
                        return (
                          <div
                            key={topic.topicId}
                            className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                disabled={updatingTopic === topic.topicId}
                                onClick={() => cycleTopicStatus(course.courseCode, unit.unitId, topic)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                                  isDone
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : isProg
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-sky-300'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : isProg ? (
                                  <Clock3 className="w-3.5 h-3.5" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5" />
                                )}
                                {isDone ? 'Completed' : isProg ? 'In Progress' : 'Not Started'}
                              </button>
                              <span
                                className={`text-xs sm:text-sm font-medium ${
                                  isDone ? 'line-through text-slate-400' : 'text-slate-800'
                                }`}
                              >
                                {topic.title}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
                              {course.openEbooks?.[0]?.url && (
                                <a
                                  href={course.openEbooks[0].url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold border border-indigo-200/80 transition"
                                >
                                  <BookOpen className="w-3 h-3" />
                                  {topic.ebookRef || course.openEbooks[0].title}
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  prepareProviderPrompt(
                                    `${topic.title} — ChatGPT`,
                                    createCollegeStudyPrompt({
                                      university: course.universityName,
                                      programme: course.programme,
                                      semester: course.semester,
                                      courseTitle: course.courseTitle,
                                      unitTitle: unit.unitTitle,
                                      topicTitle: topic.title,
                                    })
                                  )
                                }
                                title="Open ChatGPT app (mobile) or web (laptop) with this topic's study prompt"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-200/80 transition cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3" />
                                ChatGPT
                                <ExternalLink className="w-2.5 h-2.5" />
                              </button>
                              <YouTubeLink
                                href={topic.videoUrl}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold border border-rose-200/80 transition"
                              >
                                <PlayCircle className="w-3 h-3" />
                                Search lectures
                              </YouTubeLink>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
