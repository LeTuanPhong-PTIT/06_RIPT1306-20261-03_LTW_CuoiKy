import { Exam } from '../models/Exam.js';
import { Question } from '../models/Question.js';
import { Submission } from '../models/Submission.js';
import { areAnswerSetsEqual, buildShuffledQuestionSnapshot, shuffleArray } from '../utils/examHelper.js';

export const startExamAttempt = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.examId);
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
    if (exam.status !== 'open') return res.status(403).json({ message: 'Đề thi hiện đã đóng.' });

    const now = new Date();
    if (exam.scheduleMode === 'scheduled') {
      if (exam.openAt && now < exam.openAt) {
        return res.status(403).json({ message: 'Chưa đến giờ mở đề.' });
      }
      if (exam.closeAt && now > exam.closeAt) {
        return res.status(403).json({ message: 'Đã hết thời gian mở đề.' });
      }
    }

    const existingInProgress = await Submission.findOne({
      examId: exam._id,
      studentId: req.user._id,
      status: 'in_progress',
    });

    if (existingInProgress) {
      return res.status(200).json({
        submissionId: String(existingInProgress._id),
        examId: String(exam._id),
        examTitle: exam.title,
        examCode: exam.code,
        startedAt: existingInProgress.startedAt,
        durationMinutes: exam.durationMinutes,
        questions: existingInProgress.questionsSnapshot.map((q) => ({
          questionId: q.questionId,
          content: q.content,
          type: q.type,
          options: q.options,
        })),
      });
    }

    const completedCount = await Submission.countDocuments({
      examId: exam._id,
      studentId: req.user._id,
      status: 'submitted',
    });

    if (exam.maxAttempts > 0 && completedCount >= exam.maxAttempts) {
      return res.status(403).json({ message: `Bạn đã dùng hết ${exam.maxAttempts} lượt làm bài.` });
    }

    let rawQuestions = [];
    if (exam.sourceMode === 'file') {
      rawQuestions = exam.fileQuestions;
    } else if (exam.sourceMode === 'manual') {
      rawQuestions = await Question.find({ _id: { $in: exam.questionIds } }).lean();
    } else {
      const [easy, medium, hard] = await Promise.all([
        Question.find({ subjectId: exam.subjectId, difficulty: 'easy' }).lean(),
        Question.find({ subjectId: exam.subjectId, difficulty: 'medium' }).lean(),
        Question.find({ subjectId: exam.subjectId, difficulty: 'hard' }).lean(),
      ]);
      rawQuestions = [
        ...shuffleArray(easy).slice(0, exam.randomConfig?.easy || 0),
        ...shuffleArray(medium).slice(0, exam.randomConfig?.medium || 0),
        ...shuffleArray(hard).slice(0, exam.randomConfig?.hard || 0),
      ];
    }

    if (rawQuestions.length === 0) {
      return res.status(400).json({ message: 'Đề thi chưa có câu hỏi nào.' });
    }

    const snapshot = buildShuffledQuestionSnapshot(rawQuestions, {
      shuffleQuestions: exam.shuffleQuestions,
      shuffleOptions: exam.shuffleOptions,
    });

    const submission = await Submission.create({
      examId: exam._id,
      studentId: req.user._id,
      attemptNumber: completedCount + 1,
      startedAt: now,
      totalQuestions: snapshot.length,
      questionsSnapshot: snapshot,
    });

    res.status(201).json({
      submissionId: String(submission._id),
      examId: String(exam._id),
      examTitle: exam.title,
      examCode: exam.code,
      startedAt: submission.startedAt,
      durationMinutes: exam.durationMinutes,
      questions: snapshot.map((q) => ({
        questionId: q.questionId,
        content: q.content,
        type: q.type,
        options: q.options,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const submitExamAttempt = async (req, res, next) => {
  try {
    const { answers = {}, tabSwitchCount = 0 } = req.body;
    const submission = await Submission.findById(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: 'Không tìm thấy bài thi.' });
    if (String(submission.studentId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Bạn không có quyền nộp bài thi này.' });
    }
    if (submission.status === 'submitted') {
      return res.status(400).json({ message: 'Bài thi này đã được nộp trước đó.' });
    }

    const exam = await Exam.findById(submission.examId);
    const now = new Date();
    const gracePeriodMs = 30 * 1000;
    const deadlineMs = submission.startedAt.getTime() + exam.durationMinutes * 60 * 1000 + gracePeriodMs;

    if (now.getTime() > deadlineMs) {
      return res.status(400).json({ message: 'Đã quá thời gian làm bài cho phép.' });
    }
    if (exam.scheduleMode === 'scheduled' && exam.closeAt && now.getTime() > exam.closeAt.getTime() + gracePeriodMs) {
      return res.status(400).json({ message: 'Đã quá giờ đóng đề thi.' });
    }

    let correctCount = 0;
    submission.questionsSnapshot = submission.questionsSnapshot.map((q) => {
      const selected = Array.isArray(answers[q.questionId]) ? answers[q.questionId] : [];
      const isCorrect = areAnswerSetsEqual(selected, q.correctAnswers);
      if (isCorrect) correctCount += 1;
      return { ...q.toObject(), selectedAnswers: selected, isCorrect };
    });

    const total = submission.questionsSnapshot.length || 1;
    submission.correctCount = correctCount;
    submission.score = Number(((correctCount / total) * 10).toFixed(2));
    submission.tabSwitchCount = Number(tabSwitchCount) || 0;
    submission.submittedAt = now;
    submission.status = 'submitted';
    await submission.save();

    const canShowAnswers = exam.showAnswers !== false;

    res.status(200).json({
      id: String(submission._id),
      examId: String(exam._id),
      examTitle: exam.title,
      examCode: exam.code,
      score: submission.score,
      correctCount: submission.correctCount,
      totalQuestions: submission.totalQuestions,
      tabSwitchCount: submission.tabSwitchCount,
      submittedAt: submission.submittedAt,
      showAnswers: canShowAnswers,
      questions: canShowAnswers ? submission.questionsSnapshot : [],
    });
  } catch (error) {
    next(error);
  }
};

export const getMyHistory = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ studentId: req.user._id, status: 'submitted' })
      .populate('examId', 'title code showAnswers')
      .sort({ submittedAt: -1 })
      .lean();

    res.status(200).json({
      items: submissions.map((s) => {
        const canShowAnswers = s.examId?.showAnswers !== false;
        return {
          id: String(s._id),
          examId: String(s.examId?._id || s.examId),
          examTitle: s.examId?.title || 'Đề thi',
          examCode: s.examId?.code || '',
          score: s.score,
          correctCount: s.correctCount,
          totalQuestions: s.totalQuestions,
          tabSwitchCount: s.tabSwitchCount,
          submittedAt: s.submittedAt,
          showAnswers: canShowAnswers,
          questions: canShowAnswers ? s.questionsSnapshot : [],
        };
      }),
    });
  } catch (error) {
    next(error);
  }
};
