import mongoose from "mongoose";

import Wishlist
    from "../models/wishlistModel.js";

import Product
    from "../models/productModel.js";


const addToWishlist = async (
    req,
    res
) => {

    try {

        const {
            productId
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


        let wishlist =
            await Wishlist.findOne({

                user:
                    req.user.id

            });


        if (!wishlist) {

            wishlist =
                await Wishlist.create({

                    user:
                        req.user.id,

                    products: [

                        productId

                    ]

                });

        } else {

            const alreadyExists =
                wishlist.products.some(

                    product =>
                        product.toString() ===
                        productId

                );


            if (
                alreadyExists
            ) {

                return res.status(400).json({

                    message:
                        "Product already exists in wishlist"

                });

            }


            wishlist.products.push(
                productId
            );


            await wishlist.save();

        }


        const populatedWishlist =
            await Wishlist.findById(
                wishlist._id
            ).populate(
                "products"
            );


        res.status(200).json({

            message:
                "Product added to wishlist",

            wishlist:
                populatedWishlist

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to add product to wishlist",

            error:
                error.message

        });

    }

};


const getWishlist = async (
    req,
    res
) => {

    try {

        const wishlist =
            await Wishlist.findOne({

                user:
                    req.user.id

            }).populate(
                "products"
            );


        if (!wishlist) {

            return res.status(200).json({

                wishlist: {

                    products: []

                }

            });

        }


        res.status(200).json({

            wishlist

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to fetch wishlist",

            error:
                error.message

        });

    }

};


const removeFromWishlist = async (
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


        const wishlist =
            await Wishlist.findOne({

                user:
                    req.user.id

            });


        if (!wishlist) {

            return res.status(404).json({

                message:
                    "Wishlist not found"

            });

        }


        const originalLength =
            wishlist.products.length;


        wishlist.products =
            wishlist.products.filter(

                product =>
                    product.toString() !==
                    productId

            );


        if (
            wishlist.products.length ===
            originalLength
        ) {

            return res.status(404).json({

                message:
                    "Product is not in wishlist"

            });

        }


        await wishlist.save();


        const populatedWishlist =
            await Wishlist.findById(
                wishlist._id
            ).populate(
                "products"
            );


        res.status(200).json({

            message:
                "Product removed from wishlist",

            wishlist:
                populatedWishlist

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to remove product from wishlist",

            error:
                error.message

        });

    }

};


const clearWishlist = async (
    req,
    res
) => {

    try {

        const wishlist =
            await Wishlist.findOne({

                user:
                    req.user.id

            });


        if (!wishlist) {

            return res.status(200).json({

                message:
                    "Wishlist is already empty"

            });

        }


        wishlist.products = [];


        await wishlist.save();


        res.status(200).json({

            message:
                "Wishlist cleared successfully",

            wishlist

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to clear wishlist",

            error:
                error.message

        });

    }

};


export {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    clearWishlist
};