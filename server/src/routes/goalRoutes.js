import express from 'express';
import { StudyGoal } from '../models/StudyGoal.js';
import { requireAuth } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const goals = await StudyGoal.find({ userId: req.user._id }).sort({ isCompleted: 1, dueDate: 1 }).lean();

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayReminders = goals.filter(
      (g) => !g.isCompleted && (g.remindOnVisit || new Date(g.dueDate) <= endOfToday || g.type === 'daily')
    );

    res.json({ goals, todayReminders });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      title,
      description = '',
      type = 'weekly',
      classLevel,
      subjectName = 'All Subjects',
      targetMinutes = 60,
      dueDate,
      remindOnVisit = true,
    } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({ error: 'Goal title and due date are required.' });
    }

    const goal = await StudyGoal.create({
      userId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      type,
      classLevel: classLevel || req.user.classLevel,
      subjectName,
      targetMinutes: Number(targetMinutes) || 60,
      dueDate: new Date(dueDate),
      remindOnVisit: Boolean(remindOnVisit),
    });

    res.status(201).json({ goal });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const goal = await StudyGoal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ error: 'Goal not found.' });

    const { title, description, isCompleted, completedMinutes, targetMinutes, remindOnVisit } = req.body;
    if (title !== undefined) goal.title = title.trim();
    if (description !== undefined) goal.description = description.trim();
    if (targetMinutes !== undefined) goal.targetMinutes = Math.max(5, Number(targetMinutes));
    if (completedMinutes !== undefined) {
      goal.completedMinutes = Math.max(0, Number(completedMinutes));
      if (goal.completedMinutes >= goal.targetMinutes) goal.isCompleted = true;
    }
    if (isCompleted !== undefined) goal.isCompleted = Boolean(isCompleted);
    if (remindOnVisit !== undefined) goal.remindOnVisit = Boolean(remindOnVisit);

    await goal.save();
    res.json({ goal });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const deleted = await StudyGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Goal not found.' });
    res.json({ deleted: true });
  } catch (err) {
    sendRouteError(res, err);
  }
});

export default router;
