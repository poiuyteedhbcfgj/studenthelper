import express from 'express';
import { SubjectCurriculum } from '../models/SubjectCurriculum.js';
import { StudentProgress } from '../models/StudentProgress.js';
import { StudySession } from '../models/StudySession.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { requireAuth } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

const toDayKey = (date) => date.toISOString().slice(0, 10);

router.get('/', requireAuth, async (req, res) => {
  try {
    const classLevel = req.query.classLevel || req.user.classLevel || '10';
    const stream = req.query.stream || (['11', '12'].includes(classLevel) ? req.user.stream : 'General');

    const subjectQuery = { classLevel };
    if (['11', '12'].includes(classLevel) && stream && stream !== 'All') {
      if (stream === 'Science (PCB)') {
        subjectQuery.$or = [
          { stream: 'Science (PCB)' },
          { stream: 'Science (PCM)', subjectName: { $in: ['Physics', 'Chemistry'] } },
        ];
      } else {
        subjectQuery.stream = stream;
      }
    }

    const [subjects, progressDocs, sessions, goals] = await Promise.all([
      SubjectCurriculum.find(subjectQuery).lean(),
      StudentProgress.find({ userId: req.user._id, classLevel }).lean(),
      StudySession.find({ userId: req.user._id }).sort({ completedAt: -1 }).lean(),
      StudyGoal.find({ userId: req.user._id }).sort({ dueDate: 1 }).lean(),
    ]);

    const progressMap = new Map();
    for (const p of progressDocs) {
      progressMap.set(`${p.subjectCode}::${p.subtopicId}`, p.status);
    }

    // 1. Unit-wise and Subject-wise Syllabus Breakdown
    let totalSubtopics = 0;
    let completedSubtopics = 0;
    let inProgressSubtopics = 0;

    const subjectBreakdown = subjects.map((subj) => {
      let sTotal = 0;
      let sComp = 0;
      let sProg = 0;

      const units = subj.units.map((u) => {
        let uTotal = 0;
        let uComp = 0;
        let uProg = 0;

        for (const ch of u.chapters) {
          for (const st of ch.subtopics) {
            const stStatus = progressMap.get(`${subj.subjectCode}::${st.subtopicId}`) || 'not_started';
            uTotal += 1;
            sTotal += 1;
            totalSubtopics += 1;
            if (stStatus === 'completed') {
              uComp += 1;
              sComp += 1;
              completedSubtopics += 1;
            } else if (stStatus === 'in_progress') {
              uProg += 1;
              sProg += 1;
              inProgressSubtopics += 1;
            }
          }
        }

        const percent = uTotal ? Math.round((uComp / uTotal) * 100) : 0;
        const unitStatus =
          uTotal > 0 && uComp === uTotal
            ? 'Completed'
            : uComp > 0 || uProg > 0
            ? 'Under Completion'
            : 'Not Started';

        return {
          unitId: u.unitId,
          unitTitle: u.unitTitle,
          weightageMarks: u.weightageMarks,
          total: uTotal,
          completed: uComp,
          inProgress: uProg,
          notStarted: Math.max(0, uTotal - uComp - uProg),
          percent,
          unitStatus,
        };
      });

      return {
        subjectCode: subj.subjectCode,
        subjectName: subj.subjectName,
        accentColor: subj.accentColor,
        total: sTotal,
        completed: sComp,
        inProgress: sProg,
        percent: sTotal ? Math.round((sComp / sTotal) * 100) : 0,
        units,
      };
    });

    // 2. Today's Study Time, Topics Covered Today, and Productivity Score
    const today = toDayKey(new Date());
    const todaySessions = sessions.filter((s) => s.dayKey === today);
    const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

    const todayTopicsBySubject = {};
    for (const s of todaySessions) {
      if (!todayTopicsBySubject[s.subjectName]) {
        todayTopicsBySubject[s.subjectName] = {
          subjectName: s.subjectName,
          minutes: 0,
          topics: new Set(),
          sessionsCount: 0,
        };
      }
      todayTopicsBySubject[s.subjectName].minutes += s.durationMinutes || 0;
      todayTopicsBySubject[s.subjectName].sessionsCount += 1;
      if (s.chapterTitle) todayTopicsBySubject[s.subjectName].topics.add(s.chapterTitle);
      for (const t of s.topicsCovered || []) {
        todayTopicsBySubject[s.subjectName].topics.add(t);
      }
    }

    const todaySubjectsActivity = Object.values(todayTopicsBySubject).map((entry) => ({
      subjectName: entry.subjectName,
      minutes: entry.minutes,
      sessionsCount: entry.sessionsCount,
      topics: Array.from(entry.topics),
    }));

    const todayTopicsCount = todaySubjectsActivity.reduce((acc, item) => acc + item.topics.length, 0);

    // 3. Streak Calculation
    const activeDaySet = new Set(sessions.map((s) => s.dayKey));
    let streakDays = 0;
    for (let i = 0; i < 30; i += 1) {
      const checkDate = new Date(Date.now() - i * 86400000);
      const key = toDayKey(checkDate);
      if (activeDaySet.has(key)) {
        streakDays += 1;
      } else if (i > 0) {
        break;
      }
    }

    // 4. Productivity Score (0-100): combines focus quality + today's goal completion + streak momentum
    const dailyTarget = req.user.dailyTargetMinutes || 120;
    const targetAdherence = Math.min(100, Math.round((todayMinutes / dailyTarget) * 100));
    const avgFocus =
      todaySessions.length > 0
        ? Math.round(todaySessions.reduce((acc, s) => acc + (s.focusScore || 85), 0) / todaySessions.length)
        : sessions.length > 0
        ? Math.round(sessions.slice(0, 5).reduce((acc, s) => acc + (s.focusScore || 85), 0) / Math.min(5, sessions.length))
        : 0;
    const productivityScore =
      todaySessions.length > 0 || sessions.length > 0
        ? Math.min(100, Math.round(avgFocus * 0.5 + targetAdherence * 0.35 + Math.min(15, streakDays * 3)))
        : 0;

    // 5. Weekly Trend (last 7 days)
    const weeklyTrend = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 86400000);
      const key = toDayKey(d);
      const daySessions = sessions.filter((s) => s.dayKey === key);
      const mins = daySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
      const focus = daySessions.length
        ? Math.round(daySessions.reduce((acc, s) => acc + (s.focusScore || 85), 0) / daySessions.length)
        : 0;
      weeklyTrend.push({
        dayKey: key,
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        minutes: mins,
        focusScore: focus,
      });
    }

    // 6. Subject Time Distribution (All logged sessions)
    const subjMinutesMap = {};
    for (const s of sessions) {
      subjMinutesMap[s.subjectName] = (subjMinutesMap[s.subjectName] || 0) + (s.durationMinutes || 0);
    }
    const subjectTimeDistribution = Object.entries(subjMinutesMap).map(([name, minutes]) => ({
      name,
      minutes,
    }));

    // 7. Mock test stats
    const mockSessions = sessions.filter((s) => s.mode === 'mock_test' && s.mockTest);
    const avgMockScore = mockSessions.length
      ? Math.round(
          mockSessions.reduce((acc, s) => acc + (s.mockTest?.scorePercent || 0), 0) / mockSessions.length
        )
      : 0;

    // 8. Reminders for today's visit
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const todayReminders = goals.filter(
      (g) => !g.isCompleted && (g.remindOnVisit || new Date(g.dueDate) <= endOfToday || g.type === 'daily')
    );

    res.json({
      summary: {
        todayMinutes,
        dailyTargetMinutes: dailyTarget,
        targetAdherencePercent: targetAdherence,
        todayTopicsCount,
        overallSyllabusPercent: totalSubtopics ? Math.round((completedSubtopics / totalSubtopics) * 100) : 0,
        completedSubtopics,
        inProgressSubtopics,
        totalSubtopics,
        productivityScore,
        avgFocusScore: avgFocus,
        streakDays,
        mockTestsTaken: mockSessions.length,
        avgMockScore,
      },
      subjectBreakdown,
      todaySubjectsActivity,
      weeklyTrend,
      subjectTimeDistribution,
      recentSessions: sessions.slice(0, 8),
      todayReminders,
    });
  } catch (err) {
    sendRouteError(res, err);
  }
});

export default router;
