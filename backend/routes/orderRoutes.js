import express from "express";

import {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus
} from "../controllers/orderController.js";

import authMiddleware
    from "../middleware/authMiddleware.js";

import roleMiddleware
    from "../middleware/roleMiddleware.js";


const router =
    express.Router();


router.post(
    "/",
    authMiddleware,
    createOrder
);


router.get(
    "/",
    authMiddleware,
    getMyOrders
);


router.get(
    "/admin/all",
    authMiddleware,
    roleMiddleware("admin"),
    getAllOrders
);


router.put(
    "/:id/status",
    authMiddleware,
    roleMiddleware("admin"),
    updateOrderStatus
);


router.get(
    "/:id",
    authMiddleware,
    getOrderById
);


export default router;