import { Router } from 'express';
import {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
  uploadProductImagesHandler,
  deleteProductImageHandler,
} from '../controllers/productController.js';
import { protect, authorizeAdmin } from '../middleware/authMiddleware.js';
import { uploadProductImages } from '../middleware/uploadMiddleware.js';

const router = Router();

// Admin product listing (must precede /:id)
router.get('/admin/all', protect, authorizeAdmin, getAdminProducts);

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin-only routes
router.post('/', protect, authorizeAdmin, createProduct);
router.put('/:id', protect, authorizeAdmin, updateProduct);
router.delete('/:id', protect, authorizeAdmin, deleteProduct);
router.patch('/:id/stock', protect, authorizeAdmin, updateProductStock);

// Admin-only product image management
router.post('/:id/images', protect, authorizeAdmin, uploadProductImages, uploadProductImagesHandler);
router.delete('/:id/images', protect, authorizeAdmin, deleteProductImageHandler);
router.delete('/:id/images/:publicId', protect, authorizeAdmin, deleteProductImageHandler);

export default router;
