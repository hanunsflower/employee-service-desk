import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import {
  listCategories,
  createRequest,
  listMyRequests,
  listQueue,
  claimRequest,
  changeStatus,
  getDetail,
  listComments,
  listActivity,
  postComment,
  reassign,
  listAll,
  listAssigned,
  dashboard
} from './requests.controller.js';

const router = Router();

router.get('/categories', requireAuth, listCategories);

// Employee
router.post('/', requireAuth, requireRole('employee'), createRequest);
router.get('/', requireAuth, requireRole('employee'), listMyRequests);

// Agent
router.get('/queue', requireAuth, requireRole('agent'), listQueue);
router.get('/assigned', requireAuth, requireRole('agent'), listAssigned);

// Status & Claim
router.patch('/:id/status', requireAuth, requireRole('employee', 'agent'), changeStatus);
router.post('/:id/claim', requireAuth, requireRole('agent'), claimRequest);

// Admin
router.patch('/:id/reassign', requireAuth, requireRole('admin'), reassign);
router.get('/all', requireAuth, requireRole('admin'), listAll);
router.get('/dashboard', requireAuth, requireRole('admin'), dashboard);

// Detail & Comments (Keep these at the bottom so they don't shadow the static routes above)
router.get('/:id', requireAuth, getDetail);
router.get('/:id/comments', requireAuth, listComments);
router.post('/:id/comments', requireAuth, postComment);
router.get('/:id/activity', requireAuth, listActivity);

export default router;