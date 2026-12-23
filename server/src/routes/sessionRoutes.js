import express from 'express';
import { StudySession } from '../models/StudySession.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { requireAuth } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

const todayKey = () => new Date().toISOString().slice(0, 10);

router.get('/', requireAuth, async (req, res) => {
  try {
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const sessions = await StudySession.find({ userId: req.user._id })
      .sort({ completedAt: -1 })
      .limit(limit)
      .lean();
    res.json({ sessions });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      classLevel,
      mode = 'focus',
      subjectName,
      chapterTitle = '',
      topicsCovered = [],
      plannedMinutes = 25,
      durationMinutes,
      focusScore = 88,
      mockTest,
      notes = '',
    } = req.body;

    if (!subjectName || !durationMinutes) {
      return res.status(400).json({ error: 'Subject name and durationMinutes are required.' });
    }

    const cleanTopics = Array.isArray(topicsCovered)
      ? topicsCovered.map((t) => String(t).trim()).filter(Boolean)
      : String(topicsCovered || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const session = await StudySession.create({
      userId: req.user._id,
      classLevel: classLevel || req.user.classLevel,
      mode,
      subjectName,
      chapterTitle,
      topicsCovered: cleanTopics,
      plannedMinutes: Number(plannedMinutes) || Number(durationMinutes),
      durationMinutes: Math.max(1, Number(durationMinutes)),
      focusScore: Math.min(100, Math.max(10, Number(focusScore) || 88)),
      mockTest: mode === 'mock_test' ? mockTest : undefined,
      notes,
      dayKey: todayKey(),
      completedAt: new Date(),
    });

    // Auto-credit active goals matching this subject or 'All Subjects'
    const matchingGoals = await StudyGoal.find({
      userId: req.user._id,
      isCompleted: false,
      subjectName: { $in: [subjectName, 'All Subjects'] },
    });

    for (const g of matchingGoals) {
      g.completedMinutes += session.durationMinutes;
      if (g.completedMinutes >= g.targetMinutes) {
        g.isCompleted = true;
      }
      await g.save();
    }

    res.status(201).json({ session });
  } catch (err) {
    sendRouteError(res, err);
  }
});

export default router;
