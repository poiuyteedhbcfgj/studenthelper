const ytCollegeUrl = (courseTitle, topic) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${courseTitle} ${topic} BSc BA BCom BCA NEP lecture`
  )}`;

export const COLLEGE_RESOURCE_LINKS = {
  juSyllabus: 'https://jammuuniversity.ac.in/student/UG-NEP',
  clujSyllabus: 'https://clujammu.ac.in/v1/nep_syllabus.php',
};

const slug = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const UNI_META = {
  JU: {
    universityName: 'University of Jammu (JU)',
    officialSyllabusUrl: COLLEGE_RESOURCE_LINKS.juSyllabus,
    pyqPortalUrl: 'https://www.jammuuniversity.ac.in/',
  },
  CLUJ: {
    universityName: 'Cluster University of Jammu (CLUJ)',
    officialSyllabusUrl: COLLEGE_RESOURCE_LINKS.clujSyllabus,
    pyqPortalUrl: 'https://www.clujammu.ac.in/',
  },
};

const OPEN_EBOOKS_BY_COURSE_TITLE = {
  'English Communication & Academic Writing': [
    {
      title: 'OpenStax Writing Guide with Handbook',
      url: 'https://openstax.org/books/writing-guide/pages/1-introduction',
      note: 'Open academic-writing supplement.',
    },
  ],
  'Understanding India & Environmental Studies (EVS)': [
    {
      title: 'OpenStax Biology 2e',
      url: 'https://openstax.org/books/biology-2e/pages/1-introduction',
      note: 'Use ecology and biodiversity chapters as supplementary reading.',
    },
  ],
  'Digital Tools, LaTeX & Python Basics (Skill Enhancement)': [
    {
      title: 'Think Python 2e',
      url: 'https://greenteapress.com/wp/think-python-2e/',
      note: 'Free online textbook with PDF and HTML editions.',
    },
  ],
  'Data Literacy, Entrepreneurship & J&K Economy': [
    {
      title: 'OpenStax Introductory Statistics',
      url: 'https://openstax.org/books/introductory-statistics/pages/1-introduction',
      note: 'Open textbook for data and statistics foundations.',
    },
    {
      title: 'OpenStax Introduction to Business',
      url: 'https://openstax.org/books/introduction-business/pages/1-introduction',
      note: 'Supplementary business and entrepreneurship reading.',
    },
  ],
  'Web Design, Git & NEP Field Work / Mini Internship': [
    {
      title: 'Pro Git',
      url: 'https://git-scm.com/book/en/v2',
      note: 'Free online book; downloadable PDF and EPUB.',
    },
    {
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org/',
      note: 'Open web-development reference, not a textbook.',
    },
  ],
  'Physics Major: Mechanics, Waves & Optics': [
    {
      title: 'OpenStax University Physics, Volume 1',
      url: 'https://openstax.org/books/university-physics-volume-1/pages/1-introduction',
      note: 'Open university-level mechanics and waves textbook.',
    },
  ],
  'Mathematics Minor: Calculus, Algebra & Differential Equations': [
    {
      title: 'OpenStax Calculus, Volume 1',
      url: 'https://openstax.org/books/calculus-volume-1/pages/1-introduction',
      note: 'Open textbook for calculus foundations.',
    },
    {
      title: 'Discrete Mathematics: An Open Introduction',
      url: 'https://discrete.openmathbooks.org/dmoi4.html',
      note: 'Free open textbook; useful supplementary mathematics.',
    },
  ],
  'Chemistry Major: Inorganic, Organic & Physical Chemistry': [
    {
      title: 'OpenStax Chemistry 2e',
      url: 'https://openstax.org/books/chemistry-2e/pages/1-introduction',
      note: 'Open general-chemistry textbook.',
    },
  ],
  'Electrodynamics, Quantum Mechanics & Solid State Physics': [
    {
      title: 'OpenStax University Physics, Volume 3',
      url: 'https://openstax.org/books/university-physics-volume-3/pages/1-introduction',
      note: 'Open textbook for optics and modern-physics foundations.',
    },
  ],
  'FYUGP Honours: Research Methodology & Dissertation': [
    {
      title: 'Social Science Research: Principles, Methods, and Practices',
      url: 'https://digitalcommons.usf.edu/oa_textbooks/3/',
      note: 'Free open textbook; use for general research-methods guidance.',
    },
  ],
  'Political Science Major: Understanding Political Theory': [
    {
      title: 'OpenStax American Government 3e',
      url: 'https://openstax.org/books/american-government-3e/pages/1-introduction',
      note: 'Comparative concepts only; this book covers the United States, not the JU/CLUJ syllabus.',
    },
  ],
  'Economics Minor: Microeconomics-I & Indian Economy': [
    {
      title: 'OpenStax Principles of Economics 3e',
      url: 'https://openstax.org/books/principles-economics-3e/pages/1-introduction',
      note: 'Open economics textbook; pair with India-specific syllabus materials.',
    },
  ],
  'History Major: History of India & Modern Imperialism': [
    {
      title: 'OpenStax World History, Volume 1',
      url: 'https://openstax.org/books/world-history-volume-1/pages/1-introduction',
      note: 'Global-history supplement; not a substitute for India-specific readings.',
    },
  ],
  'International Relations, Macroeconomics & Public Admin': [
    {
      title: 'OpenStax American Government 3e',
      url: 'https://openstax.org/books/american-government-3e/pages/1-introduction',
      note: 'Comparative governance supplement; U.S.-focused, not a JU/CLUJ prescribed text.',
    },
    {
      title: 'OpenStax Principles of Economics 3e',
      url: 'https://openstax.org/books/principles-economics-3e/pages/1-introduction',
      note: 'Open macroeconomics and economics supplement.',
    },
  ],
  'Social Research Methods & Honours Dissertation': [
    {
      title: 'Social Science Research: Principles, Methods, and Practices',
      url: 'https://digitalcommons.usf.edu/oa_textbooks/3/',
      note: 'Free open textbook for general research-methods guidance.',
    },
  ],
  'Financial Accounting & Business Management': [
    {
      title: 'OpenStax Principles of Financial Accounting',
      url: 'https://openstax.org/books/principles-financial-accounting/pages/1-why-it-matters',
      note: 'Open introductory financial-accounting textbook.',
    },
    {
      title: 'OpenStax Introduction to Business',
      url: 'https://openstax.org/books/introduction-business/pages/1-introduction',
      note: 'Supplementary business-management reading.',
    },
  ],
  'Business Laws & Company Law': [
    {
      title: 'OpenStax Business Law I Essentials',
      url: 'https://openstax.org/books/business-law-i-essentials/pages/1-introduction',
      note: 'U.S.-law textbook; use only for general concepts, not Indian law or your prescribed syllabus.',
    },
    {
      title: 'India Code',
      url: 'https://www.indiacode.nic.in/',
      note: 'Official Indian legislation reference.',
    },
  ],
  'Management Accounting & Corporate Accounting': [
    {
      title: 'OpenStax Principles of Managerial Accounting',
      url: 'https://openstax.org/books/principles-managerial-accounting/pages/1-why-it-matters',
      note: 'Open textbook for management-accounting foundations.',
    },
  ],
  'Income Tax Law, GST & Financial Management': [
    {
      title: 'Income Tax Department of India',
      url: 'https://www.incometax.gov.in/iec/foportal/',
      note: 'Official Indian tax guidance and services.',
    },
    {
      title: 'Goods and Services Tax Portal',
      url: 'https://www.gst.gov.in/',
      note: 'Official Indian GST guidance and services.',
    },
  ],
  'Business Research, Financial Analytics & Dissertation': [
    {
      title: 'Social Science Research: Principles, Methods, and Practices',
      url: 'https://digitalcommons.usf.edu/oa_textbooks/3/',
      note: 'Free open textbook for research-methods guidance.',
    },
    {
      title: 'An Introduction to Statistical Learning',
      url: 'https://www.statlearning.com/',
      note: 'Free book downloads for statistical learning and data analysis.',
    },
  ],
  'Programming in C, C++ & Data Structures': [
    {
      title: 'Wikibooks: C Programming',
      url: 'https://en.wikibooks.org/wiki/C_Programming',
      note: 'Free collaboratively written C programming book.',
    },
    {
      title: 'LearnCpp',
      url: 'https://www.learncpp.com/',
      note: 'Free C++ tutorial and reference.',
    },
  ],
  'Discrete Mathematics & Computer System Architecture': [
    {
      title: 'Discrete Mathematics: An Open Introduction',
      url: 'https://discrete.openmathbooks.org/dmoi4.html',
      note: 'Free open textbook for discrete mathematics.',
    },
  ],
  'Database Management Systems (DBMS) & Operating Systems': [
    {
      title: 'Database Design, 2nd Edition',
      url: 'https://opentextbc.ca/dbdesign01/',
      note: 'Free CC-licensed textbook with PDF and EPUB downloads.',
    },
    {
      title: 'Operating Systems: Three Easy Pieces',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
      note: 'Free online operating-systems textbook.',
    },
  ],
  'Computer Networks, Software Engineering & Web Tech': [
    {
      title: 'Computer Networking: Principles, Protocols and Practice',
      url: 'https://www.computer-networking.info/',
      note: 'Open-source undergraduate networking e-book.',
    },
    {
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org/',
      note: 'Open web-development reference, not a textbook.',
    },
    {
      title: 'Pro Git',
      url: 'https://git-scm.com/book/en/v2',
      note: 'Free online book; downloadable PDF and EPUB.',
    },
  ],
  'Machine Learning, Cloud Computing & Honours Capstone': [
    {
      title: 'An Introduction to Statistical Learning',
      url: 'https://www.statlearning.com/',
      note: 'Free PDF books with R and Python editions.',
    },
  ],
};

