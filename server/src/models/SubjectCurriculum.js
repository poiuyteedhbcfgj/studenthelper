import mongoose from 'mongoose';

const subtopicSchema = new mongoose.Schema(
  {
    subtopicId: { type: String, required: true },
    title: { type: String, required: true },
    videoTitle: { type: String, required: true },
    videoUrl: { type: String, required: true },
    ebookRef: { type: String, default: '' },
    ebookUrl: { type: String, default: '' },
    refBookLabel: { type: String, default: '' },
    refBookUrl: { type: String, default: '' },
    estimatedMinutes: { type: Number, default: 25 },
  },
  { _id: false }
);

const chapterSchema = new mongoose.Schema(
  {
    chapterId: { type: String, required: true },
    chapterNumber: { type: Number, required: true },
    chapterTitle: { type: String, required: true },
    ncertHint: { type: String, default: '' },
    ebookTitle: { type: String, default: '' },
    ebookUrl: { type: String, default: '' },
    refBookTitle: { type: String, default: '' },
    refBookUrl: { type: String, default: '' },
    playlistTitle: { type: String, required: true },
    playlistUrl: { type: String, required: true },
    subtopics: [subtopicSchema],
  },
  { _id: false }
);

const unitSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true },
    unitNumber: { type: Number, required: true },
    unitTitle: { type: String, required: true },
    weightageMarks: { type: Number, default: 15 },
    chapters: [chapterSchema],
  },
  { _id: false }
);

const subjectCurriculumSchema = new mongoose.Schema(
  {
    classLevel: {
      type: String,
      enum: ['9', '10', '11', '12'],
      required: true,
      index: true,
    },
    stream: {
      type: String,
      enum: ['General', 'Science (PCM)', 'Science (PCB)', 'Commerce', 'Humanities'],
      default: 'General',
      index: true,
    },
    subjectCode: { type: String, required: true },
    subjectName: { type: String, required: true },
    tagline: { type: String, default: '' },
    accentColor: { type: String, default: '#6366f1' },
    iconName: { type: String, default: 'BookOpen' },
    ncertEbooks: [
      {
        title: String,
        bookCode: String,
        url: String,
        description: String,
      },
    ],
    pyqs: [
      {
        year: Number,
        title: String,
        url: String,
        paperType: String,
      },
    ],
    samplePapers: [
      {
        title: String,
        source: String,
        url: String,
        year: String,
      },
    ],
    referenceBooks: [
      {
        title: String,
        author: String,
        category: String,
        description: String,
        url: String,
      },
    ],
    youtubeChannels: [
      {
        name: String,
        url: String,
        specialty: String,
      },
    ],
    units: [unitSchema],
  },
  { timestamps: true }
);

subjectCurriculumSchema.index({ classLevel: 1, stream: 1, subjectCode: 1 }, { unique: true });

export const SubjectCurriculum = mongoose.model('SubjectCurriculum', subjectCurriculumSchema);
