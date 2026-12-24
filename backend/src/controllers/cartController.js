import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';

const parsePositiveInt = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 ? num : null;
};

const formatCartResponse = async (cart) => {
  if (!cart) {
    return { items: [], totalAmount: 0, itemCount: 0 };
  }

  await cart.populate('items.product', 'name price images stock isAvailable category');

  let totalAmount = 0;
  let itemCount = 0;
  const items = [];

  for (const entry of cart.items) {
    if (!entry.product) continue;

    const unitPrice = entry.product.price;
    const subtotal = Number((unitPrice * entry.quantity).toFixed(2));
    totalAmount += subtotal;
    itemCount += entry.quantity;

    items.push({
      product: {
        id: entry.product._id,
        name: entry.product.name,
        price: unitPrice,
        images: entry.product.images,
        stock: entry.product.stock,
        isAvailable: entry.product.isAvailable,
        category: entry.product.category,
      },
      quantity: entry.quantity,
      subtotal,
    });
  }

  return {
    id: cart._id,
    items,
    totalAmount: Number(totalAmount.toFixed(2)),
    itemCount,
  };
};

/**
 * GET /api/cart
 * Returns the authenticated customer's cart with live product prices from MongoDB.
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    const formatted = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      cart: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/cart/items
 * Adds a product to the authenticated customer's cart after checking availability and stock.
 */
export const addCartItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body ?? {};

    if (!mongoose.isValidObjectId(productId)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const parsedQty = parsePositiveInt(quantity);
    if (!parsedQty) {
      res.status(400);
      return next(new Error('Quantity must be a positive integer'));
    }

    const product = await Product.findById(productId);
    if (!product || !product.isAvailable) {
      res.status(404);
      return next(new Error('Product is not available'));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === product._id.toString()
    );
    const nextQty = existingItem ? existingItem.quantity + parsedQty : parsedQty;

    if (nextQty > product.stock) {
      res.status(400);
      return next(new Error(`Only ${product.stock} unit(s) available in stock`));
    }

    if (existingItem) {
      existingItem.quantity = nextQty;
    } else {
      cart.items.push({ product: product._id, quantity: nextQty });
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      cart: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/cart/items/:productId
 * Updates the quantity of an existing cart item after checking stock.
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body ?? {};

    if (!mongoose.isValidObjectId(productId)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const parsedQty = parsePositiveInt(quantity);
    if (!parsedQty) {
      res.status(400);
      return next(new Error('Quantity must be a positive integer'));
    }

    const product = await Product.findById(productId);
    if (!product || !product.isAvailable) {
      res.status(404);
      return next(new Error('Product is not available'));
    }

    if (parsedQty > product.stock) {
      res.status(400);
      return next(new Error(`Only ${product.stock} unit(s) available in stock`));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart item not found'));
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );
    if (!existingItem) {
      res.status(404);
      return next(new Error('Cart item not found'));
    }

    existingItem.quantity = parsedQty;
    await cart.save();
    const formatted = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      cart: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/cart/items/:productId
 * Removes a product from the customer's cart.
 */
export const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      res.status(400);
      return next(new Error('Invalid product ID'));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);

    if (cart.items.length === initialLength) {
      res.status(404);
      return next(new Error('Cart item not found'));
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      cart: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/cart
 * Clears all items from the customer's cart.
 */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      cart: { items: [], totalAmount: 0, itemCount: 0 },
    });
  } catch (error) {
    return next(error);
  }
};