function getOpenEbooks(courseTitle, nepCategory, programme) {
  const exact = OPEN_EBOOKS_BY_COURSE_TITLE[courseTitle];
  if (exact?.length) return exact;

  const haystack = `${courseTitle} ${programme}`.toLowerCase();
  if (/\b(physics|mechanics|optics|quantum|electro)\w*/.test(haystack)) {
    return [{
      title: 'OpenStax University Physics',
      url: 'https://openstax.org/details/books/university-physics-volume-1',
      note: 'Free open university-physics textbook; check the prescribed syllabus for exact volume and editions.',
    }];
  }
  if (/chemistry|biochemistry/.test(haystack)) {
    return [{
      title: 'OpenStax Chemistry 2e',
      url: 'https://openstax.org/details/books/chemistry-2e',
      note: 'Free open chemistry textbook; use alongside your course syllabus.',
    }];
  }
  if (/mathematics|calculus|algebra|statistics|discrete/.test(haystack)) {
    return [{
      title: 'OpenStax Calculus Volume 1',
      url: 'https://openstax.org/details/books/calculus-volume-1',
      note: 'Free open calculus textbook; suitable as a supplementary undergraduate resource.',
    }];
  }
  if (/computer|programming|software|web|data|machine learning|database|network/.test(haystack)) {
    return [{
      title: 'The Open Textbook Library',
      url: 'https://open.umn.edu/opentextbooks/',
      note: 'Search the open library for the exact undergraduate computer-science subject.',
    }];
  }
  if (/economics|accounting|finance|business|management|commerce|tax/.test(haystack)) {
    return [{
      title: 'OpenStax Principles of Economics',
      url: 'https://openstax.org/details/books/principles-economics-3e',
      note: 'Free open economics resource; pair it with your official programme syllabus.',
    }];
  }
  if (/history|political|sociology|psychology|philosophy|public admin|international relation/.test(haystack)) {
    return [{
      title: 'Directory of Open Access Books',
      url: `https://directory.doabooks.org/search?query=${encodeURIComponent(courseTitle)}`,
      note: 'Browse peer-reviewed open-access books for this subject.',
    }];
  }
  if (/biology|environment|botany|zoology/.test(haystack)) {
    return [{
      title: 'OpenStax Biology 2e',
      url: 'https://openstax.org/details/books/biology-2e',
      note: 'Free open biology textbook; use the syllabus units for required coverage.',
    }];
  }
  if (/english|language|communication|literature/.test(haystack) || nepCategory === 'AEC') {
    return [{
      title: 'OpenStax Writing Guide with Handbook',
      url: 'https://openstax.org/details/books/writing-guide',
      note: 'Free open academic-writing textbook.',
    }];
  }

  return [{
    title: 'Directory of Open Access Books',
    url: `https://directory.doabooks.org/search?query=${encodeURIComponent(courseTitle)}`,
    note: 'Search free peer-reviewed academic books for this undergraduate course.',
  }];
}

