import express from "express";

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    advancedProductSearch
} from "../controllers/productController.js";

import authMiddleware
    from "../middleware/authMiddleware.js";

import roleMiddleware
    from "../middleware/roleMiddleware.js";

import upload
    from "../middleware/uploadMiddleware.js";


const router =
    express.Router();


router.get(
    "/",
    getProducts
);

router.get(
    "/advanced",
    advancedProductSearch
);
router.get(
    "/:id",
    getProductById
);


router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    upload.single("image"),
    createProduct
);


router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    upload.single("image"),
    updateProduct
);


router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteProduct
);


export default router;