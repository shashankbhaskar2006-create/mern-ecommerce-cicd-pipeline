import express from "express";

import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

import authMiddleware
    from "../middleware/authMiddleware.js";

import roleMiddleware
    from "../middleware/roleMiddleware.js";


const router =
    express.Router();


router.post(
    "/register",
    registerUser
);


router.post(
    "/login",
    loginUser
);


router.get(
    "/profile",
    authMiddleware,
    (req, res) => {

        res.status(200).json({

            message:
                "Protected profile accessed successfully",

            user:
                req.user

        });

    }
);


router.get(
    "/admin-test",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {

        res.status(200).json({

            message:
                "Admin route accessed successfully",

            user:
                req.user

        });

    }
);


export default router;