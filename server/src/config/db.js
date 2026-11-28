import mongoose from 'mongoose';

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Thiếu biến môi trường MONGO_URI trong file .env');
  }

  await mongoose.connect(mongoUri);
  console.log('Đã kết nối MongoDB thành công.');
};
