import assert from 'node:assert/strict';
import 'dotenv/config';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/server.js';
import { validateProductionConfig } from '../src/config/runtime.js';
import { sendRouteError } from '../src/utils/routeError.js';
import { ensureSeedData } from '../src/seed/seedRunner.js';

function verifyProductionConfigValidation() {
  const keys = ['NODE_ENV', 'MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    process.env.NODE_ENV = 'production';
    process.env.MONGODB_URI = 'mongodb+srv://example.invalid/studenthelper';
    process.env.JWT_SECRET = 's'.repeat(32);
    process.env.CLIENT_URL = 'https://scholarpulse.example';
    assert.doesNotThrow(validateProductionConfig);

    process.env.JWT_SECRET = 'short';
    assert.throws(validateProductionConfig, /JWT_SECRET must be at least 32 characters/);

    process.env.JWT_SECRET = 's'.repeat(32);
    process.env.CLIENT_URL = 'http://scholarpulse.example';
    assert.throws(validateProductionConfig, /CLIENT_URL origins must use HTTPS/);

    process.env.CLIENT_URL = 'https://scholarpulse.example/path';
    assert.throws(validateProductionConfig, /CLIENT_URL must contain only an origin/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

function verifyProductionErrorSanitization() {
  const previousNodeEnv = process.env.NODE_ENV;
  const originalConsoleError = console.error;
  let responseBody;
  const response = {
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      responseBody = body;
      return body;
    },
  };

  try {
    process.env.NODE_ENV = 'production';
    console.error = () => {};
    sendRouteError(response, new Error('database connection detail'));
    assert.equal(response.statusCode, 500);
    assert.deepEqual(responseBody, { error: 'Internal server error' });
  } finally {
    console.error = originalConsoleError;
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
}

async function run() {
  verifyProductionConfigValidation();
  verifyProductionErrorSanitization();
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  await ensureSeedData();

  const originalClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'http://localhost:5173';
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health check
    const health = await fetch(`${baseUrl}/health`).then((r) => r.json());
    assert.equal(health.status, 'ok');

    const allowedCors = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(allowedCors.headers.get('access-control-allow-origin'), 'http://localhost:5173');

    const blockedCors = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://untrusted.example' },
    });
    assert.equal(blockedCors.headers.get('access-control-allow-origin'), null);

    // 2. Demo login
    const demoRes = await fetch(`${baseUrl}/auth/demo`, { method: 'POST' }).then((r) => r.json());
    assert.ok(demoRes.token, 'Demo token missing');
    assert.equal(demoRes.user.classLevel, '10');

    process.env.NODE_ENV = 'production';
    const disabledDemo = await fetch(`${baseUrl}/auth/demo`, { method: 'POST' });
    process.env.NODE_ENV = 'test';
    assert.equal(disabledDemo.status, 404);

    const headers = {
      Authorization: `Bearer ${demoRes.token}`,
      'Content-Type': 'application/json',
    };

    // 3. Fetch Class 10 & Class 12 PCM curriculum
    const curr10 = await fetch(`${baseUrl}/curriculum?classLevel=10`, { headers }).then((r) => r.json());
    assert.equal(curr10.subjects.length, 4);
    assert.equal(curr10.subjects[0].pyqs.length, 10);

    const curr12 = await fetch(`${baseUrl}/curriculum?classLevel=12&stream=${encodeURIComponent('Science (PCM)')}`, { headers }).then((r) => r.json());
    assert.equal(curr12.subjects.length, 3);

    // 3b. College NEP (JU & CLUJ) curriculum + progress
    const juBsc = await fetch(`${baseUrl}/college?university=JU&programme=B.Sc.&semester=${encodeURIComponent('Sem 1-2')}`, { headers }).then((r) => r.json());
    assert.ok(juBsc.courses.length >= 4, 'Expected JU B.Sc. Sem 1-2 NEP courses');
    const clujBca = await fetch(`${baseUrl}/college?university=CLUJ&programme=B.C.A.&semester=${encodeURIComponent('Sem 1-2')}`, { headers }).then((r) => r.json());
    assert.ok(clujBca.courses.length >= 4, 'Expected CLUJ B.C.A. Sem 1-2 NEP courses');
    const firstCourse = juBsc.courses[0];
    const firstColTopic = firstCourse.units[0].topics[0];
    const colProg = await fetch(`${baseUrl}/college/progress`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        courseCode: firstCourse.courseCode,
        unitId: firstCourse.units[0].unitId,
        topicId: firstColTopic.topicId,
        status: 'completed',
      }),
    }).then((r) => r.json());
    assert.equal(colProg.progress.status, 'completed');

    // 4. Update progress for a subtopic
    const firstSubj = curr10.subjects[0];
    const firstUnit = firstSubj.units[0];
    const firstChap = firstUnit.chapters[0];
    const firstTopic = firstChap.subtopics[0];
    const progRes = await fetch(`${baseUrl}/curriculum/progress`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        classLevel: '10',
        subjectCode: firstSubj.subjectCode,
        unitId: firstUnit.unitId,
        chapterId: firstChap.chapterId,
        subtopicId: firstTopic.subtopicId,
        status: 'completed',
      }),
    }).then((r) => r.json());
    assert.equal(progRes.progress.status, 'completed');

    // 5. Create weekly goal
    const goalRes = await fetch(`${baseUrl}/goals`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Finish Class 10 Trigonometry PYQs',
        type: 'weekly',
        subjectName: 'Mathematics',
        targetMinutes: 120,
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
        remindOnVisit: true,
      }),
    }).then((r) => r.json());
    assert.ok(goalRes.goal._id);

    // 6. Log a Mock Test session
    const sessRes = await fetch(`${baseUrl}/sessions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        classLevel: '10',
        mode: 'mock_test',
        subjectName: 'Mathematics',
        chapterTitle: 'Trigonometry Mock',
        topicsCovered: ['Identities', 'Heights and Distances'],
        plannedMinutes: 15,
        durationMinutes: 12,
        focusScore: 95,
        mockTest: {
          title: 'Trig Test',
          totalQuestions: 5,
          attempted: 5,
          correct: 5,
          markedForReview: 0,
          scorePercent: 100,
        },
      }),
    }).then((r) => r.json());
    assert.equal(sessRes.session.durationMinutes, 12);

    // 7. Analytics check
    const anaRes = await fetch(`${baseUrl}/analytics?classLevel=10`, { headers }).then((r) => r.json());
    assert.ok(anaRes.summary.todayMinutes > 0);
    assert.ok(anaRes.summary.productivityScore > 0);
    assert.ok(anaRes.todayReminders.length > 0);

    console.log('ALL INTEGRATION TESTS PASSED!');
    console.log('Analytics summary:', JSON.stringify(anaRes.summary));
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
    if (originalClientUrl === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = originalClientUrl;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
}

run().catch((err) => {
  console.error('Integration test failed:', err);
  process.exit(1);
});
