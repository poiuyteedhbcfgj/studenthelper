import { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Save,
  ClipboardCheck,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';

const SAMPLE_QUESTIONS_BY_SUBJECT = {
  Mathematics: [
    {
      q: 'If HCF(26, 91) = 13, what is LCM(26, 91)?',
      options: ['182', '91', '26', '364'],
      answer: 0,
    },
    {
      q: 'For which value of k will the quadratic equation 2x² + kx + 3 = 0 have two equal real roots?',
      options: ['±√6', '±2√6', '±6', '±3√2'],
      answer: 1,
    },
    {
      q: 'If sin A = 3/5 (A is acute), then what is the value of cos A?',
      options: ['4/5', '3/4', '5/4', '1/5'],
      answer: 0,
    },
    {
      q: 'What is the distance between points P(2, 3) and Q(5, 7)?',
      options: ['4', '5', '6', '7'],
      answer: 1,
    },
    {
      q: 'A card is drawn from a well-shuffled deck of 52 cards. What is the probability of getting a king of red colour?',
      options: ['1/13', '1/26', '1/52', '2/13'],
      answer: 1,
    },
  ],
  Science: [
    {
      q: 'Which of the following reactions is an example of an exothermic decomposition or displacement reaction? Fe + CuSO₄ → FeSO₄ + Cu is a:',
      options: ['Combination reaction', 'Displacement reaction', 'Double displacement', 'Decomposition'],
      answer: 1,
    },
    {
      q: 'What is the SI unit of Power of a lens?',
      options: ['Watt', 'Joule', 'Dioptre', 'Metre'],
      answer: 2,
    },
    {
      q: 'In human beings, the breakdown of pyruvate to give carbon dioxide, water and energy takes place in:',
      options: ['Cytoplasm', 'Mitochondria', 'Chloroplast', 'Nucleus'],
      answer: 1,
    },
    {
      q: 'If three resistors of 2 Ω, 3 Ω, and 6 Ω are connected in parallel, what is their equivalent resistance?',
      options: ['11 Ω', '1 Ω', '2 Ω', '0.5 Ω'],
      answer: 1,
    },
    {
      q: 'Which functional group is present in Ethanoic Acid (CH₃COOH)?',
      options: ['Alcohol (-OH)', 'Aldehyde (-CHO)', 'Ketone (>C=O)', 'Carboxylic acid (-COOH)'],
      answer: 3,
    },
  ],
  Physics: [
    {
      q: 'The dimensional formula for Universal Gravitational Constant G is:',
      options: ['[M⁻¹ L³ T⁻²]', '[M L³ T⁻²]', '[M⁻¹ L² T⁻²]', '[M L² T⁻²]'],
      answer: 0,
    },
    {
      q: 'A particle moves with uniform circular motion. Which physical quantity remains constant in magnitude?',
      options: ['Velocity vector', 'Acceleration vector', 'Speed & Kinetic Energy', 'Displacement'],
      answer: 2,
    },
    {
      q: 'What is the SI unit of Electric Flux?',
      options: ['N·m²/C', 'N/C', 'V/m', 'C/m²'],
      answer: 0,
    },
    {
      q: 'In Young’s Double Slit Experiment, if slit separation d is halved, fringe width β becomes:',
      options: ['Half', 'Double', 'Four times', 'Unchanged'],
      answer: 1,
    },
    {
      q: 'Which semiconductor device operates primarily in reverse breakdown voltage for voltage regulation?',
      options: ['LED', 'Photodiode', 'Zener Diode', 'Solar Cell'],
      answer: 2,
    },
  ],
  Default: [
    {
      q: 'According to CBSE Competency Guidelines, which strategy yields the highest marks in 5-mark long answers?',
      options: [
        'Writing a single long paragraph without headings',
        'Structured bullet points + NCERT keywords + neat diagram/formula',
        'Only writing the final answer without steps',
        'Skipping internal choices',
      ],
      answer: 1,
    },
    {
      q: 'In NCERT Board preparation, why are Exemplar & 10-year PYQs essential?',
      options: [
        'They reveal recurring CBSE marking schemes & HOTS patterns',
        'They replace reading the textbook completely',
        'They are only for Class 9',
        'None of the above',
      ],
      answer: 0,
    },
    {
      q: 'During a timed board mock test, what should you do with a lengthy doubtful question?',
      options: [
        'Spend 20 minutes stuck on it',
        'Mark for Review & Next, then revisit after finishing easy questions',
        'Leave the exam hall',
        'Guess immediately without reading options',
      ],
      answer: 1,
    },
    {
      q: 'Active recall + spaced repetition improves long-term retention compared to passive re-reading by:',
      options: ['Testing memory retrieval under exam-like conditions', 'Avoiding practice papers', 'Reading once before sleep', 'Skipping notes'],
      answer: 0,
    },
    {
      q: 'What is the ideal Pomodoro study cycle for deep NCERT problem-solving?',
      options: ['5 min study, 25 min break', '25–50 min focused study, 5–10 min break', '3 hours with phone notifications on', 'Zero breaks'],
      answer: 1,
    },
  ],
};

function formatClock(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TimerMockStudio({ subjects, activeClass, onSessionSaved }) {
  const [studioTab, setStudioTab] = useState('focus'); // 'focus' | 'mock'

  // === Focus / Pomodoro Timer State ===
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(
    activeClass === 'UG' ? 'College Studies' : subjects[0]?.subjectName || 'Mathematics'
  );
  const [chapterTitle, setChapterTitle] = useState('');
  const [topicsInput, setTopicsInput] = useState('');
  const [focusRating, setFocusRating] = useState(90);
  const [saveMessage, setSaveMessage] = useState('');
  const [savingFocus, setSavingFocus] = useState(false);

  // === Testbook-Style Mock Test State ===
  const [mockSubject, setMockSubject] = useState(
    activeClass === 'UG' ? 'College Studies' : subjects[0]?.subjectName || 'Mathematics'
  );
  const [mockDurationMin, setMockDurationMin] = useState(15);
  const [mockPhase, setMockPhase] = useState('setup'); // 'setup' | 'live' | 'result'
  const [mockSecondsLeft, setMockSecondsLeft] = useState(15 * 60);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedReview, setMarkedReview] = useState({});
  const [visited, setVisited] = useState({ 0: true });
  const [mockResult, setMockResult] = useState(null);

  const focusTimerRef = useRef(null);
  const mockTimerRef = useRef(null);

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.subjectName === selectedSubject)) {
      setSelectedSubject(subjects[0].subjectName);
      setMockSubject(subjects[0].subjectName);
    }
  }, [subjects, selectedSubject]);

  // Focus countdown effect
  useEffect(() => {
    if (!isRunning) return;
    focusTimerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(focusTimerRef.current);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(focusTimerRef.current);
  }, [isRunning]);

  // Mock Test countdown effect
  useEffect(() => {
    if (mockPhase !== 'live') return;
    mockTimerRef.current = setInterval(() => {
      setMockSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(mockTimerRef.current);
          handleSubmitMock(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(mockTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockPhase]);

  const handleSelectPreset = (mins) => {
    setIsRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
    setSaveMessage('');
  };

  const handleSaveFocusSession = async () => {
    if (!selectedSubject.trim()) {
      setSaveMessage('Enter the subject you studied before saving this session.');
      return;
    }
    const elapsedSeconds = presetMinutes * 60 - secondsLeft;
    const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60) || presetMinutes);
    setSavingFocus(true);
    setSaveMessage('');
    try {
      await api.logSession({
        classLevel: activeClass,
        mode: presetMinutes === 25 ? 'pomodoro' : 'focus',
        subjectName: selectedSubject,
        chapterTitle: chapterTitle || `${selectedSubject} Study Session`,
        topicsCovered: topicsInput ? topicsInput.split(',') : [chapterTitle || `${selectedSubject} Revision`],
        plannedMinutes: presetMinutes,
        durationMinutes: elapsedMinutes,
        focusScore: focusRating,
      });
      setIsRunning(false);
      setSaveMessage(`Saved ${elapsedMinutes} min in ${selectedSubject} to your Analytics!`);
      await onSessionSaved();
    } finally {
      setSavingFocus(false);
    }
  };

  const mockQuestions =
    SAMPLE_QUESTIONS_BY_SUBJECT[mockSubject] ||
    (mockSubject.includes('Math')
      ? SAMPLE_QUESTIONS_BY_SUBJECT.Mathematics
      : mockSubject.includes('Sci')
      ? SAMPLE_QUESTIONS_BY_SUBJECT.Science
      : mockSubject.includes('Phy')
      ? SAMPLE_QUESTIONS_BY_SUBJECT.Physics
      : SAMPLE_QUESTIONS_BY_SUBJECT.Default);

  const startMockTest = () => {
    setAnswers({});
    setMarkedReview({});
    setVisited({ 0: true });
    setCurrentQIdx(0);
    setMockSecondsLeft(mockDurationMin * 60);
    setMockResult(null);
    setMockPhase('live');
  };

  const goToQuestion = (idx) => {
    setCurrentQIdx(idx);
    setVisited((prev) => ({ ...prev, [idx]: true }));
  };

  const handleSubmitMock = async () => {
    clearInterval(mockTimerRef.current);
    const totalQuestions = mockQuestions.length;
    let attempted = 0;
    let correct = 0;
    mockQuestions.forEach((q, idx) => {
      if (answers[idx] !== undefined) {
        attempted += 1;
        if (answers[idx] === q.answer) correct += 1;
      }
    });
    const markedCount = Object.values(markedReview).filter(Boolean).length;
    const scorePercent = Math.round((correct / totalQuestions) * 100);
    const timeUsedMin = Math.max(1, Math.round((mockDurationMin * 60 - mockSecondsLeft) / 60) || 1);

    setMockResult({
      totalQuestions,
      attempted,
      correct,
      markedCount,
      scorePercent,
      timeUsedMin,
    });
    setMockPhase('result');

    await api.logSession({
      classLevel: activeClass,
      mode: 'mock_test',
      subjectName: mockSubject,
      chapterTitle: `Class ${activeClass} ${mockSubject} Mock Test`,
      topicsCovered: [`${mockSubject} Mock Test (${scorePercent}%)`],
      plannedMinutes: mockDurationMin,
      durationMinutes: timeUsedMin,
      focusScore: Math.max(70, Math.min(100, scorePercent + 15)),
      mockTest: {
        title: `CBSE Class ${activeClass} ${mockSubject} Timed Mock`,
        totalQuestions,
        attempted,
        correct,
        markedForReview: markedCount,
        scorePercent,
      },
    });
    await onSessionSaved();
  };

  const focusTotalSec = presetMinutes * 60;
  const focusProgress = focusTotalSec > 0 ? ((focusTotalSec - secondsLeft) / focusTotalSec) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 inline-flex gap-2 shadow-sm">
        <button
          type="button"
          onClick={() => setStudioTab('focus')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            studioTab === 'focus'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Timer className="w-4 h-4" />
          Focus &amp; Pomodoro Study Timer
        </button>
        {activeClass !== 'UG' && (
          <button
            type="button"
            onClick={() => setStudioTab('mock')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              studioTab === 'mock'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Testbook-Style Mock Test Timer
          </button>
        )}
      </div>
      {activeClass === 'UG' && (
        <p className="text-xs text-slate-500">
          The sample mock tests are currently school-focused. Use the study timer to log your university study sessions.
        </p>
      )}

      {/* === TAB 1: FOCUS / POMODORO TIMER === */}
      {studioTab === 'focus' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center shadow-xl">
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {[15, 25, 45, 60, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectPreset(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    presetMinutes === m
                      ? 'bg-indigo-500 text-white shadow'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {m}m {m === 25 ? '(Pomodoro)' : ''}
                </button>
              ))}
            </div>

            {/* Circular Timer Ring */}
            <div className="relative w-56 h-56 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - focusProgress / 100)}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs uppercase tracking-widest text-indigo-300 font-semibold">
                  {selectedSubject}
                </span>
                <span className="text-4xl font-extrabold font-mono-num mt-1">
                  {formatClock(secondsLeft)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1">
                  {isRunning ? 'Deep Focus Active' : 'Ready to Study'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg transition cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {isRunning ? 'Pause' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                }}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-900 text-lg">
              Tag What You Are Studying Today
            </h3>
            <p className="text-xs text-slate-500">
              Logging your timer session updates today&apos;s study hours, topics covered across subjects, active goals, and your Productivity Score.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
              {activeClass === 'UG' ? (
                <input
                  type="text"
                  required
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  placeholder="e.g., Botany, Economics"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              ) : (
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {subjects.map((s) => (
                    <option key={s.subjectCode} value={s.subjectName}>
                      {s.subjectName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Chapter / Unit Name</label>
              <input
                type="text"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                placeholder="e.g., Quadratic Equations / Electrostatics"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Topics Covered (comma-separated)
              </label>
              <input
                type="text"
                value={topicsInput}
                onChange={(e) => setTopicsInput(e.target.value)}
                placeholder="e.g., Discriminant Formula, Word Problems, 2023 PYQ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Self-Rated Focus Quality: <span className="text-indigo-600 font-bold">{focusRating}%</span>
              </label>
              <input
                type="range"
                min="40"
                max="100"
                step="5"
                value={focusRating}
                onChange={(e) => setFocusRating(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {saveMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {saveMessage}
              </div>
            )}

            <button
              type="button"
              disabled={savingFocus}
              onClick={handleSaveFocusSession}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow transition cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingFocus ? 'Saving to Analytics...' : 'Finish & Save Session to Analytics'}
            </button>
          </div>
        </div>
      )}

      {/* === TAB 2: TESTBOOK-STYLE MOCK TEST SIMULATOR === */}
      {studioTab === 'mock' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {mockPhase === 'setup' && (
            <div className="p-6 sm:p-8 max-w-2xl mx-auto text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <ClipboardCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  Testbook-Style NCERT Mock Test Simulator
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Practice under real exam pressure with a live countdown timer, color-coded Question Palette, Mark for Review flags, and instant analytics tracking.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-left pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Subject</label>
                  <select
                    value={mockSubject}
                    onChange={(e) => setMockSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.subjectCode} value={s.subjectName}>
                        {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Test Duration (Minutes)</label>
                  <select
                    value={mockDurationMin}
                    onChange={(e) => setMockDurationMin(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value={10}>10 Minutes (Sprint)</option>
                    <option value={15}>15 Minutes (Standard)</option>
                    <option value={30}>30 Minutes (Unit Test)</option>
                    <option value={60}>60 Minutes (Half Syllabus)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={startMockTest}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Launch Live Mock Test ({mockQuestions.length} Questions)
              </button>
            </div>
          )}

          {mockPhase === 'live' && (
            <div>
              {/* Top Exam Header */}
              <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                    Class {activeClass} CBSE Mock Simulator
                  </span>
                  <h4 className="font-bold text-sm">{mockSubject} — Timed Practice Test</h4>
                </div>
                <div className="flex items-center gap-4">
                  <div className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/15 font-mono-num text-sm font-bold text-amber-300 flex items-center gap-2">
                    <Timer className="w-4 h-4" />
                    Time Left: {formatClock(mockSecondsLeft)}
                  </div>
                  <button
                    type="button"
                    onClick={handleSubmitMock}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition cursor-pointer"
                  >
                    Submit Test
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12">
                {/* Question Area */}
                <div className="lg:col-span-8 p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-600 uppercase">
                      Question {currentQIdx + 1} of {mockQuestions.length}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">+1 Mark • No Negative Marking</span>
                  </div>

                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    {mockQuestions[currentQIdx].q}
                  </p>

                  <div className="space-y-2.5">
                    {mockQuestions[currentQIdx].options.map((opt, optIdx) => {
                      const selected = answers[currentQIdx] === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [currentQIdx]: optIdx }))}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium flex items-center gap-3 transition cursor-pointer ${
                            selected
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-semibold'
                              : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-700'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMarkedReview((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }));
                          if (currentQIdx < mockQuestions.length - 1) goToQuestion(currentQIdx + 1);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold border border-violet-200 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {markedReview[currentQIdx] ? 'Unmark Review' : 'Mark for Review & Next'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => {
                            const copy = { ...prev };
                            delete copy[currentQIdx];
                            return copy;
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        Clear Response
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentQIdx === 0}
                        onClick={() => goToQuestion(currentQIdx - 1)}
                        className="p-2 rounded-xl border border-slate-200 disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={currentQIdx === mockQuestions.length - 1}
                        onClick={() => goToQuestion(currentQIdx + 1)}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        Save &amp; Next <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Testbook-style Question Palette */}
                <div className="lg:col-span-4 p-5 bg-slate-50 space-y-4">
                  <h5 className="font-extrabold text-slate-900 text-sm">Question Palette</h5>
                  <div className="grid grid-cols-5 gap-2">
                    {mockQuestions.map((_, idx) => {
                      const isAns = answers[idx] !== undefined;
                      const isRev = !!markedReview[idx];
                      const isVis = !!visited[idx];
                      let colorCls = 'bg-white border-slate-300 text-slate-600'; // Not Visited
                      if (isAns && isRev) colorCls = 'bg-indigo-600 border-indigo-600 text-white';
                      else if (isRev) colorCls = 'bg-violet-600 border-violet-600 text-white';
                      else if (isAns) colorCls = 'bg-emerald-500 border-emerald-500 text-white';
                      else if (isVis) colorCls = 'bg-rose-500 border-rose-500 text-white';

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => goToQuestion(idx)}
                          className={`h-10 rounded-xl border font-bold text-xs transition cursor-pointer ${colorCls} ${
                            currentQIdx === idx ? 'ring-2 ring-offset-2 ring-slate-900' : ''
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-emerald-500" /> Answered
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-rose-500" /> Not Answered
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-violet-600" /> Marked Review
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-white border border-slate-300" /> Not Visited
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mockPhase === 'result' && mockResult && (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Mock Test Saved to Analytics!
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  Your Score: {mockResult.correct}/{mockResult.totalQuestions} ({mockResult.scorePercent}%)
                </h3>
                <p className="text-xs text-slate-500">
                  Attempted {mockResult.attempted} • Marked for Review {mockResult.markedCount} • Time Used {mockResult.timeUsedMin} min
                </p>
              </div>

              <div className="space-y-3 max-w-2xl mx-auto">
                {mockQuestions.map((q, idx) => {
                  const chosen = answers[idx];
                  const isCorrect = chosen === q.answer;
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border text-xs ${
                        isCorrect ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <p className="font-bold text-slate-900">
                        Q{idx + 1}. {q.q}
                      </p>
                      <p className="mt-1.5 text-slate-700">
                        Your answer:{' '}
                        <strong>{chosen !== undefined ? q.options[chosen] : 'Not Attempted'}</strong> • Correct:{' '}
                        <strong className="text-emerald-700">{q.options[q.answer]}</strong>
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setMockPhase('setup')}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
                >
                  Take Another Mock Test
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
