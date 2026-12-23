import mongoose from 'mongoose';

const studyGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: true,
    },
    classLevel: { type: String, enum: ['9', '10', '11', '12', 'UG'], default: '10' },
    subjectName: { type: String, default: 'All Subjects' },
    targetMinutes: { type: Number, default: 60, min: 5 },
    completedMinutes: { type: Number, default: 0, min: 0 },
    dueDate: { type: Date, required: true },
    remindOnVisit: { type: Boolean, default: true },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const StudyGoal = mongoose.model('StudyGoal', studyGoalSchema);
