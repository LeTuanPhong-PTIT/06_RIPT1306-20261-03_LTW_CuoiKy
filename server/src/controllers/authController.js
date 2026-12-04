import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const signToken = (user) =>
  jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const toPublicUser = (user) => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  studentCode: user.studentCode,
  role: user.role,
  isActive: user.isActive,
});

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, studentCode = '' } = req.body;
    if (!fullName || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Vui lòng nhập đủ họ tên, email và mật khẩu (>= 6 ký tự).' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'Email này đã được đăng ký.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      studentCode: studentCode.trim(),
      passwordHash,
      role: 'student',
    });

    const token = signToken(createdUser);
    res.status(201).json({ token, user: toPublicUser(createdUser) });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Tài khoản của bạn đang bị khóa.' });
    }

    const token = signToken(user);
    res.status(200).json({ token, user: toPublicUser(user) });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({ user: toPublicUser(req.user) });
};
