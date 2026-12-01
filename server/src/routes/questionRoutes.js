import { Router } from 'express';
import multer from 'multer';
import {
  createQuestion,
  deleteQuestion,
  importQuestionsExcel,
  listQuestions,
  updateQuestion,
} from '../controllers/questionController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();

router.use(authenticate, authorize('teacher', 'admin'));
router.get('/', listQuestions);
router.post('/', createQuestion);
router.post('/import', upload.single('file'), importQuestionsExcel);
router.patch('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);
export default router;
