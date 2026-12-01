import mongoose from 'mongoose';

const snapshotQuestionSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ['single', 'multiple'], required: true },
    options: { type: [String], required: true },
    correctAnswers: { type: [Number], required: true },
    selectedAnswers: { type: [Number], default: [] },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    attemptNumber: { type: Number, required: true, default: 1 },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    status: { type: String, enum: ['in_progress', 'submitted'], default: 'in_progress' },
    tabSwitchCount: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    questionsSnapshot: [snapshotQuestionSchema],
  },
  { timestamps: true }
);

export const Submission = mongoose.model('Submission', submissionSchema);
