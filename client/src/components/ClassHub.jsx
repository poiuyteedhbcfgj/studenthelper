import { useState, useEffect } from 'react';
import {
  BookOpen,
  Youtube,
  FileText,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock3,
  ChevronDown,
  ChevronRight,
  Award,
  Library,
  PlayCircle,
  BookMarked,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { api } from '../api';
import ChatGptPromptModal from './ChatGptPromptModal';
import YouTubeLink from './YouTubeLink';
import {
  copyPromptToClipboard,
  createSchoolStudyPrompt,
  isMobileDevice,
} from '../utils/chatgpt';

const CLASSES = [
  { id: '9', label: 'Class 9', badge: 'Foundation' },
  { id: '10', label: 'Class 10', badge: 'CBSE Board' },
  { id: '11', label: 'Class 11', badge: 'Senior Sec.' },
  { id: '12', label: 'Class 12', badge: 'CBSE Board' },
];

const STREAMS = ['Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'];
const JKBOSE_PAPER_YEARS = [2025, 2024, 2023, 2022, 2021];
const JKBOSE_SOLVED_PAPER_YEARS = [2024, 2023, 2022];

const jkbosePaperSearchUrl = (classLevel, subjectName, year) =>
  `https://www.google.com/search?q=${encodeURIComponent(
    `site:jkbose.nic.in filetype:pdf JKBOSE Class ${classLevel} ${subjectName} question paper ${year}`
  )}`;

const jkboseSolvedPaperSearchUrl = (classLevel, subjectName, year) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `JKBOSE Class ${classLevel} ${subjectName} solved question paper ${year}`
  )}`;

export default function ClassHub({
  activeClass,
  activeStream,
  onClassChange,
  onStreamChange,
  subjects,
  loading,
  isAuthenticated = false,
  onLogin,
  onProgressUpdated,
  board = 'CBSE',
  progressTrackingEnabled = true,
}) {
  const isJkbose = board === 'JKBOSE';
  const canTrackProgress = isAuthenticated && progressTrackingEnabled;
  const [selectedSubjectCode, setSelectedSubjectCode] = useState(null);
  const [activeTab, setActiveTab] = useState('syllabus'); // 'syllabus' | 'ebooks' | 'pyqs' | 'videos' | 'chatgpt'
  const [expandedUnits, setExpandedUnits] = useState({});
  const [updatingSubtopic, setUpdatingSubtopic] = useState(null);
  const [activePrompt, setActivePrompt] = useState(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [customDoubt, setCustomDoubt] = useState('');

  const launchChatGpt = async (title, prompt) => {
    const copied = await copyPromptToClipboard(prompt);
    setPromptCopied(copied);
    setActivePrompt({ title, prompt });
  };

  useEffect(() => {
    if (subjects.length > 0) {
      const exists = subjects.some((s) => s.subjectCode === selectedSubjectCode);
      if (!exists) {
        setSelectedSubjectCode(subjects[0].subjectCode);
        const firstUnit = subjects[0].units?.[0]?.unitId;
        if (firstUnit) setExpandedUnits({ [firstUnit]: true });
      }
    } else {
      setSelectedSubjectCode(null);
    }
  }, [subjects, selectedSubjectCode]);

  const currentSubject = subjects.find((s) => s.subjectCode === selectedSubjectCode) || subjects[0];

  const cycleStatus = async (unitId, chapterId, subtopic) => {
    const order = ['not_started', 'in_progress', 'completed'];
    const nextStatus = order[(order.indexOf(subtopic.status) + 1) % order.length];
    setUpdatingSubtopic(subtopic.subtopicId);
    try {
      await api.updateProgress({
        classLevel: activeClass,
        subjectCode: currentSubject.subjectCode,
        unitId,
        chapterId,
        subtopicId: subtopic.subtopicId,
        status: nextStatus,
      });
      await onProgressUpdated();
    } finally {
      setUpdatingSubtopic(null);
    }
  };

  const toggleUnit = (unitId) => {
    setExpandedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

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
            <p className="text-sm font-extrabold text-slate-900">
              {isJkbose ? 'JKBOSE study resources — no login required' : 'Free school resources — no login required'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isJkbose
                ? 'Browse study topics, supplementary NCERT books, JKBOSE paper searches and videos. Official JKBOSE sources are labeled separately.'
                : 'Browse NCERT books, CBSE practice papers, syllabus topics and videos. Log in only to save progress or use personal study tools.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogin}
            className="shrink-0 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
          >
            Optional: log in
          </button>
        </div>
      )}
      {/* Class & Stream Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isJkbose ? 'JKBOSE' : 'NCERT'} Class {activeClass} Study Hub
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isJkbose
                ? 'JKBOSE-focused paper searches, solved-paper walkthroughs and shared NCERT study materials'
                : 'Official NCERT eBooks, 10-Year CBSE PYQs, Sample Papers, All-in-One References &amp; Video Playlists'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CLASSES.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onClassChange(cls.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                  activeClass === cls.id
                    ? `${isJkbose ? 'bg-rose-700 border-rose-700 shadow-rose-500/20' : 'bg-indigo-600 border-indigo-600 shadow-indigo-500/20'} text-white shadow-md`
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                <span>{cls.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    activeClass === cls.id ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {isJkbose
                    ? ['10', '12'].includes(cls.id)
                      ? 'JKBOSE Exam'
                      : 'School'
                    : cls.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {['11', '12'].includes(activeClass) && (
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Stream:</span>
            {STREAMS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onStreamChange(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeStream === st
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {/* Quick eBook & Reference Selection Bar */}
        {subjects.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 mr-1">
              <Library className="w-3.5 h-3.5 text-indigo-600" />
              {isJkbose ? 'Supplementary NCERT eBooks:' : 'Quick eBooks &amp; Refs:'}
            </span>
            {subjects.map((subj) => (
              <a
                key={`quick-ebook-${subj.subjectCode}`}
                href={subj.ncertEbooks?.[0]?.url || 'https://ncert.nic.in/textbook.php'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold transition"
              >
                <BookOpen className="w-3 h-3" />
                {subj.subjectName} eBook
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Subject Selector Cards */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((subj) => {
            const active = currentSubject?.subjectCode === subj.subjectCode;
            const primaryEbook = subj.ncertEbooks?.[0];
            const primaryRef = subj.referenceBooks?.[0];
            return (
              <div
                key={subj.subjectCode}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedSubjectCode(subj.subjectCode);
                  if (subj.units?.[0]?.unitId) {
                    setExpandedUnits({ [subj.units[0].unitId]: true });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedSubjectCode(subj.subjectCode);
                  }
                }}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                    : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
                      style={{ backgroundColor: subj.accentColor || '#6366f1' }}
                    >
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-extrabold px-2 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono-num">
                      {subj.stats?.percent || 0}%
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 mt-3 text-sm">{subj.subjectName}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{subj.tagline}</p>
                  <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${subj.stats?.percent || 0}%`,
                        backgroundColor: subj.accentColor || '#6366f1',
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    {subj.stats?.completedSubtopics}/{subj.stats?.totalSubtopics} topics done
                    {subj.stats?.inProgressSubtopics > 0 && (
                      <span className="text-amber-600 font-semibold">
                        {' '}
                        • {subj.stats.inProgressSubtopics} in progress
                      </span>
                    )}
                  </p>
                </div>

                {/* eBook & Reference Quick Links inside Selection Card */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                  {primaryEbook && (
                    <a
                      href={primaryEbook.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title={primaryEbook.title}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold border border-indigo-200 transition"
                    >
                      <BookOpen className="w-3 h-3" />
                      NCERT eBook
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSubjectCode(subj.subjectCode);
                      setActiveTab('ebooks');
                    }}
                    title={primaryRef ? `${primaryRef.title}` : 'Open Reference Books'}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200 transition cursor-pointer"
                  >
                    <Award className="w-3 h-3" />
                    Ref Books ({subj.referenceBooks?.length || 0})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Subject Workspace */}
      {currentSubject && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Subject Banner & Tabs */}
          <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: currentSubject.accentColor || '#6366f1' }}
                  >
                    Class {currentSubject.classLevel} • {board}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {currentSubject.units.length} Units
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {currentSubject.subjectName}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  launchChatGpt(
                    `Class ${currentSubject.classLevel} ${currentSubject.subjectName} — ChatGPT Study`,
                    createSchoolStudyPrompt({
                      classLevel: currentSubject.classLevel,
                      subjectName: currentSubject.subjectName,
                      mode: ['10', '12'].includes(currentSubject.classLevel) ? 'pyq' : 'explain',
                      board,
                    })
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition cursor-pointer self-start"
              >
                <Sparkles className="w-4 h-4" />
                {['10', '12'].includes(currentSubject.classLevel)
                  ? `Class ${currentSubject.classLevel} Board Prep in ChatGPT`
                  : 'Practice in ChatGPT'}
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {[
                { id: 'syllabus', label: 'Syllabus & Subtopic Videos', icon: BookMarked },
                { id: 'ebooks', label: isJkbose ? 'Books & References' : 'NCERT eBooks & Reference Books', icon: Library },
                { id: 'pyqs', label: isJkbose ? 'JKBOSE PYQs & Solved Papers' : '10-Yr CBSE PYQs & Sample Papers', icon: FileText },
                { id: 'videos', label: 'Top YouTube Channels', icon: Youtube },
                {
                  id: 'chatgpt',
                  label: ['10', '12'].includes(currentSubject.classLevel)
                    ? 'ChatGPT (Board Prep)'
                    : 'ChatGPT Study Helper',
                  icon: Sparkles,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5">
            {/* TAB 1: Syllabus & Chapter/Subtopic Lectures */}
            {activeTab === 'syllabus' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
                  {canTrackProgress ? (
                    <>
                      <span>
                        Click any subtopic status pill to cycle:{' '}
                        <strong className="text-slate-700">Not Started → In Progress → Completed</strong>
                      </span>
                      <span className="font-semibold text-indigo-600">
                        Unit progress updates your Analytics Dashboard live!
                      </span>
                    </>
                  ) : isJkbose ? (
                    <span>JKBOSE topics use a shared study outline; board-specific progress tracking is not enabled yet.</span>
                  ) : (
                    <span>Guest preview: sign in to track topic completion and save progress.</span>
                  )}
                </div>

                {currentSubject.units.map((unit) => {
                  const isOpen = !!expandedUnits[unit.unitId];
                  const unitStatus = isJkbose ? 'Not tracked' : unit.stats.unitStatus;
                  const progressPercent = isJkbose ? 0 : unit.stats.percent;
                  const statusBadge =
                    unitStatus === 'Completed'
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      : unitStatus === 'Under Completion'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200';

                  return (
                    <div
                      key={unit.unitId}
                      className="rounded-2xl border border-slate-200 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleUnit(unit.unitId)}
                        className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50/80 hover:bg-slate-100/80 transition text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-indigo-600 uppercase">
                                Unit {unit.unitNumber}
                              </span>
                              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}>
                                {unitStatus}
                              </span>
                              <span className="text-[11px] text-slate-500 font-medium">
                                Weightage: ~{unit.weightageMarks} Marks
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-900 text-sm sm:text-base mt-0.5">
                              {unit.unitTitle}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-7 sm:pl-0">
                          <div className="w-28 h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full transition-all"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <span className="text-xs font-extrabold text-slate-700 font-mono-num w-10 text-right">
                            {progressPercent}%
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="p-4 space-y-4 bg-white">
                          {unit.chapters.map((ch) => (
                            <div
                              key={ch.chapterId}
                              className="rounded-xl border border-slate-200 p-4 space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                  <span className="text-[11px] font-bold text-slate-400 uppercase">
                                    {isJkbose
                                      ? `Chapter ${ch.chapterNumber} • progress not tracked`
                                      : `Chapter ${ch.chapterNumber} • ${ch.stats.completed}/${ch.stats.total} Done`}
                                    {ch.ncertHint ? ` • ${ch.ncertHint}` : ''}
                                  </span>
                                  <h5 className="font-bold text-slate-900 text-sm">
                                    {ch.chapterTitle}
                                  </h5>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 self-start">
                                  {ch.ebookUrl && (
                                    <a
                                      href={ch.ebookUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      title={ch.ebookTitle || 'Open NCERT Chapter eBook'}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200 transition"
                                    >
                                      <BookOpen className="w-3.5 h-3.5" />
                                      NCERT eBook
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  {ch.refBookUrl && (
                                    <a
                                      href={ch.refBookUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      title={ch.refBookTitle || 'Reference Book'}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs border border-amber-200 transition"
                                    >
                                      <Award className="w-3.5 h-3.5" />
                                      Ref Book
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  <YouTubeLink
                                    href={ch.playlistUrl}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition"
                                  >
                                    <Youtube className="w-3.5 h-3.5" />
                                    Chapter Playlist
                                    <ExternalLink className="w-3 h-3" />
                                  </YouTubeLink>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      launchChatGpt(
                                        `${ch.chapterTitle} — ChatGPT`,
                                        createSchoolStudyPrompt({
                                          classLevel: currentSubject.classLevel,
                                          subjectName: currentSubject.subjectName,
                                          unitTitle: unit.unitTitle,
                                          chapterTitle: ch.chapterTitle,
                                          board,
                                        })
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    ChatGPT
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="divide-y divide-slate-100">
                                {ch.subtopics.map((st) => {
                                  const isDone = !isJkbose && st.status === 'completed';
                                  const isProg = !isJkbose && st.status === 'in_progress';
                                  return (
                                    <div
                                      key={st.subtopicId}
                                      className="py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <button
                                          type="button"
                                          disabled={!canTrackProgress || updatingSubtopic === st.subtopicId}
                                          onClick={() => cycleStatus(unit.unitId, ch.chapterId, st)}
                                          title={
                                            !canTrackProgress
                                              ? isJkbose
                                                ? 'JKBOSE-specific progress tracking is not enabled yet'
                                                : 'Log in to save topic progress'
                                              : undefined
                                          }
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                                            isDone
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                              : isProg
                                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-indigo-300'
                                          }`}
                                        >
                                          {isDone ? (
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                          ) : isProg ? (
                                            <Clock3 className="w-3.5 h-3.5" />
                                          ) : (
                                            <Circle className="w-3.5 h-3.5" />
                                          )}
                                          {isJkbose ? 'Not tracked' : isDone ? 'Completed' : isProg ? 'In Progress' : 'Not Started'}
                                        </button>
                                        <span
                                          className={`text-xs sm:text-sm font-medium ${
                                            isDone ? 'line-through text-slate-400' : 'text-slate-800'
                                          }`}
                                        >
                                          {st.title}
                                        </span>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2 pl-8 lg:pl-0">
                                        <span className="text-[11px] text-slate-400 font-mono-num mr-1">
                                          ~{st.estimatedMinutes}m
                                        </span>
                                        {st.ebookUrl && (
                                          <a
                                            href={st.ebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Open NCERT Chapter eBook"
                                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold border border-indigo-200/80 transition"
                                          >
                                            <BookOpen className="w-3 h-3" />
                                            {st.ebookRef || 'NCERT eBook'}
                                          </a>
                                        )}
                                        {st.refBookUrl && (
                                          <a
                                            href={st.refBookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            title={st.refBookLabel || 'Reference Book'}
                                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold border border-amber-200/80 transition"
                                          >
                                            <Award className="w-3 h-3" />
                                            Ref Book
                                          </a>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() =>
                                            launchChatGpt(
                                              `${st.title} — ChatGPT`,
                                              createSchoolStudyPrompt({
                                                classLevel: currentSubject.classLevel,
                                                subjectName: currentSubject.subjectName,
                                                unitTitle: unit.unitTitle,
                                                chapterTitle: ch.chapterTitle,
                                                subtopicTitle: st.title,
                                                board,
                                              })
                                            )
                                          }
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-200/80 transition cursor-pointer"
                                        >
                                          <Sparkles className="w-3 h-3" />
                                          ChatGPT
                                        </button>
                                        <YouTubeLink
                                          href={st.videoUrl}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold border border-rose-200/80 transition"
                                        >
                                          <PlayCircle className="w-3 h-3" />
                                          Video
                                        </YouTubeLink>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: NCERT eBooks & Reference Books */}
            {activeTab === 'ebooks' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Official NCERT Textbooks (Free PDF Portal)
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {currentSubject.ncertEbooks.map((book) => (
                      <a
                        key={book.title}
                        href={book.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50 transition flex items-start justify-between gap-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-600 text-white">
                            NCERT Official • {book.bookCode}
                          </span>
                          <h5 className="font-bold text-slate-900 text-sm mt-2 group-hover:text-indigo-700">
                            {book.title}
                          </h5>
                          <p className="text-xs text-slate-600 mt-1">{book.description}</p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    All-in-One Guides, Exemplars &amp; Reference Books
                  </h4>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {currentSubject.referenceBooks.map((ref) => (
                      <a
                        key={ref.title}
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-4 rounded-xl border border-slate-200 hover:border-amber-300 hover:shadow-sm transition flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            {ref.category}
                          </span>
                          <h5 className="font-bold text-slate-900 text-sm mt-2">{ref.title}</h5>
                          <p className="text-[11px] text-slate-500 font-medium">By {ref.author}</p>
                          <p className="text-xs text-slate-600 mt-1.5">{ref.description}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 mt-3">
                          Explore Resource <ExternalLink className="w-3 h-3" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Board-specific papers */}
            {activeTab === 'pyqs' && (
              <div className="space-y-6">
                {isJkbose ? (
                  <>
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                      <h4 className="font-bold text-slate-900 text-sm">JKBOSE previous-year papers</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Search links below target JKBOSE-hosted PDFs; they open search results, not guaranteed direct downloads.
                        Confirm the class, subject, session and source before relying on a paper.
                      </p>
                      <a
                        href="https://jkbose.nic.in/"
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-2 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        JKBOSE official website <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {JKBOSE_PAPER_YEARS.map((year) => (
                        <a
                          key={year}
                          href={jkbosePaperSearchUrl(currentSubject.classLevel, currentSubject.subjectName, year)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex flex-col justify-between rounded-xl border border-slate-200 p-3.5 transition hover:border-rose-400 hover:bg-rose-50/40"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono-num text-lg font-extrabold text-rose-700">{year}</span>
                              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                            </div>
                            <p className="mt-1 text-xs font-semibold leading-snug text-slate-800">
                              Class {currentSubject.classLevel} {currentSubject.subjectName} paper
                            </p>
                          </div>
                          <span className="mt-2 text-[10px] text-slate-500">JKBOSE-site PDF search</span>
                        </a>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                      <h4 className="font-bold text-slate-900 text-sm">Solved-paper walkthroughs</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Find educator-led solutions for recent exam years. These are third-party search results, not
                        official answer keys; compare answers with the question paper and your teacher’s guidance.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {JKBOSE_SOLVED_PAPER_YEARS.map((year) => (
                          <YouTubeLink
                            key={year}
                            href={jkboseSolvedPaperSearchUrl(currentSubject.classLevel, currentSubject.subjectName, year)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                          >
                            {year} video solutions <ExternalLink className="h-3.5 w-3.5" />
                          </YouTubeLink>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm mb-3">
                        CBSE Official Sample Papers &amp; Competency Question Banks
                      </h4>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {currentSubject.samplePapers.map((sp) => (
                          <a
                            key={sp.title}
                            href={sp.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition flex flex-col justify-between"
                          >
                            <div>
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-600 text-white">
                                {sp.year} • {sp.source}
                              </span>
                              <h5 className="font-bold text-slate-900 text-xs sm:text-sm mt-2">{sp.title}</h5>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 mt-3">
                              Open Free Official PDF <ExternalLink className="w-3 h-3" />
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-slate-900 text-sm">
                          10-Year CBSE Previous Year Question Papers (2016–2025)
                        </h4>
                        <span className="text-[11px] text-slate-500">Free Official CBSE Archive</span>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                        {currentSubject.pyqs.map((pyq) => (
                          <a
                            key={pyq.year}
                            href={pyq.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-extrabold text-indigo-600 font-mono-num">{pyq.year}</span>
                                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                              </div>
                              <p className="text-xs font-semibold text-slate-800 mt-1 leading-snug">{pyq.title}</p>
                            </div>
                            <span className="text-[10px] text-slate-500 mt-2">{pyq.paperType}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB 4: Top YouTube Channels */}
            {activeTab === 'videos' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
                  Best educator channels for Class {currentSubject.classLevel} {currentSubject.subjectName}.
                  For chapter-wise and subtopic-wise playlists, use the <strong>Syllabus &amp; Subtopic Videos</strong> tab!
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentSubject.youtubeChannels.map((ch) => (
                    <YouTubeLink
                      key={ch.name}
                      href={ch.url}
                      className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50 transition flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-rose-600 font-bold text-xs">
                          <Youtube className="w-4 h-4" />
                          YouTube Channel
                        </div>
                        <h5 className="font-bold text-slate-900 text-sm mt-1.5">{ch.name}</h5>
                        <p className="text-xs text-slate-600 mt-1">{ch.specialty}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-rose-500 shrink-0" />
                    </YouTubeLink>
                  ))}
                </div>
              </div>
            )}
            {/* TAB 5: ChatGPT Study Helper */}
            {activeTab === 'chatgpt' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-extrabold text-emerald-950 text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      ChatGPT Study Helper — Class {currentSubject.classLevel} {currentSubject.subjectName}
                      {['10', '12'].includes(currentSubject.classLevel) && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                          {board} Exam Focus
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-emerald-900/80 mt-1 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      {isMobileDevice()
                        ? 'Opens the ChatGPT mobile app directly if installed, otherwise opens ChatGPT in your browser.'
                        : 'Opens ChatGPT Web on laptop/desktop (and launches the ChatGPT app automatically on mobile).'}
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    {
                      mode: 'explain',
                      title: 'Explain Concepts Step-by-Step',
                      desc: `${isJkbose ? 'Shared study outline' : 'NCERT'} Class ${currentSubject.classLevel} definitions, formulas, examples & 5 solved questions.`,
                    },
                    {
                      mode: 'pyq',
                      title: ['10', '12'].includes(currentSubject.classLevel)
                        ? `${board} Exam-Style Practice Set`
                        : 'Exam-Style Practice Paper',
                      desc: isJkbose
                        ? 'Generate clearly labeled practice questions; ChatGPT must not claim these are actual JKBOSE PYQs.'
                        : 'MCQs, Assertion-Reason, Short & Long questions with marking-scheme answers.',
                    },
                    {
                      mode: 'cheatsheet',
                      title: '1-Page Rapid Revision Sheet',
                      desc: 'Formulas, keywords, mnemonics & quick self-test questions before exams.',
                    },
                  ].map((card) => (
                    <button
                      key={card.mode}
                      type="button"
                      onClick={() =>
                        launchChatGpt(
                          `${card.title} — Class ${currentSubject.classLevel} ${currentSubject.subjectName}`,
                          createSchoolStudyPrompt({
                            classLevel: currentSubject.classLevel,
                            subjectName: currentSubject.subjectName,
                            mode: card.mode,
                            board,
                          })
                        )
                      }
                      className="text-left p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div>
                        <h5 className="font-extrabold text-slate-900 text-sm">{card.title}</h5>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{card.desc}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        Open in ChatGPT <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customDoubt.trim()) return;
                    const prompt = `I am a Class ${currentSubject.classLevel} ${board} student studying ${currentSubject.subjectName}.\n\nMy doubt: ${customDoubt.trim()}\n\nPlease explain clearly step-by-step with formulas/examples and exam tips.${isJkbose ? '\n\nDo not invent official JKBOSE syllabus or exam-pattern details; label uncertain information.' : ''}`;
                    launchChatGpt(`Custom Doubt — Class ${currentSubject.classLevel} ${currentSubject.subjectName}`, prompt);
                  }}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
                >
                  <label className="block text-xs font-extrabold text-slate-800">
                    Ask Your Own Question in ChatGPT
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={customDoubt}
                      onChange={(e) => setCustomDoubt(e.target.value)}
                      placeholder={`Type a Class ${currentSubject.classLevel} ${currentSubject.subjectName} doubt...`}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={!customDoubt.trim()}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      Open in ChatGPT
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
