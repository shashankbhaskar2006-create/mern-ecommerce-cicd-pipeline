import User
    from "../models/userModel.js";

import Product
    from "../models/productModel.js";

import Order
    from "../models/orderModel.js";


const getDashboardStats = async (
    req,
    res
) => {

    try {

        const totalUsers =
            await User.countDocuments();


        const totalProducts =
            await Product.countDocuments();


        const totalOrders =
            await Order.countDocuments();


        const revenueResult =
            await Order.aggregate([

                {
                    $match: {

                        orderStatus: {
                            $ne: "Cancelled"
                        }

                    }

                },

                {
                    $group: {

                        _id: null,

                        totalRevenue: {

                            $sum:
                                "$totalAmount"

                        }

                    }

                }

            ]);


        const totalRevenue =
            revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;


        const ordersByStatus =
            await Order.aggregate([

                {
                    $group: {

                        _id:
                            "$orderStatus",

                        count: {

                            $sum: 1

                        }

                    }

                },

                {
                    $sort: {

                        count: -1

                    }

                }

            ]);


        const salesByCategory =
            await Order.aggregate([

                {
                    $match: {

                        orderStatus: {
                            $ne: "Cancelled"
                        }

                    }

                },

                {
                    $unwind:
                        "$orderItems"
                },

                {
                    $lookup: {

                        from:
                            "products",

                        localField:
                            "orderItems.product",

                        foreignField:
                            "_id",

                        as:
                            "productDetails"

                    }

                },

                {
                    $unwind:
                        "$productDetails"
                },

                {
                    $group: {

                        _id:
                            "$productDetails.category",

                        totalSales: {

                            $sum: {

                                $multiply: [

                                    "$orderItems.price",

                                    "$orderItems.quantity"

                                ]

                            }

                        },

                        totalItems: {

                            $sum:
                                "$orderItems.quantity"

                        }

                    }

                },

                {
                    $sort: {

                        totalSales: -1

                    }

                }

            ]);


        const topProducts =
            await Order.aggregate([

                {
                    $match: {

                        orderStatus: {
                            $ne: "Cancelled"
                        }

                    }

                },

                {
                    $unwind:
                        "$orderItems"
                },

                {
                    $group: {

                        _id:
                            "$orderItems.product",

                        productName: {

                            $first:
                                "$orderItems.name"

                        },

                        totalQuantitySold: {

                            $sum:
                                "$orderItems.quantity"

                        },

                        totalSales: {

                            $sum: {

                                $multiply: [

                                    "$orderItems.price",

                                    "$orderItems.quantity"

                                ]

                            }

                        }

                    }

                },

                {
                    $sort: {

                        totalQuantitySold: -1

                    }

                },

                {
                    $limit: 5

                }

            ]);


        res.status(200).json({

            overview: {

                totalUsers,

                totalProducts,

                totalOrders,

                totalRevenue

            },

            ordersByStatus,

            salesByCategory,

            topProducts

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to fetch dashboard statistics",

            error:
                error.message

        });

    }

};


export {
    getDashboardStats
};