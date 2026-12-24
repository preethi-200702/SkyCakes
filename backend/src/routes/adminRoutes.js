import { Router } from 'express';
import { getAdminStats } from '../controllers/adminController.js';
import { protect, authorizeAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeAdmin);

router.get('/stats', getAdminStats);

export default router;
