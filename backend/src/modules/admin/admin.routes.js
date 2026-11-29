import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { listUsers, updateUserStatus } from './admin.controller.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', listUsers);
router.patch('/users/:id', updateUserStatus);

export default router;