import mongoose from 'mongoose';
import { Exam } from '../models/Exam.js';
import { Subject } from '../models/Subject.js';
import { Submission } from '../models/Submission.js';
import { generateFixedExamCode } from '../utils/examHelper.js';

const SCORE_BUCKETS = [
  { key: 0, label: '0–2' },
  { key: 2, label: '2–4' },
  { key: 4, label: '4–6' },
  { key: 6, label: '6–8' },
  { key: 8, label: '8–10' },
];

export const listExams = async (req, res, next) => {
  try {
    const { search = '', mode = 'lobby' } = req.query;
    const filter = {};

    if (mode === 'lobby') {
      filter.status = 'open';
      const trimmed = search.trim();
      if (trimmed) {
        const upper = trimmed.toUpperCase();
        filter.$or = [
          { visibility: 'public', title: new RegExp(trimmed, 'i') },
          { code: upper },
        ];
      } else {
        filter.visibility = 'public';
      }
    } else if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { code: regex }];
    }

    const [exams, subCounts] = await Promise.all([
      Exam.find(filter).populate('subjectId', 'name code examPrefix').sort({ createdAt: -1 }).lean(),
      Submission.aggregate([
        { $match: { status: 'submitted' } },
        { $group: { _id: '$examId', count: { $sum: 1 } } },
      ]),
    ]);

    const subCountMap = new Map(subCounts.map((item) => [String(item._id), item.count]));

    res.status(200).json({
      items: exams.map((exam) => ({
        id: String(exam._id),
        code: exam.code,
        title: exam.title,
        subjectId: String(exam.subjectId?._id || exam.subjectId),
        subjectName: exam.subjectId?.name || '',
        visibility: exam.visibility,
        status: exam.status,
        durationMinutes: exam.durationMinutes,
        maxAttempts: exam.maxAttempts,
        scheduleMode: exam.scheduleMode,
        openAt: exam.openAt,
        closeAt: exam.closeAt,
        shuffleQuestions: exam.shuffleQuestions,
        shuffleOptions: exam.shuffleOptions,
        showAnswers: exam.showAnswers !== false,
        sourceMode: exam.sourceMode,
        randomConfig: exam.randomConfig,
        questionIds: (exam.questionIds || []).map(String),
        submissionCount: subCountMap.get(String(exam._id)) || 0,
        questionCount:
          exam.sourceMode === 'file'
            ? (exam.fileQuestions || []).length
            : exam.sourceMode === 'manual'
              ? (exam.questionIds || []).length
              : (exam.randomConfig?.easy || 0) + (exam.randomConfig?.medium || 0) + (exam.randomConfig?.hard || 0),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const createExam = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.body.subjectId);
    if (!subject) return res.status(404).json({ message: 'Không tìm thấy môn học.' });

    let code = generateFixedExamCode(subject.examPrefix);
    while (await Exam.exists({ code })) {
      code = generateFixedExamCode(subject.examPrefix);
    }

    const created = await Exam.create({
      ...req.body,
      code,
      createdBy: req.user._id,
    });
    res.status(201).json({ id: String(created._id), code: created.code, ...created.toObject() });
  } catch (error) {
    next(error);
  }
};

export const updateExam = async (req, res, next) => {
  try {
    const { code, ...updatableFields } = req.body;
    const updated = await Exam.findByIdAndUpdate(req.params.id, updatableFields, { new: true });
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
    res.status(200).json({ id: String(updated._id), ...updated.toObject() });
  } catch (error) {
    next(error);
  }
};

export const deleteExam = async (req, res, next) => {
  try {
    const deleted = await Exam.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
    res.status(200).json({ message: 'Đã xóa đề thi.' });
  } catch (error) {
    next(error);
  }
};

export const getExamAnalytics = async (req, res, next) => {
  try {
    const examObjectId = new mongoose.Types.ObjectId(req.params.id);
    const { page = 1, limit = 10, sortBy = 'score', order = 'desc' } = req.query;

    const [summaryAgg, distributionAgg, totalCount, submissions] = await Promise.all([
      Submission.aggregate([
        { $match: { examId: examObjectId, status: 'submitted' } },
        {
          $group: {
            _id: null,
            avgScore: { $avg: '$score' },
            maxScore: { $max: '$score' },
            totalSubmissions: { $sum: 1 },
            passCount: { $sum: { $cond: [{ $gte: ['$score', 5] }, 1, 0] } },
          },
        },
      ]),
      Submission.aggregate([
        { $match: { examId: examObjectId, status: 'submitted' } },
        {
          $bucket: {
            groupBy: '$score',
            boundaries: [0, 2, 4, 6, 8, 10.1],
            default: 'Other',
            output: { count: { $sum: 1 } },
          },
        },
      ]),
      Submission.countDocuments({ examId: examObjectId, status: 'submitted' }),
      Submission.find({ examId: examObjectId, status: 'submitted' })
        .populate('studentId', 'fullName studentCode email')
        .sort({ [sortBy === 'submittedAt' ? 'submittedAt' : 'score']: order === 'asc' ? 1 : -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
    ]);

    const summary = summaryAgg[0] || { avgScore: 0, maxScore: 0, totalSubmissions: 0, passCount: 0 };
    const bucketMap = new Map(distributionAgg.map((b) => [b._id, b.count]));
    const formattedDistribution = SCORE_BUCKETS.map((b) => ({
      label: b.label,
      count: bucketMap.get(b.key) || 0,
    }));

    res.status(200).json({
      summary: {
        avgScore: Number((summary.avgScore || 0).toFixed(2)),
        maxScore: Number((summary.maxScore || 0).toFixed(2)),
        totalSubmissions: summary.totalSubmissions,
        passRate: summary.totalSubmissions ? Math.round((summary.passCount / summary.totalSubmissions) * 100) : 0,
      },
      distribution: formattedDistribution,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / Number(limit))),
      },
      items: submissions.map((s) => ({
        id: String(s._id),
        studentName: s.studentId?.fullName || 'Thí sinh',
        studentCode: s.studentId?.studentCode || '',
        score: s.score,
        correctCount: s.correctCount,
        totalQuestions: s.totalQuestions,
        tabSwitchCount: s.tabSwitchCount,
        submittedAt: s.submittedAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};
