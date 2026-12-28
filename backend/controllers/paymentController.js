import crypto from "crypto";

import Razorpay
    from "razorpay";

import mongoose
    from "mongoose";

import Order
    from "../models/orderModel.js";








    
const razorpay =
    new Razorpay({

        key_id:
            process.env.RAZORPAY_KEY_ID,

        key_secret:
            process.env.RAZORPAY_KEY_SECRET

    });


const createRazorpayOrder = async (
    req,
    res
) => {

    try {

        const {
            orderId
        } = req.body;


        if (!orderId) {

            return res.status(400).json({

                message:
                    "Order ID is required"

            });

        }


        if (
            !mongoose.Types.ObjectId.isValid(
                orderId
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid order ID"

            });

        }


        const order =
            await Order.findById(
                orderId
            );


        if (!order) {

            return res.status(404).json({

                message:
                    "Order not found"

            });

        }


        if (
            order.user.toString() !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "Access denied"

            });

        }


        if (
            order.paymentMethod !==
            "ONLINE"
        ) {

            return res.status(400).json({

                message:
                    "This order does not require online payment"

            });

        }


        if (
            order.paymentStatus ===
            "Paid"
        ) {

            return res.status(400).json({

                message:
                    "Order is already paid"

            });

        }


        const razorpayOrder =
            await razorpay.orders.create({

                amount:
                    Math.round(
                        order.totalAmount * 100
                    ),

                currency:
                    "INR",

                receipt:
                    order._id.toString(),

                notes: {

                    orderId:
                        order._id.toString(),

                    userId:
                        req.user.id

                }

            });


        order.paymentId =
            razorpayOrder.id;


        await order.save();


        res.status(201).json({

            message:
                "Razorpay order created",

            razorpayOrder: {

                id:
                    razorpayOrder.id,

                amount:
                    razorpayOrder.amount,

                currency:
                    razorpayOrder.currency,

                receipt:
                    razorpayOrder.receipt

            },

            key:
                process.env.RAZORPAY_KEY_ID

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to create Razorpay order",

            error:
                error.message

        });

    }

};


const verifyPayment = async (
    req,
    res
) => {

    try {

        const {

            orderId,

            razorpay_order_id,

            razorpay_payment_id,

            razorpay_signature

        } = req.body;


        if (
            !orderId ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {

            return res.status(400).json({

                message:
                    "Payment verification data is incomplete"

            });

        }


        if (
            !mongoose.Types.ObjectId.isValid(
                orderId
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid order ID"

            });

        }


        const order =
            await Order.findById(
                orderId
            );


        if (!order) {

            return res.status(404).json({

                message:
                    "Order not found"

            });

        }


        if (
            order.user.toString() !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "Access denied"

            });

        }


        const generatedSignature =
            crypto
                .createHmac(
                    "sha256",
                    process.env.RAZORPAY_KEY_SECRET
                )
                .update(

                    `${razorpay_order_id}|${razorpay_payment_id}`

                )
                .digest(
                    "hex"
                );


        if (
            generatedSignature !==
            razorpay_signature
        ) {

            return res.status(400).json({

                message:
                    "Invalid payment signature"

            });

        }


        if (
            order.paymentId &&
            order.paymentId !==
                razorpay_order_id
        ) {

            return res.status(400).json({

                message:
                    "Payment order mismatch"

            });

        }


        order.paymentId =
            razorpay_payment_id;


        order.paymentStatus =
            "Paid";


        order.paidAt =
            new Date();


        await order.save();


        res.status(200).json({

            message:
                "Payment verified successfully",

            order

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Payment verification failed",

            error:
                error.message

        });

    }

};



const handleWebhook = async (
    req,
    res
) => {

    try {

        const signature =
            req.headers[
                "x-razorpay-signature"
            ];


        if (!signature) {

            return res.status(400).json({

                message:
                    "Webhook signature missing"

            });

        }


        const expectedSignature =
            crypto
                .createHmac(
                    "sha256",
                    process.env
                        .RAZORPAY_WEBHOOK_SECRET
                )
                .update(
                    req.body
                )
                .digest(
                    "hex"
                );


        if (
            expectedSignature !==
            signature
        ) {

            return res.status(400).json({

                message:
                    "Invalid webhook signature"

            });

        }


        const event =
            JSON.parse(
                req.body.toString()
            );


        if (
            event.event ===
            "order.paid"
        ) {

            const paymentEntity =
                event.payload
                    ?.payment
                    ?.entity;


            const orderEntity =
                event.payload
                    ?.order
                    ?.entity;


            if (
                paymentEntity &&
                orderEntity
            ) {

                const orderId =
                    orderEntity.receipt;


                const order =
                    await Order.findById(
                        orderId
                    );


                if (order) {

                    order.paymentId =
                        paymentEntity.id;


                    order.paymentStatus =
                        "Paid";


                    order.paidAt =
                        new Date();


                    await order.save();

                }

            }

        }


        res.status(200).json({

            received: true

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Webhook processing failed"

        });

    }

};



export {

    createRazorpayOrder,

    verifyPayment,

    handleWebhook

};