import express from 'express';
import { SubjectCurriculum } from '../models/SubjectCurriculum.js';
import { StudentProgress } from '../models/StudentProgress.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

// Get subjects & syllabus for a class (and stream for 11-12) merged with student's progress
router.get('/', optionalAuth, async (req, res) => {
  try {
    const classLevel = req.query.classLevel || req.user?.classLevel || '10';
    const stream = req.query.stream || (['11', '12'].includes(classLevel) ? req.user?.stream : 'General');

    const query = { classLevel };
    if (['11', '12'].includes(classLevel) && stream && stream !== 'All') {
      // Science (PCB) students also study Physics & Chemistry from Science (PCM)
      if (stream === 'Science (PCB)') {
        query.$or = [
          { stream: 'Science (PCB)' },
          { stream: 'Science (PCM)', subjectName: { $in: ['Physics', 'Chemistry'] } },
        ];
      } else {
        query.stream = stream;
      }
    }

    const subjects = await SubjectCurriculum.find(query).lean();
    const progressDocs = req.user
      ? await StudentProgress.find({
          userId: req.user._id,
          classLevel,
        }).lean()
      : [];

    const progressMap = new Map();
    for (const p of progressDocs) {
      progressMap.set(`${p.subjectCode}::${p.subtopicId}`, p.status);
    }

    const enriched = subjects.map((subj) => {
      let totalSubtopics = 0;
      let completedSubtopics = 0;
      let inProgressSubtopics = 0;

      const units = subj.units.map((unit) => {
        let uTotal = 0;
        let uCompleted = 0;
        let uInProgress = 0;

        const chapters = unit.chapters.map((ch) => {
          let cTotal = 0;
          let cCompleted = 0;
          let cInProgress = 0;

          const subtopics = ch.subtopics.map((st) => {
            const status = progressMap.get(`${subj.subjectCode}::${st.subtopicId}`) || 'not_started';
            uTotal += 1;
            cTotal += 1;
            totalSubtopics += 1;
            if (status === 'completed') {
              uCompleted += 1;
              cCompleted += 1;
              completedSubtopics += 1;
            } else if (status === 'in_progress') {
              uInProgress += 1;
              cInProgress += 1;
              inProgressSubtopics += 1;
            }
            return { ...st, status };
          });

          const chapterPercent = cTotal ? Math.round((cCompleted / cTotal) * 100) : 0;
          return {
            ...ch,
            subtopics,
            stats: {
              total: cTotal,
              completed: cCompleted,
              inProgress: cInProgress,
              percent: chapterPercent,
            },
          };
        });

        const unitPercent = uTotal ? Math.round((uCompleted / uTotal) * 100) : 0;
        let unitStatus = 'Not Started';
        if (uTotal > 0 && uCompleted === uTotal) unitStatus = 'Completed';
        else if (uCompleted > 0 || uInProgress > 0) unitStatus = 'Under Completion';

        return {
          ...unit,
          chapters,
          stats: {
            total: uTotal,
            completed: uCompleted,
            inProgress: uInProgress,
            percent: unitPercent,
            unitStatus,
          },
        };
      });

      const subjectPercent = totalSubtopics ? Math.round((completedSubtopics / totalSubtopics) * 100) : 0;
      return {
        ...subj,
        units,
        stats: {
          totalSubtopics,
          completedSubtopics,
          inProgressSubtopics,
          percent: subjectPercent,
        },
      };
    });

    res.json({ classLevel, stream, subjects: enriched });
  } catch (err) {
    sendRouteError(res, err);
  }
});

// Update subtopic progress status
router.post('/progress', requireAuth, async (req, res) => {
  try {
    const { classLevel, subjectCode, unitId, chapterId, subtopicId, status } = req.body;
    if (!classLevel || !subjectCode || !unitId || !chapterId || !subtopicId) {
      return res.status(400).json({ error: 'Missing required progress identifiers.' });
    }
    if (!['not_started', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const updated = await StudentProgress.findOneAndUpdate(
      {
        userId: req.user._id,
        classLevel,
        subjectCode,
        subtopicId,
      },
      {
        $set: {
          unitId,
          chapterId,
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
