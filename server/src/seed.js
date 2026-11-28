import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';

const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || '123456';

const runSeed = async () => {
  await connectDatabase();

  const usersCol = mongoose.connection.collection('users');
  const existingAdmin = await usersCol.findOne({ email: ADMIN_EMAIL });

  if (existingAdmin) {
    console.log(`Tài khoản Admin (${ADMIN_EMAIL}) đã tồn tại. Không tạo trùng.`);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const now = new Date();
  await usersCol.insertOne({
    fullName: 'Quản trị viên',
    email: ADMIN_EMAIL,
    studentCode: 'AD001',
    passwordHash,
    role: 'admin',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log(`Đã khởi tạo tài khoản Admin duy nhất: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('Lỗi seed Admin:', err.message);
  process.exit(1);
});
