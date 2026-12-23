export const getChatGptWebUrl = (prompt = '') =>
  prompt
    ? `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`
    : 'https://chatgpt.com/';

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be']);

function parseYouTubeUrl(url) {
  const parsedUrl = new URL(url);
  if (!YOUTUBE_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
    throw new TypeError('Expected a YouTube URL');
  }
  return parsedUrl;
}

export function isAndroidDevice() {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isMobileDevice() {
  return isAndroidDevice() || isIOSDevice();
}

/**
 * Builds the best launch URL for ChatGPT:
 * - On Android: uses an official intent:// URL targeting the ChatGPT APK (`com.openai.chatgpt`)
 *   with `S.browser_fallback_url` so if the app is not installed, Android opens ChatGPT in the browser.
 * - On iOS & Desktop: uses `https://chatgpt.com/?q=...` (universal link on iOS routes to the app if installed,
 *   and opens in Safari/desktop browser otherwise).
 */
export function getChatGptLaunchUrl(prompt = '') {
  const webUrl = getChatGptWebUrl(prompt);
  if (isAndroidDevice()) {
    const pathAndQuery = prompt
      ? `chatgpt.com/?q=${encodeURIComponent(prompt)}`
      : 'chatgpt.com/';
    return `intent://${pathAndQuery}#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=${encodeURIComponent(
      webUrl
    )};end;`;
  }
  return webUrl;
}

export async function copyPromptToClipboard(prompt) {
  try {
    await navigator.clipboard.writeText(prompt);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = prompt;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
}

export function openInChatGPT(prompt = '') {
  const webUrl = getChatGptWebUrl(prompt);
  if (typeof window === 'undefined') return webUrl;

  if (isAndroidDevice()) {
    // Android intent URI opens ChatGPT APK if installed, or falls back to browser_fallback_url
    window.location.href = getChatGptLaunchUrl(prompt);
    return webUrl;
  }

  if (isIOSDevice()) {
    // iOS universal link opens the ChatGPT app if installed, otherwise Safari
    window.location.href = webUrl;
    return webUrl;
  }

  // Laptop / Desktop: open ChatGPT web in a new tab
  window.open(webUrl, '_blank', 'noopener,noreferrer');
  return webUrl;
}

export function getYouTubeLaunchUrl(url) {
  const webUrl = parseYouTubeUrl(url).toString();
  if (!isAndroidDevice()) return webUrl;

  const intentPath = webUrl.replace(/^https?:\/\//i, '');
  return `intent://${intentPath}#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=${encodeURIComponent(
    webUrl
  )};end;`;
}

export function openInYouTube(url) {
  const webUrl = parseYouTubeUrl(url).toString();
  if (typeof window === 'undefined') return webUrl;

  if (isAndroidDevice()) {
    window.location.href = getYouTubeLaunchUrl(webUrl);
    return webUrl;
  }

  if (isIOSDevice()) {
    window.location.href = webUrl;
    return webUrl;
  }

  window.open(webUrl, '_blank', 'noopener,noreferrer');
  return webUrl;
}

export function createLanguagePrompt(prompt, language = 'english') {
  const languageInstruction =
    language === 'hinglish'
      ? 'Respond in natural Hinglish, mixing conversational Hindi and English. Write all Hindi words using English/Roman letters only; do not use Devanagari or any non-Latin script. Keep headings and technical terms in English, and explain them in simple Hinglish.'
      : 'Respond entirely in clear English. Do not switch to Hindi or Hinglish.';

  return `${prompt}\n\nResponse language and script:\n${languageInstruction}`;
}

export function createSchoolStudyPrompt({
  classLevel,
  subjectName,
  unitTitle,
  chapterTitle,
  subtopicTitle,
  mode = 'explain',
  board = 'CBSE',
}) {
  const isBoard = classLevel === '10' || classLevel === '12';
  const isJkbose = board === 'JKBOSE';
  const boardLabel = isJkbose ? 'JKBOSE' : 'CBSE';
  const scope = [
    `${boardLabel} Class ${classLevel}`,
    subjectName,
    unitTitle,
    chapterTitle,
    subtopicTitle,
  ]
    .filter(Boolean)
    .join(' — ');

  if (mode === 'pyq') {
    const boardGuidance = isJkbose
      ? 'Create exam-style practice, not claimed actual PYQs. Do not invent JKBOSE-specific paper patterns or official syllabus details; if the pattern is not provided, label assumptions and keep question formats general.'
      : `${isBoard ? 'Use CBSE Board PYQ patterns' : 'Use a school annual-exam pattern'}.`;
    return `Act as a senior ${boardLabel} Class ${classLevel} ${subjectName} examiner.\n\nTopic: ${scope}\n\nPlease generate:\n1. 5 MCQs (including 2 assertion-reason questions)\n2. 3 Short Answer questions (2–3 marks)\n3. 2 Long Answer / Case-Study questions (${isBoard ? '5 marks' : '4–5 marks'})\n4. Full step-by-step marking-scheme answers and answer keys.\n5. Top common mistakes students lose marks on in this topic.\n\n${boardGuidance}`;
  }

  if (mode === 'cheatsheet') {
    const examTips = isJkbose
      ? '- General revision tips; do not invent JKBOSE-specific weightage or official exam guidance'
      : isBoard
      ? '- High-weightage CBSE Board exam tips'
      : '- School annual exam tips';
    return `Create a crisp 1-page rapid revision cheat sheet for:\n\n${scope}\n\nInclude:\n- Key definitions & NCERT keywords\n- All important formulas, equations, theorems, or dates\n- Short memory tricks/mnemonics\n- 3 quick self-test questions with answers\n${examTips}`;
  }

  if (isJkbose) {
    return `You are an expert JKBOSE Class ${classLevel} tutor. Help me study:\n\n${scope}\n\nThe topic outline in my study app may be shared NCERT material, not an official JKBOSE syllabus. Explain the concepts clearly, and do not claim unverified syllabus coverage, prescribed books, or exam patterns as official JKBOSE facts.\n\nPlease:\n1. Explain from fundamentals in simple language with clear headings and bullet points.\n2. List relevant formulas, laws, definitions, diagrams, and worked examples.\n3. Give 5 practice questions with hints and step-by-step solutions.\n4. End with a 3-minute revision summary.`;
  }

  return `You are an expert NCERT & CBSE Class ${classLevel} tutor. Help me master:\n\n${scope}\n\nPlease:\n1. Explain from fundamentals in simple language with clear headings and bullet points.\n2. List all important formulas, laws, definitions, diagrams to draw, or worked examples.\n3. ${isBoard ? 'Highlight CBSE Class ' + classLevel + ' Board Exam key points and how to score full marks.' : 'Connect clearly to the NCERT textbook concepts.'}\n4. Give 5 practice questions (with hints and complete step-by-step solutions).\n5. End with a 3-minute revision summary.`;
}

export function createCollegeStudyPrompt({
  university,
  programme,
  semester,
  courseTitle,
  unitTitle,
  topicTitle,
  mode = 'explain',
}) {
  const scope = [university, programme, semester, courseTitle, unitTitle, topicTitle]
    .filter(Boolean)
    .join(' — ');

  if (mode === 'pyq') {
    return `Act as a university professor for Jammu NEP 2020 FYUGP.\n\nCourse/Topic: ${scope}\n\nPlease provide:\n1. 5 university exam short-answer questions (2–3 marks)\n2. 3 medium-answer analytical questions (6–8 marks)\n3. 2 long-answer essay/derivation questions (12–15 marks)\n4. Structured model answers with key terminology and exam-writing tips.\n\nDo not claim these are actual past official papers; treat them as exam-style practice.`;
  }

  if (mode === 'cheatsheet') {
    return `Create a crisp semester-exam revision cheat sheet for:\n\n${scope}\n\nInclude key definitions, theorems/formulas/models, comparison tables where useful, and 3 quick viva/exam questions with answers. Label supplementary examples clearly.`;
  }

  return `You are an expert undergraduate tutor. Help me study this Jammu NEP/FYUGP college topic:\n\n${scope}\n\nPlease:\n1. Explain the topic from fundamentals, with simple definitions and key concepts.\n2. Cover any standard formulas, laws, theorems, derivations, or examples relevant to this topic.\n3. Connect the explanation directly to the course syllabus and NEP undergraduate level.\n4. Use clear headings, bullet points, short worked examples, and common diagrams or analogies where useful.\n5. Give 10 practice questions: 5 conceptual, 3 numerical or application-based if applicable, and 2 previous-year-exam-style questions.\n6. Provide hints, complete solutions, and answer keys for every question.\n7. End with a 5-minute revision summary and the most common student mistakes.\n\nDo not invent a claim as an official university-prescribed textbook or syllabus content. Label suggested readings and examples as supplementary.`;
}
