import bcrypt from 'bcryptjs';
import { SubjectCurriculum } from '../models/SubjectCurriculum.js';
import { CollegeCurriculum } from '../models/CollegeCurriculum.js';
import { User } from '../models/User.js';
import { StudentProgress } from '../models/StudentProgress.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { StudySession } from '../models/StudySession.js';
import { CURRICULUM_DATA } from './ncertCurriculumData.js';
import { COLLEGE_CURRICULUM_DATA, COLLEGE_RESOURCE_LINKS } from './collegeCurriculumData.js';

function formatDayKey(date) {
  return date.toISOString().slice(0, 10);
}

export async function ensureSeedData() {
  const existingCount = await SubjectCurriculum.countDocuments();
  const sampleDoc = existingCount > 0 ? await SubjectCurriculum.findOne().lean() : null;
  const needsEbookUpgrade =
    sampleDoc && !sampleDoc.units?.[0]?.chapters?.[0]?.subtopics?.[0]?.ebookUrl;

  if (existingCount === 0 || needsEbookUpgrade) {
    if (needsEbookUpgrade) {
      await SubjectCurriculum.deleteMany({});
    }
    await SubjectCurriculum.insertMany(CURRICULUM_DATA);
    console.log(`Seeded ${CURRICULUM_DATA.length} NCERT subjects across Classes 9-12.`);
  }

  const collegeCount = await CollegeCurriculum.countDocuments();
  const sampleCollege = collegeCount > 0 ? await CollegeCurriculum.findOne().lean() : null;
  const needsCollegeBookUpgrade =
    sampleCollege &&
    (!sampleCollege.referenceBooks?.[0]?.role || !sampleCollege.openEbooks?.length);

  if (collegeCount === 0 || needsCollegeBookUpgrade) {
    if (needsCollegeBookUpgrade) {
      await CollegeCurriculum.deleteMany({});
    }
    await CollegeCurriculum.insertMany(COLLEGE_CURRICULUM_DATA);
    console.log(`Seeded ${COLLEGE_CURRICULUM_DATA.length} NEP UG courses for University of Jammu & Cluster University of Jammu.`);
  }

  await Promise.all([
    CollegeCurriculum.updateMany(
      { university: 'JU', officialSyllabusUrl: { $ne: COLLEGE_RESOURCE_LINKS.juSyllabus } },
      { $set: { officialSyllabusUrl: COLLEGE_RESOURCE_LINKS.juSyllabus } }
    ),
    CollegeCurriculum.updateMany(
      { university: 'CLUJ', officialSyllabusUrl: { $ne: COLLEGE_RESOURCE_LINKS.clujSyllabus } },
      { $set: { officialSyllabusUrl: COLLEGE_RESOURCE_LINKS.clujSyllabus } }
    ),
    CollegeCurriculum.bulkWrite(
      COLLEGE_CURRICULUM_DATA.map((course) => ({
        updateOne: {
          filter: { university: course.university, courseCode: course.courseCode },
          update: {
            $set: {
              ebookTitle: course.ebookTitle,
              ebookUrl: course.ebookUrl,
              openEbooks: course.openEbooks,
              referenceBooks: course.referenceBooks,
              units: course.units,
            },
          },
        },
      }))
    ),
  ]);

  if (process.env.NODE_ENV === 'production') return;

  // Ensure Demo Student exists for 1-click Demo Mode
  const demoEmail = 'aarav.class10@studenthelper.in';
  let demoUser = await User.findOne({ email: demoEmail });
  if (!demoUser) {
    const passwordHash = await bcrypt.hash('Demo@1234', 10);
    demoUser = await User.create({
      name: 'Aarav Sharma (Demo)',
      email: demoEmail,
      passwordHash,
      classLevel: '10',
      stream: 'General',
      dailyTargetMinutes: 150,
      isDemo: true,
    });

    // Seed some realistic progress for Class 10 Maths & Science
    const class10Subjects = await SubjectCurriculum.find({ classLevel: '10' });
    const progressDocs = [];
    for (const subj of class10Subjects) {
      subj.units.forEach((unit, uIdx) => {
        unit.chapters.forEach((ch, cIdx) => {
          ch.subtopics.forEach((st, sIdx) => {
            let status = 'not_started';
            if (uIdx === 0 && cIdx === 0) status = 'completed';
            else if (uIdx === 0 && cIdx === 1 && sIdx === 0) status = 'completed';
            else if (uIdx === 0 && cIdx === 1 && sIdx > 0) status = 'in_progress';
            if (status !== 'not_started') {
              progressDocs.push({
                userId: demoUser._id,
                classLevel: '10',
                subjectCode: subj.subjectCode,
                unitId: unit.unitId,
                chapterId: ch.chapterId,
                subtopicId: st.subtopicId,
                status,
              });
            }
          });
        });
      });
    }
    if (progressDocs.length > 0) {
      await StudentProgress.insertMany(progressDocs);
    }

    // Seed Daily, Weekly & Monthly Goals with today's reminder
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const nextWeek = new Date(now.getTime() + 5 * 86400000);
    const nextMonth = new Date(now.getTime() + 20 * 86400000);

    await StudyGoal.insertMany([
      {
        userId: demoUser._id,
        title: 'Finish Quadratic Equations Factorisation & 15 PYQs',
        description: 'Complete NCERT Exercise 4.2 + 2023/2024 CBSE questions',
        type: 'daily',
        classLevel: '10',
        subjectName: 'Mathematics',
        targetMinutes: 90,
        completedMinutes: 55,
        dueDate: now,
        remindOnVisit: true,
        isCompleted: false,
      },
      {
        userId: demoUser._id,
        title: 'Revise Light Reflection Ray Diagrams',
        description: 'Draw all 6 concave mirror cases & solve mirror formula sums',
        type: 'daily',
        classLevel: '10',
        subjectName: 'Science',
        targetMinutes: 60,
        completedMinutes: 60,
        dueDate: now,
        remindOnVisit: true,
        isCompleted: true,
      },
      {
        userId: demoUser._id,
        title: 'Complete Unit 1 Algebra & Chemical Reactions',
        description: 'Weekly sprint covering 2 high-weightage NCERT units',
        type: 'weekly',
        classLevel: '10',
        subjectName: 'Mathematics',
        targetMinutes: 420,
        completedMinutes: 245,
        dueDate: nextWeek,
        remindOnVisit: true,
        isCompleted: false,
      },
      {
        userId: demoUser._id,
        title: 'Solve 5 Full-Length CBSE PYQ Sample Papers',
        description: 'Simulate 3-hour board conditions using Testbook-style Mock Timer',
        type: 'monthly',
        classLevel: '10',
        subjectName: 'All Subjects',
        targetMinutes: 900,
        completedMinutes: 360,
        dueDate: nextMonth,
        remindOnVisit: true,
        isCompleted: false,
      },
      {
        userId: demoUser._id,
        title: 'Nationalism in Europe Timeline Revision',
        description: 'Prepare 5-mark board bullet points for 1848 & German Unification',
        type: 'weekly',
        classLevel: '10',
        subjectName: 'Social Science',
        targetMinutes: 120,
        completedMinutes: 45,
        dueDate: tomorrow,
        remindOnVisit: true,
        isCompleted: false,
      },
    ]);

    // Seed Study Sessions over the last 6 days including today
    const sessions = [
      { daysAgo: 0, mode: 'pomodoro', subjectName: 'Mathematics', chapterTitle: 'Quadratic Equations', topicsCovered: ['Factorisation Method', 'Quadratic Formula'], plannedMinutes: 50, durationMinutes: 55, focusScore: 92 },
      { daysAgo: 0, mode: 'focus', subjectName: 'Science', chapterTitle: 'Light — Reflection and Refraction', topicsCovered: ['Spherical Mirrors & Ray Diagrams'], plannedMinutes: 45, durationMinutes: 45, focusScore: 88 },
      { daysAgo: 0, mode: 'mock_test', subjectName: 'Mathematics', chapterTitle: 'Real Numbers & Polynomials Mock', topicsCovered: ['Real Numbers', 'Polynomials'], plannedMinutes: 30, durationMinutes: 28, focusScore: 94, mockTest: { title: 'CBSE Unit 1 Quick Mock', totalQuestions: 10, attempted: 10, correct: 9, markedForReview: 1, scorePercent: 90 } },
      { daysAgo: 1, mode: 'pomodoro', subjectName: 'Science', chapterTitle: 'Chemical Reactions and Equations', topicsCovered: ['Balancing Equations', 'Redox Reactions'], plannedMinutes: 60, durationMinutes: 60, focusScore: 86 },
      { daysAgo: 2, mode: 'focus', subjectName: 'Social Science', chapterTitle: 'Rise of Nationalism in Europe', topicsCovered: ['Unification of Germany & Italy'], plannedMinutes: 50, durationMinutes: 45, focusScore: 80 },
      { daysAgo: 3, mode: 'mock_test', subjectName: 'Science', chapterTitle: 'Life Processes Mock Test', topicsCovered: ['Nutrition', 'Respiration'], plannedMinutes: 40, durationMinutes: 38, focusScore: 91, mockTest: { title: 'Biology Unit 2 Mock', totalQuestions: 10, attempted: 10, correct: 8, markedForReview: 2, scorePercent: 80 } },
      { daysAgo: 4, mode: 'pomodoro', subjectName: 'English', chapterTitle: 'First Flight', topicsCovered: ['A Letter to God'], plannedMinutes: 45, durationMinutes: 40, focusScore: 84 },
      { daysAgo: 5, mode: 'focus', subjectName: 'Mathematics', chapterTitle: 'Real Numbers', topicsCovered: ['Fundamental Theorem of Arithmetic'], plannedMinutes: 60, durationMinutes: 65, focusScore: 95 },
    ];

    await StudySession.insertMany(
      sessions.map((s) => {
        const dt = new Date(now.getTime() - s.daysAgo * 86400000);
        return {
          userId: demoUser._id,
          classLevel: '10',
          mode: s.mode,
          subjectName: s.subjectName,
          chapterTitle: s.chapterTitle,
          topicsCovered: s.topicsCovered,
          plannedMinutes: s.plannedMinutes,
          durationMinutes: s.durationMinutes,
          focusScore: s.focusScore,
          mockTest: s.mockTest || undefined,
          dayKey: formatDayKey(dt),
          completedAt: dt,
        };
      })
    );
    console.log('Seeded Demo Student (aarav.class10@studenthelper.in) with sample analytics & goals.');
  }
}

// Allow standalone CLI execution: `npm run seed`
if (process.argv[1] && process.argv[1].endsWith('seedRunner.js')) {
  import('dotenv/config').then(async () => {
    const { connectDB } = await import('../config/db.js');
    await connectDB();
    await ensureSeedData();
    process.exit(0);
  });
}
