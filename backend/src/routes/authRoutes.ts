import { Router } from 'express';
import * as authController from '../controllers/authController';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/register', asyncHandler(authController.register as any));
router.post('/login', asyncHandler(authController.login as any));
router.post('/refresh', asyncHandler(authController.refresh as any));
router.post('/logout', asyncHandler(authController.logout as any));

export default router;

