const ytPlaylistUrl = (classLevel, subjectName, chapterTitle) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `NCERT Class ${classLevel} ${subjectName} ${chapterTitle} full chapter playlist`
  )}&sp=EgIQAw%253D%253D`;

const ytVideoUrl = (classLevel, subjectName, chapterTitle, subtopicTitle) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `Class ${classLevel} ${subjectName} ${chapterTitle} ${subtopicTitle} NCERT explanation`
  )}`;

const buildTenYearPyqs = (classLevel, subjectName) => {
  const years = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016];
  const isBoardClass = classLevel === '10' || classLevel === '12';
  return years.map((year) => ({
    year,
    title: isBoardClass
      ? `CBSE Class ${classLevel} ${subjectName} Board Paper (${year})`
      : `CBSE Class ${classLevel} ${subjectName} Annual Practice Paper (${year})`,
    url:
      year >= 2019
        ? 'https://www.cbse.gov.in/cbsenew/question-paper.html'
        : 'https://cbseacademic.nic.in/web_material/QuestionBank/',
    paperType: isBoardClass ? 'Official Board Question Paper + Marking Scheme' : 'NCERT / CBSE Practice Archive',
  }));
};

const buildSamplePapers = (classLevel, subjectName) => [
  {
    title: `CBSE Official Sample Question Paper (SQP) - Class ${classLevel} ${subjectName}`,
    source: 'CBSE Academic (Official Free)',
    url:
      classLevel === '12'
        ? 'https://cbseacademic.nic.in/SQP_CLASSXII_2024-25.html'
        : classLevel === '10'
        ? 'https://cbseacademic.nic.in/SQP_CLASSX_2024-25.html'
        : 'https://cbseacademic.nic.in/curriculum_2025.html',
    year: '2024-25',
  },
  {
    title: `CBSE Additional Practice Questions & Competency Bank - ${subjectName}`,
    source: 'CBSE Academic',
    url: 'https://cbseacademic.nic.in/additionalPQ.html',
    year: '2024-25',
  },
  {
    title: `NCERT Exemplar Problems & Solutions - Class ${classLevel} ${subjectName}`,
    source: 'NCERT Official',
    url: 'https://ncert.nic.in/exemplar-problems.php',
    year: 'Latest Edition',
  },
];

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function buildChapterEbookUrl(primaryEbook, chapterNum) {
  if (!primaryEbook?.url) return 'https://ncert.nic.in/textbook.php';
  const match = primaryEbook.url.match(/([a-z0-9]+)=0-(\d+)/i);
  if (match) {
    const code = match[1];
    const total = Number(match[2]);
    const clamped = Math.min(chapterNum, total);
    return `https://ncert.nic.in/textbook.php?${code}=${clamped}-${total}`;
  }
  return primaryEbook.url;
}

function makeSubject({
  classLevel,
  stream = 'General',
  subjectCode,
  subjectName,
  tagline,
  accentColor,
  iconName,
  ncertEbooks,
  referenceBooks,
  youtubeChannels,
  units,
}) {
  const primaryEbook = ncertEbooks?.[0];
  const primaryRef = referenceBooks?.[0];
  let runningChapterNum = 0;

  return {
    classLevel,
    stream,
    subjectCode,
    subjectName,
    tagline,
    accentColor,
    iconName,
    ncertEbooks,
    pyqs: buildTenYearPyqs(classLevel, subjectName),
    samplePapers: buildSamplePapers(classLevel, subjectName),
    referenceBooks,
    youtubeChannels,
    units: units.map((u, uIdx) => ({
      unitId: `${subjectCode}-u${uIdx + 1}`,
      unitNumber: uIdx + 1,
      unitTitle: u.unitTitle,
      weightageMarks: u.weightageMarks,
      chapters: u.chapters.map((c, cIdx) => {
        runningChapterNum += 1;
        const chNum = runningChapterNum;
        const chapterId = `${subjectCode}-u${uIdx + 1}-c${cIdx + 1}`;
        const chapterEbookUrl = buildChapterEbookUrl(primaryEbook, chNum);
        const refBookTitle = primaryRef?.title || `NCERT Exemplar Class ${classLevel} ${subjectName}`;
        const refBookUrl = primaryRef?.url || 'https://ncert.nic.in/exemplar-problems.php';

        return {
          chapterId,
          chapterNumber: cIdx + 1,
          chapterTitle: c.chapterTitle,
          ncertHint: c.ncertHint || `NCERT Class ${classLevel} ${subjectName} Ch. ${chNum}`,
          ebookTitle: `${primaryEbook?.title || 'NCERT Textbook'} — Ch. ${chNum}`,
          ebookUrl: chapterEbookUrl,
          refBookTitle,
          refBookUrl,
          playlistTitle: `${c.chapterTitle} — Complete Chapter Playlist`,
          playlistUrl: ytPlaylistUrl(classLevel, subjectName, c.chapterTitle),
          subtopics: c.subtopics.map((st, sIdx) => ({
            subtopicId: `${chapterId}-s${sIdx + 1}-${slug(st).slice(0, 18)}`,
            title: st,
            videoTitle: `${st} (${c.chapterTitle})`,
            videoUrl: ytVideoUrl(classLevel, subjectName, c.chapterTitle, st),
            ebookRef: `NCERT Ch. ${chNum}.${sIdx + 1}`,
            ebookUrl: chapterEbookUrl,
            refBookLabel: primaryRef ? `${primaryRef.category}: ${primaryRef.title}` : 'NCERT Exemplar',
            refBookUrl,
            estimatedMinutes: 25 + (sIdx % 3) * 10,
          })),
        };
      }),
    })),
  };
}

