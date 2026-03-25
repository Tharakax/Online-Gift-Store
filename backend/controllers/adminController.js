const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const User = require('../models/userModel');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
// Aggregates statistics for the admin dashboard, including total orders, products, users, and sales performance.
const getDashboardStats = async (req, res) => {
    try {
        // 1. Basic Counts
        const totalOrders = await Order.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments({ role: 'customer' });

        // 2. Total Sales
        const salesData = await Order.aggregate([
            { $match: { status: { $ne: 'Cancelled' } } },
            { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } }
        ]);
        const totalSales = salesData.length > 0 ? salesData[0].totalSales : 0;

        // 4. Sales overview (All Products)
        const allProductSales = await Order.aggregate([
            { $unwind: '$orderItems' },
            {
                $group: {
                    _id: '$orderItems.name',
                    totalSold: { $sum: '$orderItems.quantity' }
                }
            }
        ]);

        const salesMap = {};
        allProductSales.forEach(s => { salesMap[s._id] = s.totalSold; });

        // Get all products and merge with sales data
        const allProducts = await Product.find({});
        const productPerformance = allProducts.map(p => ({
            name: p.name,
            totalSold: salesMap[p.name] || 0,
            image: p.images?.[0] || null
        }));

        const topProducts = [...productPerformance]
            .sort((a, b) => b.totalSold - a.totalSold)
            .slice(0, 5);

        const leastProducts = [...productPerformance]
            .sort((a, b) => a.totalSold - b.totalSold)
            .slice(0, 5);

        res.status(200).json({
            success: true,
            data: {
                totalSales,
                totalOrders,
                totalProducts,
                totalUsers,
                topProducts,
                leastProducts
            }
        });

    } catch (error) {
        console.error("Stats Error: ", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getDashboardStats
};
