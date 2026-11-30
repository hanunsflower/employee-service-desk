import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import {
  listCategories,
  createRequest,
  listMyRequests,
  listQueue,
  claimRequest,
  changeStatus, // <-- Ensure this is imported from the controller
} from './requests.controller.js';

const router = Router();

router.get('/categories', requireAuth, listCategories);

// Employee
router.post('/', requireAuth, requireRole('employee'), createRequest);
router.get('/', requireAuth, requireRole('employee'), listMyRequests);

// Agent
router.get('/queue', requireAuth, requireRole('agent'), listQueue);

// --- MOVED THIS ROUTE UP TO PREVENT 404 CONFLICTS ---
router.patch('/:id/status', requireAuth, requireRole('employee', 'agent'), changeStatus);

// --- CLAIM ROUTE ---
router.post('/:id/claim', requireAuth, requireRole('agent'), claimRequest);

export default router;