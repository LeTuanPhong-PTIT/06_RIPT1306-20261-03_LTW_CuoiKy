import { Router } from 'express';
import { getMyHistory, startExamAttempt, submitExamAttempt } from '../controllers/submissionController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);
router.get('/me', getMyHistory);
router.post('/exams/:examId/start', startExamAttempt);
router.post('/:submissionId/submit', submitExamAttempt);
export default router;
