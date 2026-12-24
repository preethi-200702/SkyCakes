import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';

/**
 * GET /api/admin/stats
 * Admin: computes real-time bakery statistics directly from MongoDB.
 * Revenue sums totalAmount for non-cancelled orders with paymentStatus === 'paid'.
 */
export const getAdminStats = async (_req, res, next) => {
  try {
    const [
      totalProducts,
      availableProducts,
      totalOrders,
      pendingOrders,
      totalCustomers,
      revenueResult,
      recentOrders,
      lowStockProducts,
      categories,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isAvailable: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'pending' }),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        {
          $match: {
            paymentStatus: 'paid',
            orderStatus: { $ne: 'cancelled' },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
      ]),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1, updatedAt: -1 })
        .limit(6),
      Product.distinct('category'),
    ]);

    const revenue = Number((revenueResult[0]?.totalRevenue || 0).toFixed(2));

    return res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        availableProducts,
        totalOrders,
        pendingOrders,
        totalCustomers,
        revenue,
      },
      recentOrders,
      lowStockProducts,
      categories: categories.sort(),
    });
  } catch (error) {
    return next(error);
  }
};
