import mongoose from 'mongoose';

const studentProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    classLevel: { type: String, enum: ['9', '10', '11', '12', 'UG'], required: true },
    subjectCode: { type: String, required: true },
    unitId: { type: String, required: true },
    chapterId: { type: String, required: true },
    subtopicId: { type: String, required: true },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
  },
  { timestamps: true }
);

studentProgressSchema.index(
  { userId: 1, classLevel: 1, subjectCode: 1, subtopicId: 1 },
  { unique: true }
);

export const StudentProgress = mongoose.model('StudentProgress', studentProgressSchema);
