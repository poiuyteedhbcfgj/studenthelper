import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    classLevel: { type: String, enum: ['9', '10', '11', '12', 'UG'], required: true },
    mode: {
      type: String,
      enum: ['focus', 'pomodoro', 'mock_test'],
      required: true,
    },
    subjectName: { type: String, required: true },
    chapterTitle: { type: String, default: '' },
    topicsCovered: [{ type: String }],
    plannedMinutes: { type: Number, default: 25 },
    durationMinutes: { type: Number, required: true, min: 1 },
    focusScore: { type: Number, default: 85, min: 0, max: 100 },
    mockTest: {
      title: { type: String, default: '' },
      totalQuestions: { type: Number, default: 0 },
      attempted: { type: Number, default: 0 },
      correct: { type: Number, default: 0 },
      markedForReview: { type: Number, default: 0 },
      scorePercent: { type: Number, default: 0 },
    },
    notes: { type: String, default: '' },
    dayKey: { type: String, required: true, index: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const StudySession = mongoose.model('StudySession', studySessionSchema);
