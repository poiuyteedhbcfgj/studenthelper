import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    classLevel: {
      type: String,
      enum: ['9', '10', '11', '12', 'UG'],
      default: '10',
    },
    university: { type: String, enum: ['JU', 'CLUJ'], default: 'JU' },
    programme: { type: String, enum: ['B.Sc.', 'B.A.', 'B.Com. / BBA', 'B.C.A.'], default: 'B.Sc.' },
    semester: { type: String, enum: ['Sem 1-2', 'Sem 3-4', 'Sem 5-6', 'Sem 7-8'], default: 'Sem 1-2' },
    stream: {
      type: String,
      enum: ['General', 'Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'],
      default: 'General',
    },
    dailyTargetMinutes: { type: Number, default: 120, min: 15, max: 720 },
    isDemo: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
