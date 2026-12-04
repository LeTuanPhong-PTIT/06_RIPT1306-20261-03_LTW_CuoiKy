import { Router } from 'express';
import { createSubject, deleteSubject, listSubjects, updateSubject } from '../controllers/subjectController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);
router.get('/', listSubjects);
router.post('/', authorize('admin'), createSubject);
router.patch('/:id', authorize('admin'), updateSubject);
router.delete('/:id', authorize('admin'), deleteSubject);
export default router;