function makeCollegeCourse({
  university,
  programme,
  semester,
  nepCategory,
  courseCode,
  courseTitle,
  credits = 4,
  accentColor = '#0ea5e9',
  ebookTitle,
  ebookUrl,
  referenceBooks = [],
  units,
}) {
  const meta = UNI_META[university];
  const primaryBook = referenceBooks[0];
  const openEbooks = getOpenEbooks(courseTitle, nepCategory, programme);
  const primaryEbook = openEbooks[0];
  const primaryRefHint = primaryEbook?.title || (primaryBook ? `${primaryBook.author}` : courseCode);

  return {
    university,
    universityName: meta.universityName,
    programme,
    semester,
    nepCategory,
    courseCode,
    courseTitle,
    credits,
    accentColor,
    officialSyllabusUrl: meta.officialSyllabusUrl,
    pyqPortalUrl: meta.pyqPortalUrl,
    ebookTitle: primaryEbook?.title || ebookTitle || '',
    ebookUrl: primaryEbook?.url || ebookUrl || '',
    openEbooks,
    referenceBooks,
    units: units.map((u, uIdx) => {
      const unitId = `${university}-${courseCode}-u${uIdx + 1}`;
      return {
        unitId,
        unitNumber: uIdx + 1,
        unitTitle: u.unitTitle,
        playlistUrl: ytCollegeUrl(courseTitle, u.unitTitle),
        topics: u.topics.map((t, tIdx) => ({
          topicId: `${unitId}-t${tIdx + 1}-${slug(t).slice(0, 16)}`,
          title: t,
          ebookRef: `${primaryRefHint} • Unit ${uIdx + 1}.${tIdx + 1}`,
          videoUrl: ytCollegeUrl(courseTitle, t),
        })),
      };
    }),
  };
}

