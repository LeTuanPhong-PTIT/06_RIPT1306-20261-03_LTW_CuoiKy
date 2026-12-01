import XLSX from 'xlsx';
import { Question } from '../models/Question.js';

export const listQuestions = async (req, res, next) => {
  try {
    const { subjectId, difficulty = 'all', search = '' } = req.query;
    const filter = {};
    if (subjectId) filter.subjectId = subjectId;
    if (difficulty !== 'all') filter.difficulty = difficulty;
    if (search.trim()) filter.content = new RegExp(search.trim(), 'i');

    const questions = await Question.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({
      items: questions.map((q) => ({
        id: String(q._id),
        subjectId: String(q.subjectId),
        content: q.content,
        type: q.type,
        options: q.options,
        correctAnswers: q.correctAnswers,
        difficulty: q.difficulty,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const createQuestion = async (req, res, next) => {
  try {
    const { subjectId, content, type = 'single', options, correctAnswers, difficulty = 'medium' } = req.body;
    const created = await Question.create({
      subjectId,
      content,
      type,
      options,
      correctAnswers,
      difficulty,
      createdBy: req.user._id,
    });
    res.status(201).json({ id: String(created._id), ...created.toObject() });
  } catch (error) {
    next(error);
  }
};

export const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, type, options, correctAnswers, difficulty } = req.body;
    const updated = await Question.findByIdAndUpdate(
      id,
      { content, type, options, correctAnswers, difficulty },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy câu hỏi.' });
    res.status(200).json({ id: String(updated._id), ...updated.toObject() });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const deleted = await Question.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy câu hỏi.' });
    res.status(200).json({ message: 'Đã xóa câu hỏi.' });
  } catch (error) {
    next(error);
  }
};

export const importQuestionsExcel = async (req, res, next) => {
  try {
    const { subjectId } = req.body;
    if (!req.file || !subjectId) {
      return res.status(400).json({ message: 'Vui lòng chọn file Excel/CSV và môn học.' });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet);

    const docs = rows
      .filter((row) => row.content && row.optionA && row.optionB)
      .map((row) => {
        const options = [row.optionA, row.optionB, row.optionC, row.optionD].filter(Boolean).map(String);
        const answerTokens = String(row.correct || 'A')
          .toUpperCase()
          .split(/[,|;\s]+/)
          .map((t) => ['A', 'B', 'C', 'D'].indexOf(t.trim()))
          .filter((idx) => idx >= 0 && idx < options.length);

        return {
          subjectId,
          content: String(row.content).trim(),
          type: answerTokens.length > 1 ? 'multiple' : 'single',
          options,
          correctAnswers: answerTokens.length > 0 ? answerTokens : [0],
          difficulty: ['easy', 'medium', 'hard'].includes(row.difficulty) ? row.difficulty : 'medium',
          createdBy: req.user._id,
        };
      });

    const inserted = await Question.insertMany(docs);
    res.status(201).json({ importedCount: inserted.length });
  } catch (error) {
    next(error);
  }
};
