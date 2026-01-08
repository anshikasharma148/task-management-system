import { Router } from 'express';
import * as taskController from '../controllers/taskController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/', asyncHandler(taskController.getTasks as any));
router.post('/', asyncHandler(taskController.createTask as any));
router.get('/:id', asyncHandler(taskController.getTask as any));
router.patch('/:id', asyncHandler(taskController.updateTask as any));
router.delete('/:id', asyncHandler(taskController.deleteTask as any));
router.patch('/:id/toggle', asyncHandler(taskController.toggleTaskStatus as any));

export default router;

