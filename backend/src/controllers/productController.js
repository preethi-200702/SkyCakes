import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { uploadImageBuffer, deleteCloudinaryImage } from '../config/cloudinary.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isNonNegativeNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

const parseImagesArray = (images) => {
  if (!Array.isArray(images)) {
    return { error: 'Images must be an array' };
  }

  const sanitized = [];
  for (const item of images) {
    if (!item || typeof item !== 'object' || typeof item.url !== 'string' || !item.url.trim()) {
      return { error: 'Each image entry must include a valid url' };
    }
    sanitized.push({
      url: item.url.trim(),
      publicId: typeof item.publicId === 'string' ? item.publicId.trim() : '',
    });
  }
  return { data: sanitized };
};

/**
 * GET /api/products
 * Public: lists available products with optional name search, category filter, and pagination.
 */
export const getProducts = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;

    const filter = { isAvailable: true };

    if (typeof search === 'string' && search.trim()) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (typeof category === 'string' && category.trim()) {
      filter.category = category.trim().toLowerCase();
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 12));
    const skip = (parsedPage - 1) * parsedLimit;

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      products,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages: Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/products/admin/all
 * Admin: lists all products regardless of availability, with search, category, and pagination.
 */
export const getAdminProducts = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (typeof category === 'string' && category.trim()) {
      filter.category = category.trim().toLowerCase();
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [products, total, categories] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
      Product.countDocuments(filter),
      Product.distinct('category'),
    ]);

    return res.status(200).json({
      success: true,
      products,
      categories: categories.sort(),
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages: Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/products/:id
 * Public: retrieves a single available product by ID.
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const product = await Product.findOne({ _id: id, isAvailable: true });

    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/products
 * Admin: creates a new product.
 */
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, images, stock = 0, isAvailable = true } =
      req.body ?? {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400);
      return next(new Error('Product name must be at least 2 characters'));
    }

    if (!description || typeof description !== 'string' || !description.trim()) {
      res.status(400);
      return next(new Error('Product description is required'));
    }

    if (!category || typeof category !== 'string' || !category.trim()) {
      res.status(400);
      return next(new Error('Product category is required'));
    }

    const numericPrice = Number(price);
    if (price === undefined || price === null || price === '' || !isNonNegativeNumber(numericPrice)) {
      res.status(400);
      return next(new Error('Price must be a non-negative number'));
    }

    const numericStock = Number(stock);
    if (!isNonNegativeNumber(numericStock)) {
      res.status(400);
      return next(new Error('Stock must be a non-negative number'));
    }

    if (typeof isAvailable !== 'boolean') {
      res.status(400);
      return next(new Error('isAvailable must be a boolean'));
    }

    let sanitizedImages = [];
    if (images !== undefined) {
      const parsed = parseImagesArray(images);
      if (parsed.error) {
        res.status(400);
        return next(new Error(parsed.error));
      }
      sanitizedImages = parsed.data;
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category: category.trim().toLowerCase(),
      images: sanitizedImages,
      stock: numericStock,
      isAvailable,
    });

    return res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/products/:id
 * Admin: updates an existing product.
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    const { name, description, price, category, images, stock, isAvailable } = req.body ?? {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        res.status(400);
        return next(new Error('Product name must be at least 2 characters'));
      }
      product.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string' || !description.trim()) {
        res.status(400);
        return next(new Error('Product description cannot be empty'));
      }
      product.description = description.trim();
    }

    if (category !== undefined) {
      if (typeof category !== 'string' || !category.trim()) {
        res.status(400);
        return next(new Error('Product category cannot be empty'));
      }
      product.category = category.trim().toLowerCase();
    }

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (price === null || price === '' || !isNonNegativeNumber(numericPrice)) {
        res.status(400);
        return next(new Error('Price must be a non-negative number'));
      }
      product.price = numericPrice;
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (stock === null || stock === '' || !isNonNegativeNumber(numericStock)) {
        res.status(400);
        return next(new Error('Stock must be a non-negative number'));
      }
      product.stock = numericStock;
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== 'boolean') {
        res.status(400);
        return next(new Error('isAvailable must be a boolean'));
      }
      product.isAvailable = isAvailable;
    }

    if (images !== undefined) {
      const parsed = parseImagesArray(images);
      if (parsed.error) {
        res.status(400);
        return next(new Error(parsed.error));
      }
      product.images = parsed.data;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/products/:id
 * Admin: deletes a product by ID.
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    if (Array.isArray(product.images) && product.images.length > 0) {
      await Promise.allSettled(
        product.images
          .filter((img) => img.publicId)
          .map((img) => deleteCloudinaryImage(img.publicId))
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/products/:id/images
 * Admin: uploads 1-5 images to Cloudinary and saves them on Product.images.
 * Pass ?replace=true (or body.replace = 'true') to replace existing images.
 */
export const uploadProductImagesHandler = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    return next(new Error('Invalid product ID'));
  }

  if (!Array.isArray(req.files) || req.files.length === 0) {
    res.status(400);
    return next(new Error('Please upload at least one image'));
  }

  const uploadedAssets = [];

  try {
    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    for (const file of req.files) {
      const asset = await uploadImageBuffer(file.buffer);
      uploadedAssets.push(asset);
    }

    const shouldReplace =
      req.query.replace === 'true' || req.body?.replace === 'true' || req.body?.replace === true;

    const oldImages = shouldReplace ? [...product.images] : [];
    product.images = shouldReplace ? uploadedAssets : [...product.images, ...uploadedAssets];
    await product.save();

    if (shouldReplace && oldImages.length > 0) {
      await Promise.allSettled(
        oldImages
          .filter((img) => img.publicId)
          .map((img) => deleteCloudinaryImage(img.publicId))
      );
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    if (uploadedAssets.length > 0) {
      await Promise.allSettled(
        uploadedAssets.map((asset) => deleteCloudinaryImage(asset.publicId))
      );
    }
    res.status(502);
    return next(new Error('Failed to upload product images'));
  }
};

/**
 * DELETE /api/products/:id/images
 * DELETE /api/products/:id/images/:publicId
 * Admin: removes a single image from Cloudinary and Product.images.
 */
export const deleteProductImageHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetPublicId =
      req.params.publicId || req.body?.publicId || req.query?.publicId;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    if (!targetPublicId || typeof targetPublicId !== 'string' || !targetPublicId.trim()) {
      res.status(400);
      return next(new Error('Image publicId is required'));
    }

    const normalizedPublicId = targetPublicId.trim();
    const product = await Product.findById(id);

    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    const imageExists = product.images.some((img) => img.publicId === normalizedPublicId);
    if (!imageExists) {
      res.status(404);
      return next(new Error('Image not found on this product'));
    }

    await deleteCloudinaryImage(normalizedPublicId);
    product.images = product.images.filter((img) => img.publicId !== normalizedPublicId);
    await product.save();

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/products/:id/stock
 * Admin: updates product stock and/or availability.
 */
export const updateProductStock = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const { stock, isAvailable } = req.body ?? {};

    if (stock === undefined && isAvailable === undefined) {
      res.status(400);
      return next(new Error('Provide stock or isAvailable to update'));
    }

    const product = await Product.findById(id);
    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (stock === null || stock === '' || !isNonNegativeNumber(numericStock)) {
        res.status(400);
        return next(new Error('Stock must be a non-negative number'));
      }
      product.stock = numericStock;
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== 'boolean') {
        res.status(400);
        return next(new Error('isAvailable must be a boolean'));
      }
      product.isAvailable = isAvailable;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};
