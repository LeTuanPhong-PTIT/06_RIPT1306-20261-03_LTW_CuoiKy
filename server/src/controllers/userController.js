import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

export const listUsers = async (req, res, next) => {
  try {
    const { search = '', role = 'all' } = req.query;
    const filter = {};
    if (role !== 'all') filter.role = role;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }, { studentCode: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({
      items: users.map((u) => ({
        id: String(u._id),
        fullName: u.fullName,
        email: u.email,
        studentCode: u.studentCode,
        role: u.role,
        isActive: u.isActive,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { fullName, email, password = '123456', studentCode = '', role = 'student' } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({ message: 'Thiếu họ tên hoặc email.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      studentCode: studentCode.trim(),
      passwordHash,
      role,
    });

    res.status(201).json({
      id: String(created._id),
      fullName: created.fullName,
      email: created.email,
      studentCode: created.studentCode,
      role: created.role,
      isActive: created.isActive,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, studentCode, role, isActive } = req.body;

    if (String(req.user._id) === id && isActive === false) {
      return res.status(400).json({ message: 'Không thể tự khóa tài khoản đang đăng nhập.' });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { ...(fullName && { fullName }), ...(studentCode !== undefined && { studentCode }), ...(role && { role }), ...(isActive !== undefined && { isActive }) },
      { new: true }
    ).lean();

    if (!updated) return res.status(404).json({ message: 'Không tìm thấy tài khoản.' });
    res.status(200).json({
      id: String(updated._id),
      fullName: updated.fullName,
      email: updated.email,
      studentCode: updated.studentCode,
      role: updated.role,
      isActive: updated.isActive,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) === id) {
      return res.status(400).json({ message: 'Không thể tự xóa chính mình.' });
    }
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy tài khoản.' });
    res.status(200).json({ message: 'Đã xóa tài khoản.' });
  } catch (error) {
    next(error);
  }
};
