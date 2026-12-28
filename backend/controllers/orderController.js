import mongoose from "mongoose";

import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";


const createOrder = async (req, res) => {

    try {

        const {
            shippingAddress,
            paymentMethod
        } = req.body;


        console.log("========== CREATE ORDER ==========");
        console.log("User ID:", req.user?.id);
        console.log("Payment Method:", paymentMethod);
        console.log("Shipping Address:", shippingAddress);


        // --------------------------------
        // Check logged-in user
        // --------------------------------

        if (!req.user?.id) {

            return res.status(401).json({
                message: "User authentication required"
            });

        }


        // --------------------------------
        // Validate shipping address
        // --------------------------------

        if (
            !shippingAddress?.fullName ||
            !shippingAddress?.address ||
            !shippingAddress?.city ||
            !shippingAddress?.state ||
            !shippingAddress?.postalCode ||
            !shippingAddress?.country
        ) {

            return res.status(400).json({
                message: "Complete shipping address is required"
            });

        }


        // --------------------------------
        // Validate payment method
        // --------------------------------

        if (
            ![
                "COD",
                "ONLINE"
            ].includes(paymentMethod)
        ) {

            return res.status(400).json({
                message: "Invalid payment method"
            });

        }


        // --------------------------------
        // Find user's cart
        // --------------------------------

        const cart = await Cart.findOne({
            user: req.user.id
        })
            .populate("items.product");


        console.log(
            "Cart found:",
            !!cart
        );


        if (
            !cart ||
            !cart.items ||
            cart.items.length === 0
        ) {

            return res.status(400).json({
                message: "Cart is empty"
            });

        }


        // --------------------------------
        // Calculate total
        // --------------------------------

        let totalAmount = 0;

        const orderItems = [];


        for (
            const item of cart.items
        ) {

            const product = item.product;


            console.log(
                "Processing product:",
                product?._id,
                product?.name
            );


            // Product deleted
            if (!product) {

                throw new Error(
                    "Product no longer exists"
                );

            }


            // Check quantity
            if (
                !item.quantity ||
                item.quantity <= 0
            ) {

                throw new Error(
                    `Invalid quantity for ${product.name}`
                );

            }


            // Check price
            if (
                typeof product.price !== "number"
            ) {

                throw new Error(
                    `Invalid price for ${product.name}`
                );

            }


            // Check stock
            if (
                product.stock < item.quantity
            ) {

                throw new Error(
                    `${product.name} has insufficient stock`
                );

            }


            // Calculate total
            totalAmount +=
                product.price *
                item.quantity;


            // Create order item
            orderItems.push({

                product:
                    product._id,

                name:
                    product.name,

                image:
                    product.image,

                price:
                    product.price,

                quantity:
                    item.quantity

            });

        }


        console.log(
            "Order total:",
            totalAmount
        );

        console.log(
            "Order items:",
            orderItems
        );


        // --------------------------------
        // Create order
        // --------------------------------

        const order =
            await Order.create({

                user:
                    req.user.id,

                orderItems:
                    orderItems,

                shippingAddress:
                    shippingAddress,

                totalAmount:
                    totalAmount,

                paymentMethod:
                    paymentMethod,

                paymentStatus:
                    "Pending",

                orderStatus:
                    "Pending"

            });


        console.log(
            "Order created:",
            order._id
        );


        // --------------------------------
        // Decrease product stock
        // --------------------------------

        for (
            const item of cart.items
        ) {

            const updatedProduct =
                await Product.findOneAndUpdate(

                    {
                        _id:
                            item.product._id,

                        stock: {
                            $gte:
                                item.quantity
                        }
                    },

                    {
                        $inc: {
                            stock:
                                -item.quantity
                        }
                    },

                    {
                        new: true
                    }

                );


            if (!updatedProduct) {

                // Remove order if stock changed
                // before stock could be updated.

                await Order.findByIdAndDelete(
                    order._id
                );

                throw new Error(
                    "Stock changed. Please try again."
                );

            }

        }


        // --------------------------------
        // Empty cart
        // --------------------------------

        cart.items = [];


        await cart.save();


        // --------------------------------
        // Success
        // --------------------------------

        console.log(
            "Order created successfully"
        );

        console.log(
            "================================"
        );


        return res.status(201).json({

            message:
                "Order created successfully",

            order

        });

    } catch (error) {


        console.error(
            "========== CREATE ORDER ERROR =========="
        );

        console.error(
            error
        );

        console.error(
            "Error message:",
            error.message
        );

        console.error(
            "Error name:",
            error.name
        );

        console.error(
            "========================================"
        );


        return res.status(500).json({

            message:
                "Failed to create order",

            error:
                error.message

        });

    }

};



const getMyOrders = async (
    req,
    res
) => {

    try {

        const orders =
            await Order.find({
                user:
                    req.user.id
            })
            .populate(
                "orderItems.product"
            )
            .sort({
                createdAt: -1
            });


        return res.status(200).json({

            orders

        });

    } catch (error) {

        console.error(
            "GET MY ORDERS ERROR:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to fetch orders",

            error:
                error.message

        });

    }

};



const getOrderById = async (
    req,
    res
) => {

    try {

        const {
            id
        } = req.params;


        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {

            return res.status(400).json({

                message:
                    "Invalid order ID"

            });

        }


        const order =
            await Order.findById(id)
            .populate(
                "orderItems.product"
            )
            .populate(
                "user",
                "name email"
            );


        if (!order) {

            return res.status(404).json({

                message:
                    "Order not found"

            });

        }


        if (
            !order.user ||
            order.user._id.toString() !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You cannot access this order"

            });

        }


        return res.status(200).json({

            order

        });

    } catch (error) {

        console.error(
            "GET ORDER ERROR:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to fetch order",

            error:
                error.message

        });

    }

};



const getAllOrders = async (
    req,
    res
) => {

    try {

        const orders =
            await Order.find()
            .populate(
                "user",
                "name email"
            )
            .populate(
                "orderItems.product"
            )
            .sort({
                createdAt: -1
            });


        return res.status(200).json({

            orders

        });

    } catch (error) {

        console.error(
            "GET ALL ORDERS ERROR:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to fetch all orders",

            error:
                error.message

        });

    }

};



const updateOrderStatus = async (
    req,
    res
) => {

    try {

        const {
            id
        } = req.params;

        const {
            status
        } = req.body;


        const allowedStatuses = [

            "Pending",

            "Processing",

            "Shipped",

            "Delivered",

            "Cancelled"

        ];


        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {

            return res.status(400).json({

                message:
                    "Invalid order ID"

            });

        }


        if (
            !allowedStatuses.includes(status)
        ) {

            return res.status(400).json({

                message:
                    "Invalid order status"

            });

        }


        const order =
            await Order.findByIdAndUpdate(

                id,

                {
                    orderStatus:
                        status
                },

                {
                    new: true,

                    runValidators: true
                }

            );


        if (!order) {

            return res.status(404).json({

                message:
                    "Order not found"

            });

        }


        return res.status(200).json({

            message:
                "Order status updated successfully",

            order

        });

    } catch (error) {

        console.error(
            "UPDATE ORDER STATUS ERROR:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to update order status",

            error:
                error.message

        });

    }

};



export {

    createOrder,

    getMyOrders,

    getOrderById,

    getAllOrders,

    updateOrderStatus

};
