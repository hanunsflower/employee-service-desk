import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import {
  listCategories,
  createRequest,
  listMyRequests,
  listQueue,
  claimRequest,
} from './requests.controller.js';

const router = Router();

router.get('/categories', requireAuth, listCategories);

// Employee
router.post('/', requireAuth, requireRole('employee'), createRequest);
router.get('/', requireAuth, requireRole('employee'), listMyRequests);

// Agent (keep /queue above any /:id route)
router.get('/queue', requireAuth, requireRole('agent'), listQueue);
router.post('/:id/claim', requireAuth, requireRole('agent'), claimRequest);

export default router;