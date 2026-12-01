import { Router } from 'express';
import { createExam, deleteExam, getExamAnalytics, listExams, updateExam } from '../controllers/examController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);
router.get('/', listExams);
router.post('/', authorize('teacher', 'admin'), createExam);
router.patch('/:id', authorize('teacher', 'admin'), updateExam);
router.delete('/:id', authorize('teacher', 'admin'), deleteExam);
router.get('/:id/analytics', authorize('teacher', 'admin'), getExamAnalytics);
export default router;
