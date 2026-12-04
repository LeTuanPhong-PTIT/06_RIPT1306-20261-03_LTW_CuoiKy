import { Subject } from '../models/Subject.js';
import { Question } from '../models/Question.js';
import { Exam } from '../models/Exam.js';

export const listSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().populate('teacherId', 'fullName email').sort({ createdAt: 1 }).lean();
    const [questionCounts, examCounts] = await Promise.all([
      Question.aggregate([{ $group: { _id: '$subjectId', count: { $sum: 1 } } }]),
      Exam.aggregate([{ $group: { _id: '$subjectId', count: { $sum: 1 } } }]),
    ]);

    const qMap = new Map(questionCounts.map((item) => [String(item._id), item.count]));
    const eMap = new Map(examCounts.map((item) => [String(item._id), item.count]));

    res.status(200).json({
      items: subjects.map((s) => ({
        id: String(s._id),
        name: s.name,
        code: s.code,
        examPrefix: s.examPrefix,
        teacherId: s.teacherId ? String(s.teacherId._id) : '',
        teacherName: s.teacherId ? s.teacherId.fullName : 'Chưa phân công',
        isActive: s.isActive,
        questionCount: qMap.get(String(s._id)) || 0,
        examCount: eMap.get(String(s._id)) || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const createSubject = async (req, res, next) => {
  try {
    const { name, code, examPrefix, teacherId = null } = req.body;
    if (!name || !code || !examPrefix) {
      return res.status(400).json({ message: 'Vui lòng nhập tên môn, mã học phần và tiền tố mã đề.' });
    }
    const created = await Subject.create({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      examPrefix: examPrefix.trim().toUpperCase(),
      teacherId: teacherId || null,
    });
    res.status(201).json({ id: String(created._id), ...created.toObject() });
  } catch (error) {
    next(error);
  }
};

export const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, code, examPrefix, teacherId, isActive } = req.body;
    const updated = await Subject.findByIdAndUpdate(
      id,
      {
        ...(name && { name: name.trim() }),
        ...(code && { code: code.trim().toUpperCase() }),
        ...(examPrefix && { examPrefix: examPrefix.trim().toUpperCase() }),
        ...(teacherId !== undefined && { teacherId: teacherId || null }),
        ...(isActive !== undefined && { isActive }),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy môn học.' });
    res.status(200).json({ id: String(updated._id), ...updated.toObject() });
  } catch (error) {
    next(error);
  }
};

export const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [qCount, eCount] = await Promise.all([
      Question.countDocuments({ subjectId: id }),
      Exam.countDocuments({ subjectId: id }),
    ]);

    if (qCount > 0 || eCount > 0) {
      return res.status(400).json({
        message: 'Môn học đã có câu hỏi hoặc đề thi, không thể xóa. Hãy chuyển sang Tạm ẩn.',
      });
    }

    const deleted = await Subject.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy môn học.' });
    res.status(200).json({ message: 'Đã xóa môn học.' });
  } catch (error) {
    next(error);
  }
};
