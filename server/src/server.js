import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

// Các thành viên sau khi tạo xong routes thì bỏ comment dòng tương ứng:
// import authRoutes from './routes/authRoutes.js';             // TV1
// import userRoutes from './routes/userRoutes.js';             // TV1
// import subjectRoutes from './routes/subjectRoutes.js';       // TV1
// import questionRoutes from './routes/questionRoutes.js';     // TV2
// import examRoutes from './routes/examRoutes.js';             // TV3
// import submissionRoutes from './routes/submissionRoutes.js'; // TV4

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin không được phép truy cập (CORS).'));
    },
  })
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) =>
  res.status(200).json({ status: 'ok', message: 'Backend OnlineExam đang hoạt động' })
);

// app.use('/api/auth', authRoutes);             // TV1
// app.use('/api/users', userRoutes);            // TV1
// app.use('/api/subjects', subjectRoutes);      // TV1
// app.use('/api/questions', questionRoutes);    // TV2
// app.use('/api/exams', examRoutes);            // TV3
// app.use('/api/submissions', submissionRoutes); // TV4

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`Server đang chạy tại http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Lỗi khởi động server:', err.message);
    process.exit(1);
  });
