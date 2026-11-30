import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    content: { type: String, required: true, trim: true },
    type: { type: String, enum: ['single', 'multiple'], default: 'single' },
    options: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2,
        message: 'Câu hỏi phải có ít nhất 2 phương án trả lời.',
      },
    },
    correctAnswers: {
      type: [Number],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Câu hỏi phải có ít nhất 1 đáp án đúng.',
      },
    },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Question = mongoose.model('Question', questionSchema);
