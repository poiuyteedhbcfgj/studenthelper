import express from 'express';
import { CollegeCurriculum } from '../models/CollegeCurriculum.js';
import { StudentProgress } from '../models/StudentProgress.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const university = req.query.university || 'JU';
    const programme = req.query.programme || 'B.Sc.';
    const semester = req.query.semester || 'Sem 1-2';
    const nepCategory = req.query.nepCategory || 'ALL';

    const query = { university, programme, semester };
    if (nepCategory !== 'ALL') {
      query.nepCategory = nepCategory;
    }

    const courses = await CollegeCurriculum.find(query).lean();
    const progressDocs = req.user
      ? await StudentProgress.find({
          userId: req.user._id,
          classLevel: 'UG',
        }).lean()
      : [];

    const progressMap = new Map();
    for (const p of progressDocs) {
      progressMap.set(`${p.subjectCode}::${p.subtopicId}`, p.status);
    }

    const enriched = courses.map((course) => {
      let totalTopics = 0;
      let completedTopics = 0;
      let inProgressTopics = 0;

      const units = course.units.map((unit) => {
        let uTotal = 0;
        let uCompleted = 0;

        const topics = unit.topics.map((t) => {
          const status = progressMap.get(`${course.courseCode}::${t.topicId}`) || 'not_started';
          uTotal += 1;
          totalTopics += 1;
          if (status === 'completed') {
            uCompleted += 1;
            completedTopics += 1;
          } else if (status === 'in_progress') {
            inProgressTopics += 1;
          }
          return { ...t, status };
        });

        return {
          ...unit,
          topics,
          stats: {
            total: uTotal,
            completed: uCompleted,
            percent: uTotal ? Math.round((uCompleted / uTotal) * 100) : 0,
          },
        };
      });

      return {
        ...course,
        units,
        stats: {
          totalTopics,
          completedTopics,
          inProgressTopics,
          percent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
        },
      };
    });

    res.json({ university, programme, semester, courses: enriched });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.post('/progress', requireAuth, async (req, res) => {
  try {
    const { courseCode, unitId, topicId, status } = req.body;
    if (!courseCode || !unitId || !topicId) {
      return res.status(400).json({ error: 'Missing required college progress fields.' });
    }
    if (!['not_started', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const updated = await StudentProgress.findOneAndUpdate(
      {
        userId: req.user._id,
        classLevel: 'UG',
        subjectCode: courseCode,
        subtopicId: topicId,
      },
      {
        $set: {
          unitId,
          chapterId: unitId,
          status,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ progress: updated });
  } catch (err) {
    sendRouteError(res, err);
  }
});

export default router;