function buildNepCommonCourses(university, programme, semester) {
  const pSlug = slug(programme);
  if (semester === 'Sem 1-2') {
    return [
      makeCollegeCourse({
        university,
        programme,
        semester,
        nepCategory: 'AEC',
        courseCode: `${university}-${pSlug}-UAECET101`,
        courseTitle: 'English Communication & Academic Writing',
        credits: 2,
        accentColor: '#ec4899',
        referenceBooks: [
          {
            title: 'Effective Technical Communication',
            author: 'M. Ashraf Rizvi',
            role: 'Prescribed Textbook',
            url: 'https://www.google.com/search?q=Effective+Technical+Communication+M+Ashraf+Rizvi',
          },
          {
            title: 'Business Communication',
            author: 'Meenakshi Raman & Prakash Singh',
            role: 'Suggested Reading',
            url: 'https://www.google.com/search?q=Business+Communication+Meenakshi+Raman+Prakash+Singh',
          },
        ],
        units: [
          { unitTitle: 'Communication Theory, Listening & Reading Comprehension', topics: ['Verbal & Non-Verbal Communication', 'Barriers to Communication', 'Skimming, Scanning & Précis Writing'] },
          { unitTitle: 'Formal Writing, Reports & Workplace Drafting', topics: ['Business Letters & Emails', 'Report & Resume Drafting', 'Oral Presentation Skills'] },
        ],
      }),
      makeCollegeCourse({
        university,
        programme,
        semester,
        nepCategory: 'VAC',
        courseCode: `${university}-${pSlug}-UVAUIT101`,
        courseTitle: 'Understanding India & Environmental Studies (EVS)',
        credits: 2,
        accentColor: '#10b981',
        units: [
          { unitTitle: 'Indian Heritage, Knowledge Traditions & Constitutional Values', topics: ['Indus & Vedic Heritage', 'Freedom Struggle & Constitutional Ideals', 'Fundamental Duties & Federalism'] },
          { unitTitle: 'Ecosystems, Biodiversity & Sustainable Development', topics: ['Structure & Function of Ecosystems', 'Biodiversity Conservation in J&K / Himalayas', 'Climate Change, Pollution & Environmental Laws'] },
        ],
      }),
      makeCollegeCourse({
        university,
        programme,
        semester,
        nepCategory: 'SEC',
        courseCode: `${university}-${pSlug}-USECPT101`,
        courseTitle: 'Digital Tools, LaTeX & Python Basics (Skill Enhancement)',
        credits: 2,
        accentColor: '#8b5cf6',
        ebookTitle: 'Think Python 2e (Free Open Textbook)',
        ebookUrl: 'https://greenteapress.com/wp/think-python-2e/',
        referenceBooks: [
          {
            title: 'Programming with Python',
            author: 'E. Balagurusamy',
            role: 'Prescribed Textbook',
            url: 'https://www.google.com/search?q=Programming+with+Python+E+Balagurusamy',
          },
          {
            title: "LaTeX: Beginner's Guide (Packt)",
            author: 'Stefan Kottwitz',
            role: 'Prescribed Textbook',
            url: 'https://www.google.com/search?q=LaTeX+Beginners+Guide+Stefan+Kottwitz',
          },
        ],
        units: [
          { unitTitle: 'Digital Ecosystem, LaTeX & Document Preparation', topics: ['LaTeX Typesetting & Equations', 'Cloud Storage & Cyber Hygiene'] },
          { unitTitle: 'Introduction to Problem Solving & Python', topics: ['Flowcharts, Variables & Control Flow', 'Functions, Lists & Dictionaries'] },
        ],
      }),
    ];
  }

  if (semester === 'Sem 3-4') {
    return [
      makeCollegeCourse({
        university,
        programme,
        semester,
        nepCategory: 'MDC',
        courseCode: `${university}-${pSlug}-UMDCET201`,
        courseTitle: 'Data Literacy, Entrepreneurship & J&K Economy',
        credits: 3,
        accentColor: '#f59e0b',
        referenceBooks: [
          {
            title: 'Entrepreneurship Development',
            author: 'S.S. Khanka',
            role: 'Prescribed Textbook',
            url: 'https://www.google.com/search?q=SS+Khanka+Entrepreneurship+Development',
          },
        ],
        units: [
          { unitTitle: 'Spreadsheet Analytics & Visualization', topics: ['Data Cleaning & Pivot Tables', 'Descriptive Statistics & Charts'] },
          { unitTitle: 'Startup Ecosystem & Regional Economy', topics: ['Business Model Canvas & MSME Schemes', 'Horticulture, Tourism & Service Economy of J&K'] },
        ],
      }),
      makeCollegeCourse({
        university,
        programme,
        semester,
        nepCategory: 'SEC',
        courseCode: `${university}-${pSlug}-USECWD201`,
        courseTitle: 'Web Design, Git & NEP Field Work / Mini Internship',
        credits: 2,
        accentColor: '#8b5cf6',
        ebookTitle: 'MDN Web Docs (Free Open Reference)',
        ebookUrl: 'https://developer.mozilla.org/',
        referenceBooks: [
          {
            title: 'MDN Web Docs & HTML5/CSS3 Reference',
            author: 'Mozilla Foundation',
            role: 'Prescribed Reference',
            url: 'https://developer.mozilla.org/',
          },
        ],
        units: [
          { unitTitle: 'Responsive HTML5, CSS & Portfolio Building', topics: ['Semantic HTML & Flexbox/Grid', 'Hosting & Version Control with Git'] },
          { unitTitle: 'NEP Field Work / Community Engagement', topics: ['Problem Identification & Survey Design', 'Project Report & Viva Presentation'] },
        ],
      }),
    ];
  }

  return [];
}

