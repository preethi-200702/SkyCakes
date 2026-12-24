import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

const ALLOWED_PAYMENT_METHODS = [
  'cod',
  'upi',
  'credit_card',
  'debit_card',
  'net_banking',
  'card',
  'online',
];
const DEMO_ONLINE_METHODS = new Set(['upi', 'credit_card', 'debit_card', 'net_banking', 'card', 'online']);
const ALLOWED_ORDER_STATUSES = [
  'pending',
  'confirmed',
  'baking',
  'out_for_delivery',
  'delivered',
  'cancelled',
];
const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const generateDemoTransactionRef = () =>
  `DEMO-SKY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

const validateDeliveryAddress = (address) => {
  if (!address || typeof address !== 'object') {
    return 'Delivery address is required';
  }

  const requiredFields = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode'];
  for (const field of requiredFields) {
    if (typeof address[field] !== 'string' || !address[field].trim()) {
      return `Delivery address ${field} is required`;
    }
  }
  return null;
};

/**
 * POST /api/orders
 * Customer: places an order from their cart using a MongoDB transaction.
 * Computes all prices and totals server-side and atomically decrements product stock.
 * Never stores card numbers, CVV, UPI IDs, or bank credentials.
 */
export const createOrder = async (req, res, next) => {
  const { deliveryAddress, paymentMethod = 'cod', demoPaymentOutcome } = req.body ?? {};

  const addressError = validateDeliveryAddress(deliveryAddress);
  if (addressError) {
    res.status(400);
    return next(new Error(addressError));
  }

  if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
    res.status(400);
    return next(new Error('Unsupported payment method'));
  }

  const isDemoOnline = DEMO_ONLINE_METHODS.has(paymentMethod);
  if (isDemoOnline && demoPaymentOutcome !== 'success') {
    res.status(400);
    return next(new Error('Demo online payment was not completed'));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const cart = await Cart.findOne({ user: req.user._id }).session(session);
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isAvailable: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true, session }
      );

      if (!updatedProduct) {
        res.status(400);
        throw new Error('One or more items in your cart are unavailable or out of stock');
      }

      const lineTotal = updatedProduct.price * item.quantity;
      totalAmount += lineTotal;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        price: updatedProduct.price,
        quantity: item.quantity,
      });
    }

    const resolvedPaymentStatus = isDemoOnline ? 'paid' : 'pending';
    const resolvedTransactionRef = isDemoOnline ? generateDemoTransactionRef() : '';

    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          items: orderItems,
          totalAmount: Number(totalAmount.toFixed(2)),
          deliveryAddress: {
            fullName: deliveryAddress.fullName.trim(),
            phone: deliveryAddress.phone.trim(),
            street: deliveryAddress.street.trim(),
            city: deliveryAddress.city.trim(),
            state: deliveryAddress.state.trim(),
            postalCode: deliveryAddress.postalCode.trim(),
          },
          paymentMethod,
          paymentStatus: resolvedPaymentStatus,
          transactionReference: resolvedTransactionRef,
          orderStatus: 'pending',
        },
      ],
      { session }
    );

    cart.items = [];
    await cart.save({ session });

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    await session.abortTransaction();
    return next(error);
  } finally {
    session.endSession();
  }
};

/**
 * GET /api/orders/my
 * Customer: returns the logged-in customer's order history.
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders/:id
 * Customer (owner) or Admin: retrieves a single order's details.
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid order ID'));
    }

    const order = await Order.findById(id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      return next(new Error('Forbidden: you do not have access to this order'));
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders
 * Admin: lists all orders with optional status filter and pagination.
 */
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (typeof status === 'string' && status.trim()) {
      if (!ALLOWED_ORDER_STATUSES.includes(status.trim())) {
        res.status(400);
        return next(new Error('Invalid order status filter'));
      }
      filter.orderStatus = status.trim();
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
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
 * PATCH /api/orders/:id/status
 * Admin: updates an order's fulfillment status.
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid order ID'));
    }

    if (!ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
      res.status(400);
      return next(new Error('Invalid order status'));
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/orders/:id/payment
 * Admin: updates an order's payment status.
 */
export const updateOrderPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      return next(new Error('Invalid order ID'));
    }

    if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
      res.status(400);
      return next(new Error('Invalid payment status'));
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
};
