import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderPayment,
} from '../controllers/orderController.js';
import { protect, authorizeAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// Customer routes
router.post('/', createOrder);
router.get('/my', getMyOrders);

// Admin routes
router.get('/', authorizeAdmin, getAllOrders);
router.patch('/:id/status', authorizeAdmin, updateOrderStatus);
router.patch('/:id/payment', authorizeAdmin, updateOrderPayment);

// Shared (owner or admin) — placed after /my so 'my' is not treated as :id
router.get('/:id', getOrderById);

export default router;
