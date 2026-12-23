import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { sendRouteError } from '../utils/routeError.js';

const router = express.Router();

const CLASS_LEVELS = ['9', '10', '11', '12', 'UG'];
const STREAMS = ['General', 'Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'];
const UNIVERSITIES = ['JU', 'CLUJ'];
const PROGRAMMES = ['B.Sc.', 'B.A.', 'B.Com. / BBA', 'B.C.A.'];
const SEMESTERS = ['Sem 1-2', 'Sem 3-4', 'Sem 5-6', 'Sem 7-8'];

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  classLevel: user.classLevel,
  university: user.university,
  programme: user.programme,
  semester: user.semester,
  stream: user.stream,
  dailyTargetMinutes: user.dailyTargetMinutes,
  isDemo: user.isDemo,
});

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      classLevel = '10',
      stream = 'General',
      university = 'JU',
      programme = 'B.Sc.',
      semester = 'Sem 1-2',
      dailyTargetMinutes = 120,
    } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (!CLASS_LEVELS.includes(classLevel)) {
      return res.status(400).json({ error: 'Choose a supported school class or university/college level.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (['11', '12'].includes(classLevel) && !STREAMS.includes(stream)) {
      return res.status(400).json({ error: 'Choose a valid school stream.' });
    }
    if (
      classLevel === 'UG' &&
      (!UNIVERSITIES.includes(university) || !PROGRAMMES.includes(programme) || !SEMESTERS.includes(semester))
    ) {
      return res.status(400).json({ error: 'Choose a valid university, programme, and semester.' });
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const normalizedStream = ['9', '10', 'UG'].includes(classLevel) ? 'General' : stream || 'Science (PCM)';
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      classLevel,
      university,
      programme,
      semester,
      stream: normalizedStream,
      dailyTargetMinutes: Number(dailyTargetMinutes) || 120,
    });
    const token = signToken(user._id);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    user.lastLoginAt = new Date();
    await user.save();
    const token = signToken(user._id);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.post('/demo', async (_req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found.' });
  }

  try {
    const demoUser = await User.findOne({ email: 'aarav.class10@studenthelper.in' });
    if (!demoUser) {
      return res.status(404).json({ error: 'Demo student account not seeded yet.' });
    }
    demoUser.lastLoginAt = new Date();
    await demoUser.save();
    const token = signToken(demoUser._id);
    res.json({ token, user: serializeUser(demoUser) });
  } catch (err) {
    sendRouteError(res, err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const { name, classLevel, stream, university, programme, semester, dailyTargetMinutes } = req.body;
    if (name) req.user.name = name.trim();
    if (classLevel && !CLASS_LEVELS.includes(classLevel)) {
      return res.status(400).json({ error: 'Choose a supported school class or university/college level.' });
    }
    if (classLevel) {
      req.user.classLevel = classLevel;
      if (['9', '10', 'UG'].includes(classLevel)) {
        req.user.stream = 'General';
      } else if (req.user.stream === 'General') {
        req.user.stream = stream || 'Science (PCM)';
      }
    }
    if (req.user.classLevel === 'UG') {
      const nextUniversity = university || req.user.university || 'JU';
      const nextProgramme = programme || req.user.programme || 'B.Sc.';
      const nextSemester = semester || req.user.semester || 'Sem 1-2';
      if (
        !UNIVERSITIES.includes(nextUniversity) ||
        !PROGRAMMES.includes(nextProgramme) ||
        !SEMESTERS.includes(nextSemester)
      ) {
        return res.status(400).json({ error: 'Choose a valid university, programme, and semester.' });
      }
      req.user.university = nextUniversity;
      req.user.programme = nextProgramme;
      req.user.semester = nextSemester;
    }
    if (stream && STREAMS.includes(stream)) {
      req.user.stream = ['9', '10', 'UG'].includes(req.user.classLevel) ? 'General' : stream;
    }
    if (dailyTargetMinutes) {
      req.user.dailyTargetMinutes = Math.min(720, Math.max(15, Number(dailyTargetMinutes)));
    }
    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    sendRouteError(res, err);
  }
});

export default router;