function buildUniversityData(university) {
  const courses = [];

  // ==================== B.Sc. ====================
  courses.push(
    makeCollegeCourse({
      university,
      programme: 'B.Sc.',
      semester: 'Sem 1-2',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJPHT101`,
      courseTitle: 'Physics Major: Mechanics, Waves & Optics',
      credits: 4,
      accentColor: '#3b82f6',
      referenceBooks: [
        {
          title: 'Physics for B.Sc. Students (NEP 2020 — University of Jammu)',
          author: 'P.S. Hemne & C.L. Arora',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Physics+for+BSc+Students+PS+Hemne+CL+Arora+University+of+Jammu+NEP',
        },
        {
          title: 'Mechanics',
          author: 'D.S. Mathur',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Mechanics+DS+Mathur',
        },
        {
          title: 'An Introduction to Mechanics',
          author: 'Daniel Kleppner & Robert J. Kolenkow',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Kleppner+Kolenkow+Introduction+to+Mechanics',
        },
        {
          title: 'Optics',
          author: 'Ajoy Ghatak',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Ajoy+Ghatak+Optics',
        },
        {
          title: 'Advanced Practical Physics for Students',
          author: 'B.L. Flint & H.T. Worsnop',
          role: 'Practical / Lab',
          url: 'https://www.google.com/search?q=Flint+Worsnop+Advanced+Practical+Physics',
        },
      ],
      units: [
        { unitTitle: 'Vectors, Laws of Motion & Rotational Dynamics', topics: ['Frame of Reference & Coriolis Force', 'Moment of Inertia & Angular Momentum', 'Central Forces & Kepler Laws'] },
        { unitTitle: 'Oscillations, Elasticity & Wave Optics', topics: ['Damped & Forced Harmonic Oscillations', 'Interference (Newton Rings & Michelson)', 'Fraunhofer Diffraction & Polarisation'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Sc.',
      semester: 'Sem 1-2',
      nepCategory: 'MI',
      courseCode: `${university}-UMJMTT102`,
      courseTitle: 'Mathematics Minor: Calculus, Algebra & Differential Equations',
      credits: 4,
      accentColor: '#6366f1',
      referenceBooks: [
        {
          title: 'Differential Calculus & Integral Calculus',
          author: 'Shanti Narayan & P.K. Mittal',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Shanti+Narayan+PK+Mittal+Differential+Calculus',
        },
        {
          title: 'Calculus',
          author: 'H. Anton, I. Birens & S. Davis',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Anton+Birens+Davis+Calculus',
        },
        {
          title: 'Modern Algebra',
          author: 'Surjeet Singh & Qazi Zameeruddin',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Surjeet+Singh+Qazi+Zameeruddin+Modern+Algebra',
        },
        {
          title: 'Topics in Algebra',
          author: 'I.N. Herstein',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=IN+Herstein+Topics+in+Algebra',
        },
      ],
      units: [
        { unitTitle: 'Differential Calculus & Successive Differentiation', topics: ['Leibnitz Theorem & Taylor Series', 'Curvature, Asymptotes & Curve Tracing'] },
        { unitTitle: 'Integral Calculus & Ordinary Differential Equations', topics: ['Reduction Formulas & Quadrature', 'First-Order & Linear Differential Equations'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Sc.',
      semester: 'Sem 3-4',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJCHT201`,
      courseTitle: 'Chemistry Major: Inorganic, Organic & Physical Chemistry',
      credits: 4,
      accentColor: '#10b981',
      referenceBooks: [
        {
          title: 'Concise Inorganic Chemistry',
          author: 'J.D. Lee',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Concise+Inorganic+Chemistry+JD+Lee',
        },
        {
          title: 'Principles of Inorganic Chemistry',
          author: 'B.R. Puri, L.R. Sharma & K.C. Kalia',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Puri+Sharma+Kalia+Principles+of+Inorganic+Chemistry',
        },
        {
          title: 'Organic Chemistry',
          author: 'R.T. Morrison, R.N. Boyd & S.K. Bhattacharjee',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Morrison+Boyd+Bhattacharjee+Organic+Chemistry',
        },
        {
          title: 'Principles of Physical Chemistry',
          author: 'B.R. Puri, L.R. Sharma & L.S. Pathania',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Puri+Sharma+Pathania+Principles+of+Physical+Chemistry',
        },
        {
          title: 'Comprehensive Practical Organic Chemistry',
          author: 'V.K. Ahluwalia & Sunita Dhingra',
          role: 'Practical / Lab',
          url: 'https://www.google.com/search?q=VK+Ahluwalia+Sunita+Dhingra+Practical+Organic+Chemistry',
        },
      ],
      units: [
        { unitTitle: 'Chemical Thermodynamics & Phase Equilibria', topics: ['Maxwell Relations & Clausius-Clapeyron', 'Gibbs Phase Rule & Binary Systems'] },
        { unitTitle: 'Stereochemistry & Reaction Mechanisms', topics: ['Optical & Geometrical Isomerism', 'Carbocations, Carbanions & Free Radicals'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Sc.',
      semester: 'Sem 5-6',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJPHT301`,
      courseTitle: 'Electrodynamics, Quantum Mechanics & Solid State Physics',
      credits: 4,
      accentColor: '#3b82f6',
      referenceBooks: [
        {
          title: 'Introduction to Electrodynamics',
          author: 'David J. Griffiths',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Griffiths+Introduction+to+Electrodynamics',
        },
        {
          title: 'Electricity and Magnetism (Berkeley Course)',
          author: 'Edward M. Purcell',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Purcell+Electricity+and+Magnetism',
        },
        {
          title: 'Mathematical Physics',
          author: 'H.K. Dass / Satya Prakash',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=HK+Dass+Mathematical+Physics',
        },
      ],
      units: [
        { unitTitle: 'Maxwell Equations & Wave Propagation', topics: ['Displacement Current & Poynting Theorem', 'Time-Independent Schrödinger Equation'] },
        { unitTitle: 'Crystal Structure & Nuclear Models', topics: ['Bravais Lattices & Band Theory', 'Liquid Drop & Shell Model'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Sc.',
      semester: 'Sem 7-8',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJRES401`,
      courseTitle: 'FYUGP Honours: Research Methodology & Dissertation',
      credits: 6,
      accentColor: '#6366f1',
      referenceBooks: [
        {
          title: 'Research Methodology: Methods and Techniques',
          author: 'C.R. Kothari',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=CR+Kothari+Research+Methodology',
        },
        {
          title: 'Mathematical Analysis',
          author: 'S.C. Malik & Savita Arora',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=SC+Malik+Savita+Arora+Mathematical+Analysis',
        },
      ],
      units: [
        { unitTitle: 'Literature Review, Hypothesis & Scientific Writing', topics: ['Sampling Design & Statistical Testing', 'LaTeX, Citation Ethics & Plagiarism Checks'] },
        { unitTitle: 'UG Honours Dissertation & Defense', topics: ['Experimental / Computational Data Analysis', 'Thesis Submission & Viva Voce'] },
      ],
    }),
    ...buildNepCommonCourses(university, 'B.Sc.', 'Sem 1-2'),
    ...buildNepCommonCourses(university, 'B.Sc.', 'Sem 3-4')
  );

  // ==================== B.A. ====================
  courses.push(
    makeCollegeCourse({
      university,
      programme: 'B.A.',
      semester: 'Sem 1-2',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJPST101`,
      courseTitle: 'Political Science Major: Understanding Political Theory',
      credits: 4,
      accentColor: '#e11d48',
      referenceBooks: [
        {
          title: 'An Introduction to Political Theory',
          author: 'O.P. Gauba',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=OP+Gauba+Introduction+to+Political+Theory',
        },
        {
          title: 'Indian Government and Politics',
          author: 'B.L. Fadia',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=BL+Fadia+Indian+Government+and+Politics',
        },
        {
          title: 'Indian Polity',
          author: 'M. Laxmikanth',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=M+Laxmikanth+Indian+Polity',
        },
      ],
      units: [
        { unitTitle: 'Nature of Political Theory & Key Concepts', topics: ['Liberty, Equality & Justice (Rawls)', 'Sovereignty, Rights & Citizenship'] },
        { unitTitle: 'Indian Constitutional Framework', topics: ['Preamble, Fundamental Rights & DPSP', 'Parliament, Federalism & Judicial Review'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.A.',
      semester: 'Sem 1-2',
      nepCategory: 'MI',
      courseCode: `${university}-UMJECT101`,
      courseTitle: 'Economics Minor: Microeconomics-I & Indian Economy',
      credits: 4,
      accentColor: '#f59e0b',
      referenceBooks: [
        {
          title: 'Modern Microeconomics / Advanced Economic Theory',
          author: 'H.L. Ahuja',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=HL+Ahuja+Microeconomics',
        },
        {
          title: 'Modern Microeconomics',
          author: 'A. Koutsoyiannis',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Koutsoyiannis+Modern+Microeconomics',
        },
        {
          title: 'Intermediate Microeconomics',
          author: 'Hal R. Varian',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Hal+Varian+Intermediate+Microeconomics',
        },
      ],
      units: [
        { unitTitle: 'Demand, Consumer Behaviour & Production', topics: ['Ordinal Utility & Revealed Preference', 'Isoquants & Returns to Scale'] },
        { unitTitle: 'Market Structures & Factor Pricing', topics: ['Monopoly & Monopolistic Competition', 'Oligopoly & Kinked Demand Curve'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.A.',
      semester: 'Sem 3-4',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJHTT201`,
      courseTitle: 'History Major: History of India & Modern Imperialism',
      credits: 4,
      accentColor: '#e11d48',
      referenceBooks: [
        {
          title: "India's Ancient Past",
          author: 'R.S. Sharma',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=RS+Sharma+Indias+Ancient+Past',
        },
        {
          title: 'Early India: From the Origins to AD 1300',
          author: 'Romila Thapar',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Romila+Thapar+Early+India',
        },
        {
          title: 'History of Modern India',
          author: 'Bipan Chandra',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Bipan+Chandra+History+of+Modern+India',
        },
      ],
      units: [
        { unitTitle: 'Early Medieval India & Cultural Synthesis', topics: ['Bhakti & Sufi Movements', 'Mughal Administration & Economy'] },
        { unitTitle: 'Modern Indian Nationalism & Regional History', topics: ['1857 Revolt & Gandhian Mass Movements', 'Socio-Political Developments in J&K'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.A.',
      semester: 'Sem 5-6',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJPST301`,
      courseTitle: 'International Relations, Macroeconomics & Public Admin',
      credits: 4,
      accentColor: '#e11d48',
      referenceBooks: [
        {
          title: 'Global Politics',
          author: 'Andrew Heywood',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Andrew+Heywood+Global+Politics',
        },
        {
          title: 'Macroeconomic Theory',
          author: 'M.L. Jhingan',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=ML+Jhingan+Macroeconomic+Theory',
        },
      ],
      units: [
        { unitTitle: 'Theories of International Relations', topics: ['Realism, Liberalism & Constructivism', 'Cold War, UN & India Foreign Policy'] },
        { unitTitle: 'Public Administration & Good Governance', topics: ['Weberian Bureaucracy & New Public Management', 'E-Governance & Panchayati Raj'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.A.',
      semester: 'Sem 7-8',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJART401`,
      courseTitle: 'Social Research Methods & Honours Dissertation',
      credits: 6,
      accentColor: '#8b5cf6',
      referenceBooks: [
        {
          title: 'Methodology of Social Research',
          author: 'Ram Ahuja',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Ram+Ahuja+Methodology+of+Social+Research',
        },
      ],
      units: [
        { unitTitle: 'Qualitative & Quantitative Field Survey', topics: ['Questionnaire Design & Case Studies', 'Policy Brief Writing & Data Coding'] },
        { unitTitle: 'UG Honours Research Project', topics: ['Field Data Collection', 'Dissertation Defense'] },
      ],
    }),
    ...buildNepCommonCourses(university, 'B.A.', 'Sem 1-2'),
    ...buildNepCommonCourses(university, 'B.A.', 'Sem 3-4')
  );

  // ==================== B.Com. / BBA ====================
  courses.push(
    makeCollegeCourse({
      university,
      programme: 'B.Com. / BBA',
      semester: 'Sem 1-2',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJCMT101`,
      courseTitle: 'Financial Accounting & Business Management',
      credits: 4,
      accentColor: '#f59e0b',
      referenceBooks: [
        {
          title: 'Financial Accounting',
          author: 'S.N. Maheshwari & S.K. Maheshwari',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=SN+Maheshwari+SK+Maheshwari+Financial+Accounting',
        },
        {
          title: 'Principles of Management',
          author: 'Harold Koontz & Heinz Weihrich',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Koontz+Weihrich+Principles+of+Management',
        },
      ],
      units: [
        { unitTitle: 'Accounting Standards (Ind AS), Depreciation & Consignment', topics: ['Double Entry, BRS & Final Accounts', 'Hire Purchase & Branch Accounts'] },
        { unitTitle: 'Partnership & Departmental Accounting', topics: ['Dissolution & Piecemeal Distribution', 'Joint Venture & Royalty Accounts'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Com. / BBA',
      semester: 'Sem 1-2',
      nepCategory: 'MI',
      courseCode: `${university}-UMICMT102`,
      courseTitle: 'Business Laws & Company Law',
      credits: 4,
      accentColor: '#6366f1',
      referenceBooks: [
        {
          title: 'Business Law',
          author: 'P.C. Tulsian / M.K. Sharma',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=PC+Tulsian+Business+Law',
        },
        {
          title: 'Company Law',
          author: 'Dr. S.K. Matta / Avtar Singh',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Avtar+Singh+Company+Law',
        },
      ],
      units: [
        { unitTitle: 'Indian Contract Act, 1872', topics: ['Offer, Acceptance & Consideration', 'Void Agreements & Breach Remedies'] },
        { unitTitle: 'Sale of Goods Act & Companies Act, 2013', topics: ['Conditions vs Warranties', 'Incorporation, MOA/AOA & Board Meetings'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Com. / BBA',
      semester: 'Sem 3-4',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJCMT201`,
      courseTitle: 'Management Accounting & Corporate Accounting',
      credits: 4,
      accentColor: '#f59e0b',
      referenceBooks: [
        {
          title: 'Management Accounting',
          author: 'M.Y. Khan & P.K. Jain',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Khan+Jain+Management+Accounting',
        },
        {
          title: 'Cost Accounting',
          author: 'M.N. Arora',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=MN+Arora+Cost+Accounting',
        },
      ],
      units: [
        { unitTitle: 'Company Final Accounts & Amalgamation', topics: ['Schedule III Balance Sheet & P&L', 'Valuation of Shares & Goodwill'] },
        { unitTitle: 'Cost Sheet, Marginal Costing & Budgeting', topics: ['CVP & Break-Even Analysis', 'Standard Costing & Variance Analysis'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Com. / BBA',
      semester: 'Sem 5-6',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJCMT301`,
      courseTitle: 'Income Tax Law, GST & Financial Management',
      credits: 4,
      accentColor: '#10b981',
      referenceBooks: [
        {
          title: "Students' Guide to Income Tax / Direct Taxes",
          author: 'V.K. Singhania',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=VK+Singhania+Direct+Taxes',
        },
      ],
      units: [
        { unitTitle: 'Heads of Income & Tax Computation', topics: ['Salary, House Property & Capital Gains', 'Deductions under Chapter VI-A & GST Basics'] },
        { unitTitle: 'Capital Budgeting & Working Capital', topics: ['NPV, IRR & Cost of Capital', 'Dividend Policy & Capital Structure'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.Com. / BBA',
      semester: 'Sem 7-8',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJCMT401`,
      courseTitle: 'Business Research, Financial Analytics & Dissertation',
      credits: 6,
      accentColor: '#8b5cf6',
      referenceBooks: [
        {
          title: 'Business Research Methods',
          author: 'Donald R. Cooper & Pamela S. Schindler',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Cooper+Schindler+Business+Research+Methods',
        },
      ],
      units: [
        { unitTitle: 'Empirical Finance & Hypothesis Testing', topics: ['Regression & Portfolio Risk Analysis', 'Corporate Governance Audit'] },
        { unitTitle: 'UG Honours Research Project', topics: ['Industry Study & Financial Modelling', 'Dissertation Viva'] },
      ],
    }),
    ...buildNepCommonCourses(university, 'B.Com. / BBA', 'Sem 1-2'),
    ...buildNepCommonCourses(university, 'B.Com. / BBA', 'Sem 3-4')
  );

  // ==================== B.C.A. ====================
  courses.push(
    makeCollegeCourse({
      university,
      programme: 'B.C.A.',
      semester: 'Sem 1-2',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJBCA101`,
      courseTitle: 'Programming in C, C++ & Data Structures',
      credits: 4,
      accentColor: '#0ea5e9',
      referenceBooks: [
        {
          title: 'Let Us C / Understanding Pointers in C',
          author: 'Yashavant P. Kanetkar',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Let+Us+C+Yashavant+Kanetkar',
        },
        {
          title: 'Programming with C (Schaum Series)',
          author: 'Byron Gottfried',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Byron+Gottfried+Programming+with+C',
        },
        {
          title: 'Object-Oriented Programming with C++',
          author: 'E. Balagurusamy',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=E+Balagurusamy+Object+Oriented+Programming+C%2B%2B',
        },
        {
          title: 'Data Structures Using C and C++',
          author: 'Tanenbaum, Langsam & Augenstein',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Tanenbaum+Langsam+Augenstein+Data+Structures+Using+C',
        },
      ],
      units: [
        { unitTitle: 'C Fundamentals, Pointers & Structures', topics: ['Control Statements, Functions & Recursion', 'Pointers, Dynamic Memory & File Handling'] },
        { unitTitle: 'Linear & Non-Linear Data Structures', topics: ['Arrays, Linked Lists, Stacks & Queues', 'Binary Search Trees, Graphs & Sorting'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.C.A.',
      semester: 'Sem 1-2',
      nepCategory: 'MI',
      courseCode: `${university}-UMIBCA102`,
      courseTitle: 'Discrete Mathematics & Computer System Architecture',
      credits: 4,
      accentColor: '#6366f1',
      referenceBooks: [
        {
          title: 'Discrete Mathematical Structures with Applications to Computer Science',
          author: 'J.P. Tremblay & R.P. Manohar',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Tremblay+Manohar+Discrete+Mathematical+Structures',
        },
        {
          title: 'Discrete Mathematics and Its Applications',
          author: 'Kenneth H. Rosen',
          role: 'Suggested Reading',
          url: 'https://www.google.com/search?q=Kenneth+Rosen+Discrete+Mathematics',
        },
        {
          title: 'Computer System Architecture',
          author: 'M. Morris Mano',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Morris+Mano+Computer+System+Architecture',
        },
      ],
      units: [
        { unitTitle: 'Logic, Sets, Relations & Graph Theory', topics: ['Propositional Logic & Mathematical Induction', 'Planar Graphs, Trees & Shortest Paths'] },
        { unitTitle: 'Boolean Algebra & Digital Architecture', topics: ['K-Map Simplification & Flip-Flops', 'Instruction Cycle, Pipelining & Memory Hierarchy'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.C.A.',
      semester: 'Sem 3-4',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJBCA201`,
      courseTitle: 'Database Management Systems (DBMS) & Operating Systems',
      credits: 4,
      accentColor: '#0ea5e9',
      referenceBooks: [
        {
          title: 'Operating System Concepts',
          author: 'Silberschatz, Galvin & Gagne',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Silberschatz+Galvin+Gagne+Operating+System+Concepts',
        },
        {
          title: 'Database System Concepts',
          author: 'Abraham Silberschatz & Henry F. Korth',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Korth+Database+System+Concepts',
        },
      ],
      units: [
        { unitTitle: 'ER Modelling, SQL & Normalization', topics: ['ER-to-Relational Mapping & Joins', '1NF, 2NF, 3NF, BCNF & Transactions (ACID)'] },
        { unitTitle: 'OS Process Scheduling & Memory Management', topics: ['CPU Scheduling & Deadlocks', 'Paging, Segmentation & Virtual Memory'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.C.A.',
      semester: 'Sem 5-6',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJBCA301`,
      courseTitle: 'Computer Networks, Software Engineering & Web Tech',
      credits: 4,
      accentColor: '#10b981',
      referenceBooks: [
        {
          title: 'Computer Networks',
          author: 'Andrew S. Tanenbaum',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Tanenbaum+Computer+Networks',
        },
      ],
      units: [
        { unitTitle: 'OSI/TCP-IP, Routing & Network Security', topics: ['IPv4 Subnetting, TCP Congestion & HTTP/DNS', 'SDLC, Agile & Testing Methodologies'] },
        { unitTitle: 'Modern Web & REST APIs', topics: ['JavaScript ES6+, React & Node/Express', 'Authentication & Cloud Deployment'] },
      ],
    }),
    makeCollegeCourse({
      university,
      programme: 'B.C.A.',
      semester: 'Sem 7-8',
      nepCategory: 'MJ',
      courseCode: `${university}-UMJBCA401`,
      courseTitle: 'Machine Learning, Cloud Computing & Honours Capstone',
      credits: 6,
      accentColor: '#8b5cf6',
      referenceBooks: [
        {
          title: 'Pattern Recognition and Machine Learning',
          author: 'Christopher M. Bishop',
          role: 'Prescribed Textbook',
          url: 'https://www.google.com/search?q=Bishop+Pattern+Recognition+and+Machine+Learning',
        },
      ],
      units: [
        { unitTitle: 'Supervised & Unsupervised Learning', topics: ['Linear/Logistic Regression & Decision Trees', 'Clustering, Neural Networks & Evaluation Metrics'] },
        { unitTitle: 'Honours Software Capstone & Research Paper', topics: ['System Architecture & Benchmarking', 'Project Demo & Dissertation'] },
      ],
    }),
    ...buildNepCommonCourses(university, 'B.C.A.', 'Sem 1-2'),
    ...buildNepCommonCourses(university, 'B.C.A.', 'Sem 3-4')
  );

  return courses;
}

export const COLLEGE_CURRICULUM_DATA = [
  ...buildUniversityData('JU'),
  ...buildUniversityData('CLUJ'),
];
