import mongoose from 'mongoose';

const collegeTopicSchema = new mongoose.Schema(
  {
    topicId: { type: String, required: true },
    title: { type: String, required: true },
    ebookRef: { type: String, default: '' },
    videoUrl: { type: String, required: true },
  },
  { _id: false }
);

const collegeUnitSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true },
    unitNumber: { type: Number, required: true },
    unitTitle: { type: String, required: true },
    playlistUrl: { type: String, required: true },
    topics: [collegeTopicSchema],
  },
  { _id: false }
);

const collegeCurriculumSchema = new mongoose.Schema(
  {
    university: {
      type: String,
      enum: ['JU', 'CLUJ'],
      required: true,
      index: true,
    },
    universityName: { type: String, required: true },
    programme: {
      type: String,
      enum: ['B.Sc.', 'B.A.', 'B.Com. / BBA', 'B.C.A.'],
      required: true,
      index: true,
    },
    semester: {
      type: String,
      enum: ['Sem 1-2', 'Sem 3-4', 'Sem 5-6', 'Sem 7-8'],
      required: true,
      index: true,
    },
    nepCategory: {
      type: String,
      enum: ['MJ', 'MI', 'MDC', 'AEC', 'SEC', 'VAC'],
      required: true,
    },
    courseCode: { type: String, required: true },
    courseTitle: { type: String, required: true },
    credits: { type: Number, default: 4 },
    accentColor: { type: String, default: '#0ea5e9' },
    officialSyllabusUrl: { type: String, required: true },
    pyqPortalUrl: { type: String, required: true },
    ebookTitle: { type: String, required: true },
    ebookUrl: { type: String, default: '' },
    openEbooks: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        note: { type: String, default: '' },
      },
    ],
    referenceBooks: [
      {
        title: String,
        author: String,
        role: { type: String, default: 'Prescribed Textbook' },
        url: String,
      },
    ],
    units: [collegeUnitSchema],
  },
  { timestamps: true }
);

collegeCurriculumSchema.index(
  { university: 1, programme: 1, semester: 1, courseCode: 1 },
  { unique: true }
);

export const CollegeCurriculum = mongoose.model('CollegeCurriculum', collegeCurriculumSchema);
