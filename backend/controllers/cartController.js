import mongoose from "mongoose";

import Cart
    from "../models/cartModel.js";

import Product
    from "../models/productModel.js";


const addToCart = async (
    req,
    res
) => {

    try {

        const {
            productId,
            quantity = 1
        } = req.body;


        if (
            !productId
        ) {

            return res.status(400).json({

                message:
                    "Product ID is required"

            });

        }


        if (
            !mongoose.Types.ObjectId.isValid(
                productId
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const requestedQuantity =
            Number(quantity);


        if (
            !Number.isInteger(
                requestedQuantity
            ) ||
            requestedQuantity < 1
        ) {

            return res.status(400).json({

                message:
                    "Quantity must be a positive integer"

            });

        }


        const product =
            await Product.findById(
                productId
            );


        if (!product) {

            return res.status(404).json({

                message:
                    "Product not found"

            });

        }


        if (
            product.stock <
            requestedQuantity
        ) {

            return res.status(400).json({

                message:
                    "Insufficient stock"

            });

        }


        let cart =
            await Cart.findOne({

                user:
                    req.user.id

            });


        if (!cart) {

            cart =
                await Cart.create({

                    user:
                        req.user.id,

                    items: [

                        {

                            product:
                                productId,

                            quantity:
                                requestedQuantity

                        }

                    ]

                });

        } else {

            const existingItem =
                cart.items.find(

                    item =>
                        item.product.toString() ===
                        productId

                );


            if (existingItem) {

                const newQuantity =
                    existingItem.quantity +
                    requestedQuantity;


                if (
                    newQuantity >
                    product.stock
                ) {

                    return res.status(400).json({

                        message:
                            "Requested quantity exceeds available stock"

                    });

                }


                existingItem.quantity =
                    newQuantity;

            } else {

                cart.items.push({

                    product:
                        productId,

                    quantity:
                        requestedQuantity

                });

            }


            await cart.save();

        }


        const populatedCart =
            await Cart.findById(
                cart._id
            ).populate(
                "items.product"
            );


        res.status(200).json({

            message:
                "Product added to cart",

            cart:
                populatedCart

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to add product to cart",

            error:
                error.message

        });

    }

};


const getCart = async (
    req,
    res
) => {

    try {

        const cart =
            await Cart.findOne({

                user:
                    req.user.id

            }).populate(
                "items.product"
            );


        if (!cart) {

            return res.status(200).json({

                cart: {

                    items: []

                }

            });

        }


        res.status(200).json({

            cart

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to fetch cart",

            error:
                error.message

        });

    }

};


const updateCartItem = async (
    req,
    res
) => {

    try {

        const {
            productId
        } = req.params;


        const {
            quantity
        } = req.body;


        if (
            !mongoose.Types.ObjectId.isValid(
                productId
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const newQuantity =
            Number(quantity);


        if (
            !Number.isInteger(
                newQuantity
            ) ||
            newQuantity < 1
        ) {

            return res.status(400).json({

                message:
                    "Quantity must be a positive integer"

            });

        }


        const product =
            await Product.findById(
                productId
            );


        if (!product) {

            return res.status(404).json({

                message:
                    "Product not found"

            });

        }


        if (
            newQuantity >
            product.stock
        ) {

            return res.status(400).json({

                message:
                    "Requested quantity exceeds available stock"

            });

        }


        const cart =
            await Cart.findOne({

                user:
                    req.user.id

            });


        if (!cart) {

            return res.status(404).json({

                message:
                    "Cart not found"

            });

        }


        const cartItem =
            cart.items.find(

                item =>
                    item.product.toString() ===
                    productId

            );


        if (!cartItem) {

            return res.status(404).json({

                message:
                    "Product is not in cart"

            });

        }


        cartItem.quantity =
            newQuantity;


        await cart.save();


        const populatedCart =
            await Cart.findById(
                cart._id
            ).populate(
                "items.product"
            );


        res.status(200).json({

            message:
                "Cart item updated",

            cart:
                populatedCart

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to update cart item",

            error:
                error.message

        });

    }

};


const removeFromCart = async (
    req,
    res
) => {

    try {

        const {
            productId
        } = req.params;


        if (
            !mongoose.Types.ObjectId.isValid(
                productId
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const cart =
            await Cart.findOne({

                user:
                    req.user.id

            });


        if (!cart) {

            return res.status(404).json({

                message:
                    "Cart not found"

            });

        }


        const originalLength =
            cart.items.length;


        cart.items =
            cart.items.filter(

                item =>
                    item.product.toString() !==
                    productId

            );


        if (
            cart.items.length ===
            originalLength
        ) {

            return res.status(404).json({

                message:
                    "Product is not in cart"

            });

        }


        await cart.save();


        const populatedCart =
            await Cart.findById(
                cart._id
            ).populate(
                "items.product"
            );


        res.status(200).json({

            message:
                "Product removed from cart",

            cart:
                populatedCart

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to remove product from cart",

            error:
                error.message

        });

    }

};


const clearCart = async (
    req,
    res
) => {

    try {

        const cart =
            await Cart.findOne({

                user:
                    req.user.id

            });


        if (!cart) {

            return res.status(200).json({

                message:
                    "Cart is already empty"

            });

        }


        cart.items = [];


        await cart.save();


        res.status(200).json({

            message:
                "Cart cleared successfully",

            cart

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to clear cart",

            error:
                error.message

        });

    }

};


export {
    addToCart,
    getCart,
    updateCartItem,
    removeFromCart,
    clearCart
};