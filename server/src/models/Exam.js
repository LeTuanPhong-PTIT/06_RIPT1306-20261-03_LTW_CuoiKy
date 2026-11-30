import mongoose from 'mongoose';

const embeddedQuestionSchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    type: { type: String, enum: ['single', 'multiple'], default: 'single' },
    options: { type: [String], required: true },
    correctAnswers: { type: [Number], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  },
  { _id: true }
);

const examSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, immutable: true },
    title: { type: String, required: true, trim: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    durationMinutes: { type: Number, required: true, min: 1 },
    maxAttempts: { type: Number, default: 0, min: 0 },
    scheduleMode: { type: String, enum: ['always', 'scheduled'], default: 'always' },
    openAt: { type: Date, default: null },
    closeAt: { type: Date, default: null },
    shuffleQuestions: { type: Boolean, default: true },
    shuffleOptions: { type: Boolean, default: true },
    showAnswers: { type: Boolean, default: true },
    sourceMode: { type: String, enum: ['file', 'random', 'manual'], default: 'random' },
    randomConfig: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
    },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    fileQuestions: [embeddedQuestionSchema],
  },
  { timestamps: true }
);

export const Exam = mongoose.model('Exam', examSchema);