export const CURRICULUM_DATA = [
  // ==================== CLASS 9 ====================
  makeSubject({
    classLevel: '9',
    subjectCode: 'c9-math',
    subjectName: 'Mathematics',
    tagline: 'Number Systems, Algebra, Geometry, Mensuration & Statistics',
    accentColor: '#6366f1',
    iconName: 'Calculator',
    ncertEbooks: [
      {
        title: 'NCERT Class 9 Mathematics Textbook (English)',
        bookCode: 'iemh1',
        url: 'https://ncert.nic.in/textbook.php?iemh1=0-12',
        description: 'Official free NCERT Class 9 Maths PDF textbook with all 12 chapters.',
      },
      {
        title: 'NCERT Class 9 Ganit Textbook (Hindi)',
        bookCode: 'ihmh1',
        url: 'https://ncert.nic.in/textbook.php?ihmh1=0-12',
        description: 'Official NCERT Hindi medium Class 9 Mathematics eBook.',
      },
    ],
    referenceBooks: [
      {
        title: 'Arihant All in One Mathematics Class 9',
        author: 'Arihant Experts',
        category: 'All-in-One',
        description: 'Chapterwise NCERT theory, solved examples, and CBSE pattern practice tests.',
        url: 'https://www.google.com/search?q=Arihant+All+in+One+Class+9+Mathematics',
      },
      {
        title: 'Mathematics for Class 9 by R.D. Sharma',
        author: 'R.D. Sharma',
        category: 'Reference Book',
        description: 'Comprehensive graded exercises for strong conceptual and Olympiad foundation.',
        url: 'https://www.google.com/search?q=RD+Sharma+Class+9+Mathematics',
      },
      {
        title: 'NCERT Exemplar Class 9 Maths',
        author: 'NCERT',
        category: 'Exemplar',
        description: 'Official HOTS and application problems curated by NCERT.',
        url: 'https://ncert.nic.in/exemplar-problems.php',
      },
    ],
    youtubeChannels: [
      { name: 'Physics Wallah Foundation', url: 'https://www.youtube.com/@PhysicsWallahFoundation', specialty: 'Detailed NCERT + Board Foundation' },
      { name: 'Dear Sir', url: 'https://www.youtube.com/@DearSir', specialty: 'Fast tricks & clear Class 9/10 Maths' },
      { name: 'Magnet Brains', url: 'https://www.youtube.com/@MagnetBrainsEducation', specialty: 'Full NCERT Exercise-by-Exercise Solutions' },
    ],
    units: [
      {
        unitTitle: 'Number Systems & Algebra',
        weightageMarks: 30,
        chapters: [
          {
            chapterTitle: 'Number Systems',
            subtopics: ['Irrational Numbers', 'Real Numbers and Decimal Expansions', 'Operations on Real Numbers', 'Laws of Exponents for Real Numbers'],
          },
          {
            chapterTitle: 'Polynomials',
            subtopics: ['Polynomials in One Variable', 'Zeroes of a Polynomial', 'Factorisation of Polynomials', 'Algebraic Identities'],
          },
          {
            chapterTitle: 'Linear Equations in Two Variables',
            subtopics: ['Standard Form ax + by + c = 0', 'Solutions of a Linear Equation', 'Graphing Linear Equations'],
          },
        ],
      },
      {
        unitTitle: 'Coordinate Geometry & Geometry',
        weightageMarks: 31,
        chapters: [
          {
            chapterTitle: 'Coordinate Geometry',
            subtopics: ['Cartesian Plane & Quadrants', 'Plotting Points in the Plane'],
          },
          {
            chapterTitle: 'Lines and Angles',
            subtopics: ['Pairs of Angles', 'Parallel Lines and a Transversal', 'Angle Sum Property'],
          },
          {
            chapterTitle: 'Triangles',
            subtopics: ['Congruence Rules (SAS, ASA, SSS, RHS)', 'Properties of Isosceles Triangles', 'Inequalities in a Triangle'],
          },
          {
            chapterTitle: 'Circles',
            subtopics: ['Angle Subtended by a Chord', 'Perpendicular from Centre to a Chord', 'Cyclic Quadrilaterals'],
          },
        ],
      },
      {
        unitTitle: 'Mensuration & Statistics',
        weightageMarks: 19,
        chapters: [
          {
            chapterTitle: "Heron's Formula",
            subtopics: ['Area of a Triangle by Heron Formula', 'Applications to Quadrilaterals'],
          },
          {
            chapterTitle: 'Surface Areas and Volumes',
            subtopics: ['Right Circular Cone', 'Sphere and Hemisphere'],
          },
          {
            chapterTitle: 'Statistics',
            subtopics: ['Bar Graphs', 'Histograms and Frequency Polygons'],
          },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '9',
    subjectCode: 'c9-sci',
    subjectName: 'Science',
    tagline: 'Matter, Motion, Force, Gravitation, Cells & Tissues',
    accentColor: '#10b981',
    iconName: 'FlaskConical',
    ncertEbooks: [
      {
        title: 'NCERT Class 9 Science Textbook',
        bookCode: 'iesc1',
        url: 'https://ncert.nic.in/textbook.php?iesc1=0-12',
        description: 'Official NCERT Class 9 Science PDF textbook covering Physics, Chemistry & Biology.',
      },
    ],
    referenceBooks: [
      {
        title: 'Arihant All in One Science Class 9',
        author: 'Arihant Experts',
        category: 'All-in-One',
        description: 'Complete NCERT summaries, in-text solutions, and sample papers.',
        url: 'https://www.google.com/search?q=Arihant+All+in+One+Science+Class+9',
      },
      {
        title: 'Lakhmir Singh & Manjit Kaur Science Class 9',
        author: 'Lakhmir Singh',
        category: 'Reference Book',
        description: 'Crystal clear Physics, Chemistry, and Biology explanations with HOTS.',
        url: 'https://www.google.com/search?q=Lakhmir+Singh+Science+Class+9',
      },
    ],
    youtubeChannels: [
      { name: 'Physics Wallah Foundation', url: 'https://www.youtube.com/@PhysicsWallahFoundation', specialty: 'Conceptual Physics & Chemistry' },
      { name: 'Vedantu 9 & 10', url: 'https://www.youtube.com/@Vedantu9_10', specialty: 'Visual Science & NCERT Line-by-Line' },
      { name: 'Magnet Brains', url: 'https://www.youtube.com/@MagnetBrainsEducation', specialty: 'Complete Chapter Lectures' },
    ],
    units: [
      {
        unitTitle: 'Matter — Its Nature and Behaviour',
        weightageMarks: 25,
        chapters: [
          {
            chapterTitle: 'Matter in Our Surroundings',
            subtopics: ['Physical Nature of Matter', 'States of Matter & Change of State', 'Evaporation & Cooling'],
          },
          {
            chapterTitle: 'Is Matter Around Us Pure?',
            subtopics: ['Mixtures and Solutions', 'Suspensions and Colloids', 'Physical and Chemical Changes'],
          },
          {
            chapterTitle: 'Atoms and Molecules',
            subtopics: ['Laws of Chemical Combination', 'Dalton Atomic Theory', 'Mole Concept & Molecular Mass'],
          },
          {
            chapterTitle: 'Structure of the Atom',
            subtopics: ['Thomson & Rutherford Models', 'Bohr Model & Valency', 'Isotopes and Isobars'],
          },
        ],
      },
      {
        unitTitle: 'Organization in the Living World',
        weightageMarks: 22,
        chapters: [
          {
            chapterTitle: 'The Fundamental Unit of Life',
            subtopics: ['Plasma Membrane & Osmosis', 'Cell Organelles (Mitochondria, Plastids, ER)', 'Prokaryotic vs Eukaryotic Cells'],
          },
          {
            chapterTitle: 'Tissues',
            subtopics: ['Plant Tissues (Meristematic & Permanent)', 'Animal Tissues (Epithelial, Connective, Muscular, Nervous)'],
          },
        ],
      },
      {
        unitTitle: 'Motion, Force, Work & Sound',
        weightageMarks: 27,
        chapters: [
          {
            chapterTitle: 'Motion',
            subtopics: ['Distance, Displacement & Velocity', 'Graphical Representation of Motion', 'Equations of Motion'],
          },
          {
            chapterTitle: 'Force and Laws of Motion',
            subtopics: ["Newton's First Law & Inertia", "Newton's Second & Third Laws", 'Conservation of Momentum'],
          },
          {
            chapterTitle: 'Gravitation',
            subtopics: ['Universal Law of Gravitation', 'Free Fall & Acceleration due to Gravity', 'Archimedes Principle & Buoyancy'],
          },
          {
            chapterTitle: 'Work and Energy',
            subtopics: ['Scientific Conception of Work', 'Kinetic & Potential Energy', 'Law of Conservation of Energy & Power'],
          },
          {
            chapterTitle: 'Sound',
            subtopics: ['Propagation of Sound Waves', 'Characteristics of Sound', 'Reflection of Sound & Echo'],
          },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '9',
    subjectCode: 'c9-sst',
    subjectName: 'Social Science',
    tagline: 'India & Contemporary World, Geography, Civics & Economics',
    accentColor: '#f59e0b',
    iconName: 'Globe',
    ncertEbooks: [
      { title: 'History: India and the Contemporary World - I', bookCode: 'iess3', url: 'https://ncert.nic.in/textbook.php?iess3=0-5', description: 'Official NCERT Class 9 History eBook.' },
      { title: 'Geography: Contemporary India - I', bookCode: 'iess1', url: 'https://ncert.nic.in/textbook.php?iess1=0-6', description: 'Official NCERT Class 9 Geography eBook.' },
      { title: 'Political Science: Democratic Politics - I', bookCode: 'iess4', url: 'https://ncert.nic.in/textbook.php?iess4=0-5', description: 'Official NCERT Class 9 Civics eBook.' },
      { title: 'Economics: Class 9 NCERT', bookCode: 'iess2', url: 'https://ncert.nic.in/textbook.php?iess2=0-4', description: 'Official NCERT Class 9 Economics eBook.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Social Science Class 9', author: 'Arihant Experts', category: 'All-in-One', description: 'Mind maps, NCERT Q&A, and map-work practice.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Social+Science+Class+9' },
      { title: 'Oswaal CBSE Question Bank Class 9 SST', author: 'Oswaal Editorial', category: 'Question Bank', description: 'Topic-wise notes and competency-based questions.', url: 'https://www.google.com/search?q=Oswaal+Class+9+Social+Science' },
    ],
    youtubeChannels: [
      { name: 'Sunlike Study', url: 'https://www.youtube.com/@Sunlikestudy', specialty: 'Animated NCERT SST One-Shots' },
      { name: 'Digraj Singh Rajput', url: 'https://www.youtube.com/@DigrajSinghRajput214', specialty: 'Best CBSE SST Storytelling & Notes' },
    ],
    units: [
      {
        unitTitle: 'History — India & Contemporary World I',
        weightageMarks: 20,
        chapters: [
          { chapterTitle: 'The French Revolution', subtopics: ['French Society in Late 18th Century', 'Outbreak of Revolution & Reign of Terror', 'Legacy of French Revolution'] },
          { chapterTitle: 'Socialism in Europe and the Russian Revolution', subtopics: ['Age of Social Change', '1917 October Revolution', 'Stalinism & Collectivisation'] },
          { chapterTitle: 'Nazism and the Rise of Hitler', subtopics: ['Weimar Republic', "Hitler's Rise to Power", 'Nazi Worldview & Youth'] },
        ],
      },
      {
        unitTitle: 'Geography & Democratic Politics',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'India — Size and Location', subtopics: ['Location & Neighbours', 'Standard Meridian of India'] },
          { chapterTitle: 'Physical Features of India', subtopics: ['Himalayan Mountains & Northern Plains', 'Peninsular Plateau & Coastal Plains'] },
          { chapterTitle: 'Constitutional Design & Electoral Politics', subtopics: ['Making of the Indian Constitution', 'Why Elections & System of Elections in India'] },
        ],
      },
      {
        unitTitle: 'Economics',
        weightageMarks: 20,
        chapters: [
          { chapterTitle: 'People as Resource', subtopics: ['Human Capital Formation', 'Quality of Population & Unemployment'] },
          { chapterTitle: 'Poverty as a Challenge', subtopics: ['Poverty Line & Estimates', 'Anti-Poverty Measures'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '9',
    subjectCode: 'c9-eng',
    subjectName: 'English',
    tagline: 'Beehive, Moments, Reading Comprehension & Grammar',
    accentColor: '#ec4899',
    iconName: 'BookOpen',
    ncertEbooks: [
      { title: 'NCERT Class 9 Beehive', bookCode: 'iebe1', url: 'https://ncert.nic.in/textbook.php?iebe1=0-9', description: 'Main NCERT prose and poetry textbook.' },
      { title: 'NCERT Class 9 Moments', bookCode: 'iemo1', url: 'https://ncert.nic.in/textbook.php?iemo1=0-9', description: 'Supplementary reader textbook.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One English Language & Literature Class 9', author: 'Arihant Experts', category: 'All-in-One', description: 'Grammar rules, writing formats, and extract-based MCQs.', url: 'https://www.google.com/search?q=Arihant+All+in+One+English+Class+9' },
    ],
    youtubeChannels: [
      { name: 'English Baba', url: 'https://www.youtube.com/@EnglishBaba', specialty: 'Line-by-line Beehive & Moments' },
      { name: 'Dear Sir', url: 'https://www.youtube.com/@DearSir', specialty: 'Tenses, Modals & Writing Skills' },
    ],
    units: [
      {
        unitTitle: 'Literature — Beehive & Moments',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'The Fun They Had & The Road Not Taken', subtopics: ['Prose Summary & Themes', 'Poetic Devices in The Road Not Taken'] },
          { chapterTitle: 'The Sound of Music & Wind', subtopics: ['Evelyn Glennie & Bismillah Khan', 'Symbolism in Poem Wind'] },
          { chapterTitle: 'The Lost Child & Adventures of Toto', subtopics: ['Character Sketch & Moral Themes', 'Extract-Based Practice Questions'] },
        ],
      },
      {
        unitTitle: 'Grammar & Creative Writing',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Integrated Grammar', subtopics: ['Tenses & Subject-Verb Concord', 'Modals, Determiners & Reported Speech'] },
          { chapterTitle: 'Writing Skills', subtopics: ['Descriptive Paragraph Writing', 'Diary Entry & Short Story Writing'] },
        ],
      },
    ],
  }),

  // ==================== CLASS 10 ====================
  makeSubject({
    classLevel: '10',
    subjectCode: 'c10-math',
    subjectName: 'Mathematics',
    tagline: 'Board Exam Core: Algebra, Trigonometry, Geometry & Probability',
    accentColor: '#6366f1',
    iconName: 'Calculator',
    ncertEbooks: [
      { title: 'NCERT Class 10 Mathematics Textbook (English)', bookCode: 'jemh1', url: 'https://ncert.nic.in/textbook.php?jemh1=0-14', description: 'Official NCERT Class 10 Maths textbook (all 14 chapters).' },
      { title: 'NCERT Class 10 Ganit (Hindi)', bookCode: 'jhmh1', url: 'https://ncert.nic.in/textbook.php?jhmh1=0-14', description: 'Official NCERT Hindi medium Maths eBook.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Mathematics Class 10', author: 'Arihant Experts', category: 'All-in-One', description: 'Top board exam all-in-one with case-study & assertion-reason questions.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Mathematics+Class+10' },
      { title: 'Mathematics for Class 10 by R.D. Sharma', author: 'R.D. Sharma', category: 'Reference Book', description: 'Detailed board + standard maths preparation with solved examples.', url: 'https://www.google.com/search?q=RD+Sharma+Class+10+Mathematics' },
      { title: 'NCERT Exemplar Class 10 Mathematics', author: 'NCERT', category: 'Exemplar', description: 'Must-do NCERT Exemplar problems for scoring 95+ in CBSE Boards.', url: 'https://ncert.nic.in/exemplar-problems.php' },
    ],
    youtubeChannels: [
      { name: 'Ritwik Sir / PW Foundation', url: 'https://www.youtube.com/@PhysicsWallahFoundation', specialty: 'Complete Board Sprint & NCERT Solutions' },
      { name: 'Shobhit Nirwan', url: 'https://www.youtube.com/@ShobhitNirwan', specialty: '10th Strategy, PYQs & Formula Sheets' },
      { name: 'Dear Sir', url: 'https://www.youtube.com/@DearSir', specialty: 'Trigonometry & Quadratic Shortcuts' },
    ],
    units: [
      {
        unitTitle: 'Number Systems & Algebra',
        weightageMarks: 26,
        chapters: [
          { chapterTitle: 'Real Numbers', subtopics: ['Fundamental Theorem of Arithmetic', 'HCF and LCM Applications', 'Proof of Irrationality (√2, √3, √5)'] },
          { chapterTitle: 'Polynomials', subtopics: ['Geometrical Meaning of Zeroes', 'Relationship Between Zeroes and Coefficients'] },
          { chapterTitle: 'Pair of Linear Equations in Two Variables', subtopics: ['Graphical Method & Consistency', 'Substitution Method', 'Elimination Method'] },
          { chapterTitle: 'Quadratic Equations', subtopics: ['Factorisation Method', 'Quadratic Formula & Discriminant', 'Nature of Roots'] },
          { chapterTitle: 'Arithmetic Progressions', subtopics: ['nth Term of an AP', 'Sum of First n Terms of an AP', 'Word Problems on AP'] },
        ],
      },
      {
        unitTitle: 'Geometry & Trigonometry',
        weightageMarks: 27,
        chapters: [
          { chapterTitle: 'Triangles', subtopics: ['Basic Proportionality Theorem (Thales)', 'Criteria for Similarity (AAA, SAS, SSS)'] },
          { chapterTitle: 'Coordinate Geometry', subtopics: ['Distance Formula', 'Section Formula & Midpoint'] },
          { chapterTitle: 'Introduction to Trigonometry', subtopics: ['Trigonometric Ratios', 'Trigonometric Ratios of Standard Angles', 'Trigonometric Identities'] },
          { chapterTitle: 'Some Applications of Trigonometry', subtopics: ['Angle of Elevation & Depression', 'Heights and Distances Board Problems'] },
          { chapterTitle: 'Circles', subtopics: ['Tangent to a Circle Theorem 10.1', 'Number of Tangents from External Point (Theorem 10.2)'] },
        ],
      },
      {
        unitTitle: 'Mensuration, Statistics & Probability',
        weightageMarks: 27,
        chapters: [
          { chapterTitle: 'Areas Related to Circles', subtopics: ['Area of Sector and Segment', 'Combinations of Plane Figures'] },
          { chapterTitle: 'Surface Areas and Volumes', subtopics: ['Surface Area of Combination of Solids', 'Volume of Combination of Solids'] },
          { chapterTitle: 'Statistics', subtopics: ['Mean of Grouped Data', 'Mode of Grouped Data', 'Median of Grouped Data'] },
          { chapterTitle: 'Probability', subtopics: ['Classical Definition of Probability', 'Cards, Dice & Coin Board Questions'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '10',
    subjectCode: 'c10-sci',
    subjectName: 'Science',
    tagline: 'Chemical Reactions, Life Processes, Electricity & Light',
    accentColor: '#10b981',
    iconName: 'FlaskConical',
    ncertEbooks: [
      { title: 'NCERT Class 10 Science Textbook', bookCode: 'jesc1', url: 'https://ncert.nic.in/textbook.php?jesc1=0-13', description: 'Official NCERT Class 10 Science PDF (all 13 chapters).' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Science Class 10', author: 'Arihant Experts', category: 'All-in-One', description: 'NCERT Activities, Case-Based Questions & Sample Papers.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Science+Class+10' },
      { title: 'Lakhmir Singh Science Class 10 (Phy, Chem, Bio)', author: 'Lakhmir Singh & Manjit Kaur', category: 'Reference Book', description: 'Deep conceptual clarity with CBSE board PYQs.', url: 'https://www.google.com/search?q=Lakhmir+Singh+Class+10+Science' },
      { title: 'NCERT Exemplar Science Class 10', author: 'NCERT', category: 'Exemplar', description: 'Essential conceptual MCQs & assertion-reason problems.', url: 'https://ncert.nic.in/exemplar-problems.php' },
    ],
    youtubeChannels: [
      { name: 'Prashant Kirad (Exphub 9th & 10th)', url: 'https://www.youtube.com/@Exphub9th10th', specialty: 'NCERT Line-by-Line & Activities' },
      { name: 'Physics Wallah Foundation', url: 'https://www.youtube.com/@PhysicsWallahFoundation', specialty: 'Electricity, Light & Carbon Compounds' },
    ],
    units: [
      {
        unitTitle: 'Chemical Substances — Nature & Behaviour',
        weightageMarks: 25,
        chapters: [
          { chapterTitle: 'Chemical Reactions and Equations', subtopics: ['Balancing Chemical Equations', 'Types of Chemical Reactions', 'Corrosion and Rancidity'] },
          { chapterTitle: 'Acids, Bases and Salts', subtopics: ['Indicators & pH Scale', 'Important Salts (Baking Soda, Washing Soda, POP)'] },
          { chapterTitle: 'Metals and Non-metals', subtopics: ['Reactivity Series & Ionic Bonding', 'Extraction of Metals & Refining'] },
          { chapterTitle: 'Carbon and its Compounds', subtopics: ['Covalent Bonding & Versatility of Carbon', 'Homologous Series & IUPAC Naming', 'Ethanol, Ethanoic Acid & Soaps'] },
        ],
      },
      {
        unitTitle: 'World of Living',
        weightageMarks: 25,
        chapters: [
          { chapterTitle: 'Life Processes', subtopics: ['Nutrition (Autotrophic & Human)', 'Respiration (Aerobic & Anaerobic)', 'Transportation in Humans & Plants', 'Excretion & Nephron'] },
          { chapterTitle: 'Control and Coordination', subtopics: ['Human Brain & Reflex Arc', 'Plant Hormones & Tropisms', 'Endocrine Glands'] },
          { chapterTitle: 'How do Organisms Reproduce?', subtopics: ['Asexual Reproduction Modes', 'Sexual Reproduction in Flowering Plants', 'Human Reproductive System'] },
          { chapterTitle: 'Heredity', subtopics: ['Mendel Monohybrid & Dihybrid Cross', 'Sex Determination in Humans'] },
        ],
      },
      {
        unitTitle: 'Natural Phenomena & Effects of Current',
        weightageMarks: 30,
        chapters: [
          { chapterTitle: 'Light — Reflection and Refraction', subtopics: ['Spherical Mirrors & Ray Diagrams', 'Mirror Formula & Magnification', 'Refraction, Lenses & Power of Lens'] },
          { chapterTitle: 'The Human Eye and the Colourful World', subtopics: ['Defects of Vision & Correction', 'Refraction through Prism & Dispersion', 'Atmospheric Refraction & Scattering'] },
          { chapterTitle: 'Electricity', subtopics: ["Ohm's Law & Resistance Factors", 'Series & Parallel Resistors', 'Heating Effect & Electric Power'] },
          { chapterTitle: 'Magnetic Effects of Electric Current', subtopics: ['Magnetic Field Lines & Right-Hand Thumb Rule', "Fleming's Left-Hand Rule", 'Domestic Electric Circuits'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '10',
    subjectCode: 'c10-sst',
    subjectName: 'Social Science',
    tagline: 'Nationalism, Resources, Federalism & Indian Economy',
    accentColor: '#f59e0b',
    iconName: 'Globe',
    ncertEbooks: [
      { title: 'History: India & Contemporary World - II', bookCode: 'jess3', url: 'https://ncert.nic.in/textbook.php?jess3=0-5', description: 'Official NCERT Class 10 History eBook.' },
      { title: 'Geography: Contemporary India - II', bookCode: 'jess1', url: 'https://ncert.nic.in/textbook.php?jess1=0-7', description: 'Official NCERT Class 10 Geography eBook.' },
      { title: 'Civics: Democratic Politics - II', bookCode: 'jess4', url: 'https://ncert.nic.in/textbook.php?jess4=0-5', description: 'Official NCERT Class 10 Civics eBook.' },
      { title: 'Economics: Understanding Economic Development', bookCode: 'jess2', url: 'https://ncert.nic.in/textbook.php?jess2=0-5', description: 'Official NCERT Class 10 Economics eBook.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Social Science Class 10', author: 'Arihant Experts', category: 'All-in-One', description: 'Board map work, timelines, and 3/5-mark structured answers.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Social+Science+Class+10' },
      { title: 'Educart / Oswaal Class 10 SST Sample Papers', author: 'Educart / Oswaal', category: 'Sample Papers', description: 'Latest CBSE competency pattern solved papers.', url: 'https://www.google.com/search?q=Educart+Class+10+Social+Science' },
    ],
    youtubeChannels: [
      { name: 'Digraj Singh Rajput', url: 'https://www.youtube.com/@DigrajSinghRajput214', specialty: 'Complete Class 10 SST Board Mastery' },
      { name: 'Sunlike Study', url: 'https://www.youtube.com/@Sunlikestudy', specialty: 'Fast Animated Revision' },
    ],
    units: [
      {
        unitTitle: 'India and the Contemporary World II (History)',
        weightageMarks: 20,
        chapters: [
          { chapterTitle: 'The Rise of Nationalism in Europe', subtopics: ['French Revolution & Idea of Nation', 'Unification of Germany and Italy', 'Visualising the Nation & Balkans'] },
          { chapterTitle: 'Nationalism in India', subtopics: ['Non-Cooperation Movement', 'Civil Disobedience & Salt March', 'Sense of Collective Belonging'] },
          { chapterTitle: 'Print Culture and the Modern World', subtopics: ['Gutenberg & Print Revolution', 'Print Culture & India'] },
        ],
      },
      {
        unitTitle: 'Contemporary India II (Geography)',
        weightageMarks: 20,
        chapters: [
          { chapterTitle: 'Resources and Development', subtopics: ['Classification of Resources', 'Soil Types in India & Conservation'] },
          { chapterTitle: 'Agriculture', subtopics: ['Cropping Seasons (Rabi, Kharif, Zaid)', 'Major Crops & Institutional Reforms'] },
          { chapterTitle: 'Manufacturing Industries', subtopics: ['Agro & Mineral Based Industries', 'Industrial Pollution & Control'] },
        ],
      },
      {
        unitTitle: 'Democratic Politics II & Economics',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Power-sharing & Federalism', subtopics: ['Belgium & Sri Lanka Case Studies', 'Centre-State Relations & Decentralisation'] },
          { chapterTitle: 'Political Parties & Outcomes of Democracy', subtopics: ['National & State Parties', 'Accountability & Economic Outcomes'] },
          { chapterTitle: 'Sectors of the Indian Economy & Money and Credit', subtopics: ['Primary, Secondary & Tertiary Sectors', 'Formal vs Informal Credit & SHGs'] },
          { chapterTitle: 'Globalisation and the Indian Economy', subtopics: ['MNCs & Production Across Countries', 'Factors Enabling Globalisation'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '10',
    subjectCode: 'c10-eng',
    subjectName: 'English',
    tagline: 'First Flight, Footprints Without Feet, Grammar & Letters',
    accentColor: '#ec4899',
    iconName: 'BookOpen',
    ncertEbooks: [
      { title: 'NCERT Class 10 First Flight', bookCode: 'jeff1', url: 'https://ncert.nic.in/textbook.php?jeff1=0-9', description: 'Official NCERT Class 10 English Main Textbook.' },
      { title: 'NCERT Class 10 Footprints Without Feet', bookCode: 'jefp1', url: 'https://ncert.nic.in/textbook.php?jefp1=0-9', description: 'Official NCERT Supplementary Reader.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One English Class 10', author: 'Arihant Experts', category: 'All-in-One', description: 'Analytical paragraphs, formal letters, and literature extracts.', url: 'https://www.google.com/search?q=Arihant+All+in+One+English+Class+10' },
    ],
    youtubeChannels: [
      { name: 'English Baba', url: 'https://www.youtube.com/@EnglishBaba', specialty: 'First Flight & Footprints Summaries' },
      { name: 'Dear Sir', url: 'https://www.youtube.com/@DearSir', specialty: 'Board Letter Formats & Grammar' },
    ],
    units: [
      {
        unitTitle: 'First Flight & Footprints Without Feet',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'A Letter to God & Nelson Mandela', subtopics: ['Lencho Character & Irony', "Nelson Mandela's Struggle & Freedom"] },
          { chapterTitle: 'From the Diary of Anne Frank & Madam Rides the Bus', subtopics: ['Anne Frank Themes', "Valli's Bus Journey Analysis"] },
          { chapterTitle: 'A Triumph of Surgery & The Thief Story', subtopics: ['Mrs Pumphrey & Tricki', 'Hari Singh Transformation'] },
        ],
      },
      {
        unitTitle: 'Reading, Writing & Grammar',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Formal Letters & Analytical Paragraphs', subtopics: ['Letter to Editor / Order / Complaint', 'Data Interpretation Analytical Paragraph'] },
          { chapterTitle: 'Board Grammar Practice', subtopics: ['Editing & Gap Filling', 'Reported Speech Transformation'] },
        ],
      },
    ],
  }),

  // ==================== CLASS 11 ====================
  makeSubject({
    classLevel: '11',
    stream: 'Science (PCM)',
    subjectCode: 'c11-phy',
    subjectName: 'Physics',
    tagline: 'Kinematics, Laws of Motion, Rotational Mechanics, Thermodynamics & Waves',
    accentColor: '#3b82f6',
    iconName: 'Atom',
    ncertEbooks: [
      { title: 'NCERT Class 11 Physics Part I', bookCode: 'keph1', url: 'https://ncert.nic.in/textbook.php?keph1=0-7', description: 'Mechanics, Gravitation & Properties of Matter.' },
      { title: 'NCERT Class 11 Physics Part II', bookCode: 'keph2', url: 'https://ncert.nic.in/textbook.php?keph2=0-7', description: 'Thermodynamics, Kinetic Theory, Oscillations & Waves.' },
    ],
    referenceBooks: [
      { title: 'Concepts of Physics Vol. 1 by H.C. Verma', author: 'H.C. Verma', category: 'Reference Book', description: 'Gold standard for conceptual physics and JEE/NEET foundation.', url: 'https://www.google.com/search?q=HC+Verma+Concepts+of+Physics+Vol+1' },
      { title: 'S.L. Arora New Simplified Physics Class 11', author: 'S.L. Arora', category: 'All-in-One', description: 'Comprehensive derivations, numericals, and school exam bank.', url: 'https://www.google.com/search?q=SL+Arora+Class+11+Physics' },
    ],
    youtubeChannels: [
      { name: 'Physics Wallah - Alakh Pandey', url: 'https://www.youtube.com/@PhysicsWallah', specialty: 'Detailed Class 11 Derivations & JEE/NEET' },
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'School + NCERT Focused One-Shots' },
    ],
    units: [
      {
        unitTitle: 'Units, Motion & Laws of Motion',
        weightageMarks: 23,
        chapters: [
          { chapterTitle: 'Units and Measurements', subtopics: ['SI Units & Significant Figures', 'Dimensional Analysis & Applications'] },
          { chapterTitle: 'Motion in a Straight Line', subtopics: ['Instantaneous Velocity & Acceleration', 'Kinematic Equations & Calculus Method', 'Relative Velocity'] },
          { chapterTitle: 'Motion in a Plane', subtopics: ['Vector Addition & Resolution', 'Projectile Motion', 'Uniform Circular Motion'] },
          { chapterTitle: 'Laws of Motion', subtopics: ["Newton's Laws & Impulse", 'Friction & Banking of Roads'] },
        ],
      },
      {
        unitTitle: 'Work, Energy, Rotational Motion & Gravitation',
        weightageMarks: 25,
        chapters: [
          { chapterTitle: 'Work, Energy and Power', subtopics: ['Work-Energy Theorem', 'Conservative Forces & Collisions'] },
          { chapterTitle: 'System of Particles and Rotational Motion', subtopics: ['Centre of Mass & Torque', 'Angular Momentum Conservation', 'Moment of Inertia & Rolling'] },
          { chapterTitle: 'Gravitation', subtopics: ["Kepler's Laws", 'Variation of g & Escape Velocity', 'Orbital Velocity of Satellites'] },
        ],
      },
      {
        unitTitle: 'Bulk Matter, Thermodynamics & Waves',
        weightageMarks: 22,
        chapters: [
          { chapterTitle: 'Thermodynamics', subtopics: ['First Law & Thermodynamic Processes', 'Second Law & Carnot Engine'] },
          { chapterTitle: 'Oscillations & Waves', subtopics: ['Simple Harmonic Motion (SHM)', 'Progressive Waves & Beats', 'Standing Waves in Strings & Pipes'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Science (PCM)',
    subjectCode: 'c11-chem',
    subjectName: 'Chemistry',
    tagline: 'Mole Concept, Atomic Structure, Bonding, Equilibrium & GOC',
    accentColor: '#10b981',
    iconName: 'FlaskConical',
    ncertEbooks: [
      { title: 'NCERT Class 11 Chemistry Part I', bookCode: 'kech1', url: 'https://ncert.nic.in/textbook.php?kech1=0-6', description: 'Physical & Inorganic Chemistry chapters.' },
      { title: 'NCERT Class 11 Chemistry Part II', bookCode: 'kech2', url: 'https://ncert.nic.in/textbook.php?kech2=0-3', description: 'Redox, Organic Chemistry & Hydrocarbons.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Chemistry Class 11', author: 'Arihant Experts', category: 'All-in-One', description: 'Complete NCERT exercises & exam questions.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Chemistry+Class+11' },
      { title: 'Pradeep New Course Chemistry Class 11', author: 'S.C. Kheterpal', category: 'Reference Book', description: 'Detailed Physical & Organic mechanisms.', url: 'https://www.google.com/search?q=Pradeep+Chemistry+Class+11' },
    ],
    youtubeChannels: [
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'Class 11 Chemistry NCERT Line-by-Line' },
      { name: 'Pankaj Sir Chemistry', url: 'https://www.youtube.com/@PankajSirChemistry', specialty: 'GOC & Hydrocarbons Tricks' },
    ],
    units: [
      {
        unitTitle: 'Basic Concepts, Atomic Structure & Bonding',
        weightageMarks: 28,
        chapters: [
          { chapterTitle: 'Some Basic Concepts of Chemistry', subtopics: ['Mole Concept & Molarity/Molality', 'Stoichiometry & Limiting Reagent'] },
          { chapterTitle: 'Structure of Atom', subtopics: ['Bohr Model & Dual Nature', 'Quantum Numbers & Electronic Configuration'] },
          { chapterTitle: 'Chemical Bonding and Molecular Structure', subtopics: ['VSEPR Theory & Hybridisation', 'Molecular Orbital Theory (MOT)'] },
        ],
      },
      {
        unitTitle: 'Thermodynamics, Equilibrium & Redox',
        weightageMarks: 22,
        chapters: [
          { chapterTitle: 'Chemical Thermodynamics', subtopics: ['Enthalpy, Hess Law & Entropy', 'Gibbs Free Energy & Spontaneity'] },
          { chapterTitle: 'Equilibrium', subtopics: ['Kp, Kc & Le Chatelier Principle', 'Ionic Equilibrium, pH & Buffer Solutions'] },
        ],
      },
      {
        unitTitle: 'Organic Chemistry & Hydrocarbons',
        weightageMarks: 20,
        chapters: [
          { chapterTitle: 'Organic Chemistry — Some Basic Principles', subtopics: ['IUPAC Nomenclature & Isomerism', 'Inductive, Resonance & Hyperconjugation Effects'] },
          { chapterTitle: 'Hydrocarbons', subtopics: ['Alkanes, Alkenes & Alkynes Reactions', 'Aromatic Hydrocarbons & Benzene'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Science (PCM)',
    subjectCode: 'c11-math',
    subjectName: 'Mathematics',
    tagline: 'Sets, Trigonometry, Complex Numbers, Conic Sections & Limits',
    accentColor: '#6366f1',
    iconName: 'Calculator',
    ncertEbooks: [
      { title: 'NCERT Class 11 Mathematics Textbook', bookCode: 'kemh1', url: 'https://ncert.nic.in/textbook.php?kemh1=0-14', description: 'Official NCERT Class 11 Maths eBook.' },
    ],
    referenceBooks: [
      { title: 'R.D. Sharma Class 11 Mathematics', author: 'R.D. Sharma', category: 'Reference Book', description: 'Extensive exercises for Class 11 & JEE foundation.', url: 'https://www.google.com/search?q=RD+Sharma+Class+11+Mathematics' },
      { title: 'NCERT Exemplar Class 11 Maths', author: 'NCERT', category: 'Exemplar', description: 'Challenging conceptual problems.', url: 'https://ncert.nic.in/exemplar-problems.php' },
    ],
    youtubeChannels: [
      { name: 'Nexa Classes', url: 'https://www.youtube.com/@NexaClasses', specialty: 'Question-by-Question NCERT Class 11 Maths' },
      { name: 'PW Jee / NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'Trigonometry & Calculus Basics' },
    ],
    units: [
      {
        unitTitle: 'Sets, Functions & Trigonometry',
        weightageMarks: 23,
        chapters: [
          { chapterTitle: 'Sets & Relations and Functions', subtopics: ['Venn Diagrams & Set Operations', 'Domain, Range & Standard Functions'] },
          { chapterTitle: 'Trigonometric Functions', subtopics: ['Radian Measure', 'Trigonometric Identities & Sum-Product Formulas'] },
        ],
      },
      {
        unitTitle: 'Algebra & Coordinate Geometry',
        weightageMarks: 35,
        chapters: [
          { chapterTitle: 'Complex Numbers & Permutations and Combinations', subtopics: ['Argand Plane & Modulus', 'nPr, nCr & Fundamental Counting Principle'] },
          { chapterTitle: 'Binomial Theorem & Sequences and Series', subtopics: ['Binomial Expansion', 'Geometric Progression (GP) & AM-GM'] },
          { chapterTitle: 'Straight Lines & Conic Sections', subtopics: ['Slope & Forms of Line', 'Circle, Parabola, Ellipse & Hyperbola'] },
        ],
      },
      {
        unitTitle: 'Calculus, Statistics & Probability',
        weightageMarks: 22,
        chapters: [
          { chapterTitle: 'Limits and Derivatives', subtopics: ['Standard Limits', 'First Principle & Quotient/Product Rule'] },
          { chapterTitle: 'Statistics & Probability', subtopics: ['Mean Deviation, Variance & SD', 'Axiomatic Probability'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Science (PCB)',
    subjectCode: 'c11-bio',
    subjectName: 'Biology',
    tagline: 'Diversity of Living World, Cell Biology, Plant & Human Physiology',
    accentColor: '#22c55e',
    iconName: 'Dna',
    ncertEbooks: [
      { title: 'NCERT Class 11 Biology Textbook', bookCode: 'kebo1', url: 'https://ncert.nic.in/textbook.php?kebo1=0-19', description: 'Essential NCERT Biology text for Boards & NEET.' },
    ],
    referenceBooks: [
      { title: 'MTG NCERT at your Fingertips Biology Class 11', author: 'MTG Editorial', category: 'Question Bank', description: 'Line-by-line NCERT MCQs for Class 11 & NEET.', url: 'https://www.google.com/search?q=MTG+NCERT+at+your+fingertips+Biology+11' },
      { title: 'Arihant All in One Biology Class 11', author: 'Arihant Experts', category: 'All-in-One', description: 'NCERT diagrams, flowcharts & subjective bank.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Biology+Class+11' },
    ],
    youtubeChannels: [
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'NCERT Biology Line-by-Line' },
      { name: 'Seep Pahuja Biology', url: 'https://www.youtube.com/@SeepPahuja', specialty: 'Human Physiology & Plant Physiology' },
    ],
    units: [
      {
        unitTitle: 'Diversity & Structural Organisation',
        weightageMarks: 25,
        chapters: [
          { chapterTitle: 'Biological Classification & Plant/Animal Kingdom', subtopics: ['Five Kingdom Classification', 'Algae, Bryophytes, Pteridophytes, Gymnosperms', 'Phyla of Animal Kingdom'] },
          { chapterTitle: 'Morphology & Anatomy of Flowering Plants', subtopics: ['Root, Stem, Leaf & Floral Families', 'Monocot vs Dicot Anatomy'] },
        ],
      },
      {
        unitTitle: 'Cell Structure, Biomolecules & Physiology',
        weightageMarks: 45,
        chapters: [
          { chapterTitle: 'Cell: The Unit of Life & Cell Cycle', subtopics: ['Eukaryotic Organelles', 'Mitosis and Meiosis'] },
          { chapterTitle: 'Biomolecules', subtopics: ['Proteins, Carbohydrates, Lipids & Enzymes'] },
          { chapterTitle: 'Photosynthesis & Respiration in Plants', subtopics: ['Light Reaction, Calvin Cycle & C4 Pathway', 'Glycolysis, Krebs Cycle & ETS'] },
          { chapterTitle: 'Human Physiology (Breathing, Circulation, Neural)', subtopics: ['Mechanism of Breathing', 'Cardiac Cycle & ECG', 'Nerve Impulse Conduction'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Commerce',
    subjectCode: 'c11-acc',
    subjectName: 'Accountancy',
    tagline: 'Journal, Ledger, Trial Balance, BRS, Depreciation & Financial Statements',
    accentColor: '#f59e0b',
    iconName: 'Receipt',
    ncertEbooks: [
      { title: 'NCERT Financial Accounting - I (Class 11)', bookCode: 'keac1', url: 'https://ncert.nic.in/textbook.php?keac1=0-8', description: 'Official NCERT Accountancy Part 1.' },
      { title: 'NCERT Financial Accounting - II (Class 11)', bookCode: 'keac2', url: 'https://ncert.nic.in/textbook.php?keac2=0-2', description: 'Official NCERT Accountancy Part 2.' },
    ],
    referenceBooks: [
      { title: 'T.S. Grewal Double Entry Book Keeping Class 11', author: 'T.S. Grewal', category: 'Reference Book', description: 'Most trusted CBSE Accountancy practice book.', url: 'https://www.google.com/search?q=TS+Grewal+Class+11+Accountancy' },
    ],
    youtubeChannels: [
      { name: 'Rajat Arora', url: 'https://www.youtube.com/@RajatArora', specialty: 'Class 11 & 12 Accounts Made Easy' },
      { name: 'Sunil Panda - The Educator', url: 'https://www.youtube.com/@SunilPanda', specialty: 'Concepts + Practical Sums' },
    ],
    units: [
      {
        unitTitle: 'Theoretical Framework & Recording Transactions',
        weightageMarks: 44,
        chapters: [
          { chapterTitle: 'Introduction to Accounting & Accounting Principles', subtopics: ['GAAP & Accounting Concepts', 'Accounting Equation'] },
          { chapterTitle: 'Recording of Transactions (Journal & Ledger)', subtopics: ['Golden Rules & Journal Entries', 'Cash Book & Subsidiary Books'] },
          { chapterTitle: 'Bank Reconciliation Statement & Trial Balance', subtopics: ['BRS Causes of Difference', 'Trial Balance & Rectification of Errors'] },
        ],
      },
      {
        unitTitle: 'Depreciation & Financial Statements',
        weightageMarks: 36,
        chapters: [
          { chapterTitle: 'Depreciation, Provisions and Reserves', subtopics: ['SLM & WDV Methods', 'Asset Disposal Account'] },
          { chapterTitle: 'Financial Statements of Sole Proprietorship', subtopics: ['Trading & P&L Account', 'Balance Sheet with Adjustments'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Commerce',
    subjectCode: 'c11-bst',
    subjectName: 'Business Studies & Economics',
    tagline: 'Forms of Business, MSME, Microeconomics & Statistics for Economics',
    accentColor: '#8b5cf6',
    iconName: 'Briefcase',
    ncertEbooks: [
      { title: 'NCERT Business Studies Class 11', bookCode: 'kebs1', url: 'https://ncert.nic.in/textbook.php?kebs1=0-10', description: 'Official NCERT Business Studies.' },
      { title: 'NCERT Statistics for Economics Class 11', bookCode: 'kest1', url: 'https://ncert.nic.in/textbook.php?kest1=0-8', description: 'Official NCERT Class 11 Economics.' },
    ],
    referenceBooks: [
      { title: 'Sandeep Garg Introductory Microeconomics Class 11', author: 'Sandeep Garg', category: 'Reference Book', description: 'Diagrams, numericals & CBSE HOTS.', url: 'https://www.google.com/search?q=Sandeep+Garg+Microeconomics+Class+11' },
      { title: 'Poonam Gandhi Business Studies Class 11', author: 'Poonam Gandhi', category: 'Reference Book', description: 'Case studies & flowcharts.', url: 'https://www.google.com/search?q=Poonam+Gandhi+Business+Studies+Class+11' },
    ],
    youtubeChannels: [
      { name: 'Rajat Arora', url: 'https://www.youtube.com/@RajatArora', specialty: 'BST & Economics One-Shots' },
    ],
    units: [
      {
        unitTitle: 'Foundations of Business',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Forms of Business Organisation', subtopics: ['Sole Proprietorship & Partnership', 'Joint Stock Company & Formation'] },
          { chapterTitle: 'Sources of Business Finance & Small Business', subtopics: ['Equity vs Debt Finance', 'MSME & Startup India'] },
        ],
      },
      {
        unitTitle: 'Introductory Microeconomics & Statistics',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: "Consumer's Equilibrium & Demand", subtopics: ['Utility Analysis & Indifference Curve', 'Law of Demand & Elasticity'] },
          { chapterTitle: 'Production, Cost & Market Equilibrium', subtopics: ['Law of Variable Proportions', 'Perfect Competition Equilibrium'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '11',
    stream: 'Humanities',
    subjectCode: 'c11-hum',
    subjectName: 'History & Political Science',
    tagline: 'Themes in World History, Indian Constitution & Political Theory',
    accentColor: '#e11d48',
    iconName: 'Landmark',
    ncertEbooks: [
      { title: 'NCERT Themes in World History Class 11', bookCode: 'kehs1', url: 'https://ncert.nic.in/textbook.php?kehs1=0-7', description: 'Official NCERT Class 11 World History.' },
      { title: 'NCERT Indian Constitution at Work', bookCode: 'keps2', url: 'https://ncert.nic.in/textbook.php?keps2=0-10', description: 'Official NCERT Class 11 Political Science.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One History & Pol Science Class 11', author: 'Arihant Experts', category: 'All-in-One', description: 'Source-based questions & timelines.', url: 'https://www.google.com/search?q=Arihant+All+in+One+History+Class+11' },
    ],
    youtubeChannels: [
      { name: 'Twin Bros / Humanities', url: 'https://www.youtube.com/@TheTwinBros', specialty: 'NCERT Humanities Line-by-Line' },
    ],
    units: [
      {
        unitTitle: 'Themes in World History',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Writing and City Life (Mesopotamia)', subtopics: ['Urbanism & Trade', 'Development of Cuneiform Writing'] },
          { chapterTitle: 'An Empire Across Three Continents', subtopics: ['Roman Empire Administration', 'Slavery & Late Antiquity'] },
          { chapterTitle: 'The Three Orders & Changing Cultural Traditions', subtopics: ['Feudalism in Europe', 'Renaissance & Humanism'] },
        ],
      },
      {
        unitTitle: 'Indian Constitution at Work',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Rights in the Indian Constitution', subtopics: ['Fundamental Rights (Articles 14-32)', 'Directive Principles of State Policy'] },
          { chapterTitle: 'Executive, Legislature & Judiciary', subtopics: ['Parliamentary System', 'Independence of Judiciary & Judicial Review'] },
        ],
      },
    ],
  }),

  // ==================== CLASS 12 ====================
  makeSubject({
    classLevel: '12',
    stream: 'Science (PCM)',
    subjectCode: 'c12-phy',
    subjectName: 'Physics',
    tagline: 'Electrostatics, Current, Magnetism, EMI, Optics & Modern Physics',
    accentColor: '#3b82f6',
    iconName: 'Atom',
    ncertEbooks: [
      { title: 'NCERT Class 12 Physics Part I', bookCode: 'leph1', url: 'https://ncert.nic.in/textbook.php?leph1=0-8', description: 'Electrostatics, Current Electricity, Magnetism & EM Waves.' },
      { title: 'NCERT Class 12 Physics Part II', bookCode: 'leph2', url: 'https://ncert.nic.in/textbook.php?leph2=0-6', description: 'Ray & Wave Optics, Dual Nature, Atoms, Nuclei & Semiconductors.' },
    ],
    referenceBooks: [
      { title: 'S.L. Arora New Simplified Physics Class 12', author: 'S.L. Arora', category: 'Reference Book', description: 'All CBSE board derivations, conceptual Q&A and numericals.', url: 'https://www.google.com/search?q=SL+Arora+Class+12+Physics' },
      { title: 'Arihant All in One Physics Class 12', author: 'Arihant Experts', category: 'All-in-One', description: 'Chapterwise CBSE PYQs + Competency Case Studies.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Physics+Class+12' },
      { title: 'Concepts of Physics Vol. 2 by H.C. Verma', author: 'H.C. Verma', category: 'Reference Book', description: 'Deep conceptual clarity for Boards + JEE/NEET.', url: 'https://www.google.com/search?q=HC+Verma+Vol+2' },
    ],
    youtubeChannels: [
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'Vijeta / Board One-Shots & Derivations' },
      { name: 'Abhishek Sahu', url: 'https://www.youtube.com/@AbhishekSahuSir', specialty: 'Fast Class 12 Physics Board Revision' },
      { name: 'Arvind Academy', url: 'https://www.youtube.com/@ArvindAcademy', specialty: 'Detailed NCERT Class 12 Physics' },
    ],
    units: [
      {
        unitTitle: 'Electrostatics & Current Electricity',
        weightageMarks: 16,
        chapters: [
          { chapterTitle: 'Electric Charges and Fields', subtopics: ["Coulomb's Law & Electric Field", 'Electric Dipole & Torque', "Gauss's Law & Applications"] },
          { chapterTitle: 'Electrostatic Potential and Capacitance', subtopics: ['Electric Potential & Equipotential Surfaces', 'Parallel Plate Capacitor & Dielectrics'] },
          { chapterTitle: 'Current Electricity', subtopics: ['Drift Velocity & Ohm Law', "Kirchhoff's Laws & Wheatstone Bridge"] },
        ],
      },
      {
        unitTitle: 'Magnetism, EMI & Alternating Current',
        weightageMarks: 17,
        chapters: [
          { chapterTitle: 'Moving Charges and Magnetism', subtopics: ['Biot-Savart Law & Ampere Circuital Law', 'Force on Moving Charge & Moving Coil Galvanometer'] },
          { chapterTitle: 'Electromagnetic Induction', subtopics: ["Faraday's Laws & Lenz's Law", 'Self & Mutual Inductance'] },
          { chapterTitle: 'Alternating Current', subtopics: ['LCR Series Circuit & Resonance', 'Transformer & Power in AC'] },
        ],
      },
      {
        unitTitle: 'Optics & Modern Physics',
        weightageMarks: 37,
        chapters: [
          { chapterTitle: 'Ray Optics and Optical Instruments', subtopics: ['Total Internal Reflection & Lens Maker Formula', 'Prism, Microscope & Telescope'] },
          { chapterTitle: 'Wave Optics', subtopics: ["Huygens' Principle", "Young's Double Slit Experiment & Diffraction"] },
          { chapterTitle: 'Dual Nature, Atoms & Nuclei', subtopics: ["Einstein's Photoelectric Equation", 'Bohr Model of Hydrogen Atom', 'Binding Energy & Nuclear Reactions'] },
          { chapterTitle: 'Semiconductor Electronics', subtopics: ['p-n Junction Diode & Rectifiers', 'Intrinsic & Extrinsic Semiconductors'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Science (PCM)',
    subjectCode: 'c12-chem',
    subjectName: 'Chemistry',
    tagline: 'Solutions, Electrochemistry, Kinetics, d/f-Block & Organic Name Reactions',
    accentColor: '#10b981',
    iconName: 'FlaskConical',
    ncertEbooks: [
      { title: 'NCERT Class 12 Chemistry Part I', bookCode: 'lech1', url: 'https://ncert.nic.in/textbook.php?lech1=0-5', description: 'Physical & Inorganic Chemistry.' },
      { title: 'NCERT Class 12 Chemistry Part II', bookCode: 'lech2', url: 'https://ncert.nic.in/textbook.php?lech2=0-5', description: 'Organic Chemistry & Biomolecules.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Chemistry Class 12', author: 'Arihant Experts', category: 'All-in-One', description: 'Name reactions, conversions & NCERT Intext/Back Solutions.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Chemistry+Class+12' },
      { title: 'Oswaal 10 Years Solved Papers Chemistry 12', author: 'Oswaal Editorial', category: 'PYQ Book', description: 'Board marking scheme answers.', url: 'https://www.google.com/search?q=Oswaal+Class+12+Chemistry+PYQ' },
    ],
    youtubeChannels: [
      { name: 'Bharat Panchal - Chemistry Guruji', url: 'https://www.youtube.com/@BharatPanchalChemistry', specialty: 'Class 12 Organic Name Reactions & Board One-Shots' },
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'Complete Board Chemistry' },
    ],
    units: [
      {
        unitTitle: 'Physical Chemistry (Solutions, Electrochemistry, Kinetics)',
        weightageMarks: 23,
        chapters: [
          { chapterTitle: 'Solutions', subtopics: ["Raoult's Law & Ideal/Non-Ideal Solutions", 'Colligative Properties & Van’t Hoff Factor'] },
          { chapterTitle: 'Electrochemistry', subtopics: ['Nernst Equation & Cell EMF', 'Conductance, Kohlrausch Law & Batteries'] },
          { chapterTitle: 'Chemical Kinetics', subtopics: ['Order & Molecularity', 'Integrated Rate Equations (Zero & First Order)', 'Arrhenius Equation'] },
        ],
      },
      {
        unitTitle: 'Inorganic Chemistry (d/f-Block & Coordination)',
        weightageMarks: 14,
        chapters: [
          { chapterTitle: 'The d- and f-Block Elements', subtopics: ['Properties of Transition Metals', 'KMnO4, K2Cr2O7 & Lanthanoid Contraction'] },
          { chapterTitle: 'Coordination Compounds', subtopics: ['IUPAC Naming & Isomerism', 'VBT & Crystal Field Theory (CFT)'] },
        ],
      },
      {
        unitTitle: 'Organic Chemistry & Biomolecules',
        weightageMarks: 33,
        chapters: [
          { chapterTitle: 'Haloalkanes and Haloarenes', subtopics: ['SN1 & SN2 Mechanisms', 'Stereochemistry & Optical Activity'] },
          { chapterTitle: 'Alcohols, Phenols and Ethers', subtopics: ['Preparation & Dehydration', 'Acidity of Phenols & Williamson Synthesis'] },
          { chapterTitle: 'Aldehydes, Ketones and Carboxylic Acids', subtopics: ['Nucleophilic Addition', 'Aldol & Cannizzaro Reactions', 'Acidity of Carboxylic Acids'] },
          { chapterTitle: 'Amines & Biomolecules', subtopics: ['Basicity & Diazonium Salts', 'Carbohydrates, Proteins & Nucleic Acids'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Science (PCM)',
    subjectCode: 'c12-math',
    subjectName: 'Mathematics',
    tagline: 'Matrices, Calculus (Differentiation & Integration), Vectors & LPP',
    accentColor: '#6366f1',
    iconName: 'Calculator',
    ncertEbooks: [
      { title: 'NCERT Class 12 Mathematics Part I', bookCode: 'lemh1', url: 'https://ncert.nic.in/textbook.php?lemh1=0-6', description: 'Relations, Matrices, Determinants, Continuity & AOD.' },
      { title: 'NCERT Class 12 Mathematics Part II', bookCode: 'lemh2', url: 'https://ncert.nic.in/textbook.php?lemh2=0-7', description: 'Integrals, Differential Equations, Vectors, 3D & Probability.' },
    ],
    referenceBooks: [
      { title: 'R.D. Sharma Class 12 Mathematics (Vol 1 & 2)', author: 'R.D. Sharma', category: 'Reference Book', description: 'Complete board & competitive level practice.', url: 'https://www.google.com/search?q=RD+Sharma+Class+12+Mathematics' },
      { title: 'NCERT Exemplar Class 12 Mathematics', author: 'NCERT', category: 'Exemplar', description: 'High-yield CBSE board HOTS questions.', url: 'https://ncert.nic.in/exemplar-problems.php' },
    ],
    youtubeChannels: [
      { name: 'CBSE Class Videos (Rohit Solanki)', url: 'https://www.youtube.com/@CBSEClassVideos', specialty: 'Complete NCERT Class 12 Maths Solutions' },
      { name: 'Neha Agrawal Mathematically Inclined', url: 'https://www.youtube.com/@NehaAgrawalMathematicallyInclined', specialty: 'Board PYQs & Case Study Sprints' },
    ],
    units: [
      {
        unitTitle: 'Relations, Functions & Algebra',
        weightageMarks: 18,
        chapters: [
          { chapterTitle: 'Relations and Functions & Inverse Trig', subtopics: ['Equivalence Relations & Bijective Functions', 'Principal Value Branch & Properties'] },
          { chapterTitle: 'Matrices & Determinants', subtopics: ['Matrix Operations & Symmetric/Skew-Symmetric', 'Adjoint, Inverse & Solving Linear Systems'] },
        ],
      },
      {
        unitTitle: 'Calculus (35 Marks Board Core)',
        weightageMarks: 35,
        chapters: [
          { chapterTitle: 'Continuity and Differentiability', subtopics: ['Continuity & Chain Rule', 'Logarithmic & Parametric Differentiation'] },
          { chapterTitle: 'Application of Derivatives', subtopics: ['Increasing/Decreasing Functions', 'Maxima and Minima Word Problems'] },
          { chapterTitle: 'Integrals & Application of Integrals', subtopics: ['Integration by Substitution, Partial Fractions & Parts', 'Definite Integrals Properties & Area Under Curves'] },
          { chapterTitle: 'Differential Equations', subtopics: ['Variable Separable & Homogeneous DE', 'Linear Differential Equations'] },
        ],
      },
      {
        unitTitle: 'Vectors, 3D Geometry, LPP & Probability',
        weightageMarks: 27,
        chapters: [
          { chapterTitle: 'Vectors & 3D Geometry', subtopics: ['Dot & Cross Product', 'Equation of Line & Shortest Distance Between Skew Lines'] },
          { chapterTitle: 'Linear Programming & Probability', subtopics: ['Graphical Method of LPP', 'Conditional Probability & Bayes Theorem'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Science (PCB)',
    subjectCode: 'c12-bio',
    subjectName: 'Biology',
    tagline: 'Reproduction, Genetics, Biotechnology & Ecology',
    accentColor: '#22c55e',
    iconName: 'Dna',
    ncertEbooks: [
      { title: 'NCERT Class 12 Biology Textbook', bookCode: 'lebo1', url: 'https://ncert.nic.in/textbook.php?lebo1=0-13', description: 'Bible for CBSE Class 12 Boards & NEET.' },
    ],
    referenceBooks: [
      { title: 'MTG NCERT at your Fingertips Biology 12', author: 'MTG Editorial', category: 'Question Bank', description: 'Line-by-line NCERT mastery.', url: 'https://www.google.com/search?q=MTG+NCERT+Biology+Class+12' },
      { title: 'Arihant All in One Biology Class 12', author: 'Arihant Experts', category: 'All-in-One', description: 'Board case studies & diagram questions.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Biology+Class+12' },
    ],
    youtubeChannels: [
      { name: 'NCERT Wallah', url: 'https://www.youtube.com/@NCERTWallahPW', specialty: 'Genetics & Biotech One-Shots' },
      { name: 'Garima Goel Biology', url: 'https://www.youtube.com/@GarimaGoelBiology', specialty: 'NCERT Highlights & PYQs' },
    ],
    units: [
      {
        unitTitle: 'Reproduction & Genetics',
        weightageMarks: 36,
        chapters: [
          { chapterTitle: 'Sexual Reproduction in Flowering Plants', subtopics: ['Microsporogenesis & Megasporogenesis', 'Pollination & Double Fertilisation'] },
          { chapterTitle: 'Human Reproduction & Reproductive Health', subtopics: ['Gametogenesis & Menstrual Cycle', 'ART & Contraception'] },
          { chapterTitle: 'Principles of Inheritance & Molecular Basis', subtopics: ['Mendelian Disorders & Linkage', 'DNA Replication, Transcription & Lac Operon'] },
        ],
      },
      {
        unitTitle: 'Biotechnology & Ecology',
        weightageMarks: 34,
        chapters: [
          { chapterTitle: 'Biotechnology: Principles and Applications', subtopics: ['Restriction Enzymes & PCR', 'Recombinant DNA & Bt Cotton / Insulin'] },
          { chapterTitle: 'Organisms, Ecosystems & Biodiversity', subtopics: ['Population Interactions', 'Ecological Pyramids & Energy Flow', 'Biodiversity Conservation'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Commerce',
    subjectCode: 'c12-acc',
    subjectName: 'Accountancy',
    tagline: 'Partnership Accounts, Company Shares, Debentures & Cash Flow Statement',
    accentColor: '#f59e0b',
    iconName: 'Receipt',
    ncertEbooks: [
      { title: 'NCERT Accounting for Partnership Firms (Part I)', bookCode: 'leac1', url: 'https://ncert.nic.in/textbook.php?leac1=0-4', description: 'Official NCERT Class 12 Accountancy Part 1.' },
      { title: 'NCERT Company Accounts & Analysis (Part II)', bookCode: 'leac2', url: 'https://ncert.nic.in/textbook.php?leac2=0-6', description: 'Official NCERT Class 12 Accountancy Part 2.' },
    ],
    referenceBooks: [
      { title: 'T.S. Grewal Accountancy Class 12 (Vol 1, 2, 3)', author: 'T.S. Grewal', category: 'Reference Book', description: 'Essential CBSE Board Accountancy text.', url: 'https://www.google.com/search?q=TS+Grewal+Class+12+Accountancy' },
    ],
    youtubeChannels: [
      { name: 'Sunil Panda - The Educator', url: 'https://www.youtube.com/@SunilPanda', specialty: 'Class 12 Partnership & Cash Flow Mastery' },
      { name: 'Rajat Arora', url: 'https://www.youtube.com/@RajatArora', specialty: 'Board Exam Full Revision' },
    ],
    units: [
      {
        unitTitle: 'Accounting for Partnership Firms',
        weightageMarks: 36,
        chapters: [
          { chapterTitle: 'Fundamentals & Goodwill', subtopics: ['P&L Appropriation Account', 'Methods of Valuation of Goodwill'] },
          { chapterTitle: 'Admission, Retirement & Dissolution', subtopics: ['Sacrificing Ratio & Revaluation A/c', 'Realisation Account on Dissolution'] },
        ],
      },
      {
        unitTitle: 'Company Accounts & Financial Statement Analysis',
        weightageMarks: 44,
        chapters: [
          { chapterTitle: 'Issue of Shares & Debentures', subtopics: ['Pro-rata Allotment & Forfeiture', 'Collateral Security & Redemption'] },
          { chapterTitle: 'Accounting Ratios & Cash Flow Statement', subtopics: ['Liquidity, Solvency & Profitability Ratios', 'Operating, Investing & Financing Cash Flows'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Commerce',
    subjectCode: 'c12-eco',
    subjectName: 'Economics & Business Studies',
    tagline: 'Macroeconomics, Indian Economic Development & Management Principles',
    accentColor: '#8b5cf6',
    iconName: 'Briefcase',
    ncertEbooks: [
      { title: 'NCERT Introductory Macroeconomics Class 12', bookCode: 'leec1', url: 'https://ncert.nic.in/textbook.php?leec1=0-6', description: 'National Income, Money, Banking, BoP.' },
      { title: 'NCERT Indian Economic Development Class 12', bookCode: 'keec1', url: 'https://ncert.nic.in/textbook.php?keec1=0-8', description: 'Indian Economy 1947 to Present.' },
      { title: 'NCERT Business Studies Part 1 & 2', bookCode: 'lebs1', url: 'https://ncert.nic.in/textbook.php?lebs1=0-8', description: 'Principles of Management & Marketing.' },
    ],
    referenceBooks: [
      { title: 'Sandeep Garg Macroeconomics Class 12', author: 'Sandeep Garg', category: 'Reference Book', description: 'National income numericals & AD-AS curves.', url: 'https://www.google.com/search?q=Sandeep+Garg+Macroeconomics+Class+12' },
    ],
    youtubeChannels: [
      { name: 'Rajat Arora', url: 'https://www.youtube.com/@RajatArora', specialty: 'Macroeconomics & BST Board Prep' },
      { name: 'Sunil Panda', url: 'https://www.youtube.com/@SunilPanda', specialty: 'Case Studies & PYQ Series' },
    ],
    units: [
      {
        unitTitle: 'Introductory Macroeconomics',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'National Income and Related Aggregates', subtopics: ['Circular Flow of Income', 'Value Added, Income & Expenditure Methods'] },
          { chapterTitle: 'Money, Banking & Government Budget', subtopics: ['Credit Creation & RBI Tools', 'Fiscal Deficit & Budget Components'] },
          { chapterTitle: 'Determination of Income & Balance of Payments', subtopics: ['AD-AS & Investment Multiplier', 'Foreign Exchange Rate & BoP'] },
        ],
      },
      {
        unitTitle: 'Business Management & Marketing',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Principles of Management (Fayol & Taylor)', subtopics: ['14 Principles of Fayol', 'Scientific Management'] },
          { chapterTitle: 'Planning, Organising, Directing & Financial Management', subtopics: ['Capital Structure & Working Capital', 'Marketing Mix (4Ps) & Consumer Protection'] },
        ],
      },
    ],
  }),

  makeSubject({
    classLevel: '12',
    stream: 'Humanities',
    subjectCode: 'c12-hum',
    subjectName: 'History & Political Science',
    tagline: 'Themes in Indian History, Contemporary World Politics & Indian Politics',
    accentColor: '#e11d48',
    iconName: 'Landmark',
    ncertEbooks: [
      { title: 'NCERT Themes in Indian History Part I, II & III', bookCode: 'lehs1', url: 'https://ncert.nic.in/textbook.php?lehs1=0-4', description: 'Harappa, Bhakti-Sufi & National Movement.' },
      { title: 'NCERT Contemporary World Politics Class 12', bookCode: 'leps1', url: 'https://ncert.nic.in/textbook.php?leps1=0-7', description: 'End of Bipolarity, International Organisations & Security.' },
    ],
    referenceBooks: [
      { title: 'Arihant All in One Political Science & History Class 12', author: 'Arihant Experts', category: 'All-in-One', description: 'Cartoon-based, map-based & passage questions.', url: 'https://www.google.com/search?q=Arihant+All+in+One+Political+Science+Class+12' },
    ],
    youtubeChannels: [
      { name: 'The Twin Bros', url: 'https://www.youtube.com/@TheTwinBros', specialty: 'Class 12 Humanities CUET + Boards' },
      { name: 'Simran Sahni', url: 'https://www.youtube.com/@SimranSahni', specialty: 'Class 12 Pol Science & History' },
    ],
    units: [
      {
        unitTitle: 'Themes in Indian History',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'Bricks, Beads and Bones (Harappan Civilisation)', subtopics: ['Urban Planning of Mohenjodaro', 'Craft, Trade & Script'] },
          { chapterTitle: 'Bhakti-Sufi Traditions & Vijayanagara', subtopics: ['Alvars, Nayanars, Kabir & Guru Nanak', 'Hampi Architecture'] },
          { chapterTitle: 'Mahatma Gandhi and the Nationalist Movement', subtopics: ['Dandi March & Quit India', 'Framing of the Constitution'] },
        ],
      },
      {
        unitTitle: 'Contemporary World & Indian Politics',
        weightageMarks: 40,
        chapters: [
          { chapterTitle: 'The End of Bipolarity & Alternative Centres of Power', subtopics: ['Soviet Disintegration', 'EU, ASEAN & Rise of China'] },
          { chapterTitle: 'Challenges of Nation-Building & Era of One-Party Dominance', subtopics: ['Integration of Princely States', 'Emergency & Coalition Politics'] },
        ],
      },
    ],
  }),
];
