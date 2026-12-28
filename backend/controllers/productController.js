import mongoose from "mongoose";

import Product
    from "../models/productModel.js";


const createProduct = async (
    req,
    res
) => {

    try {

        const {
            name,
            description,
            price,
            category,
            brand,
            stock
        } = req.body;


        if (
            !name ||
            !description ||
            price === undefined ||
            !category ||
            !brand
        ) {

            return res.status(400).json({

                message:
                    "Required product fields are missing"

            });

        }


        const image =
            req.file
                ? `/uploads/${req.file.filename}`
                : "";


        const product =
            await Product.create({

                name,

                description,

                price,

                category,

                brand,

                image,

                stock

            });


        res.status(201).json({

            message:
                "Product created successfully",

            product

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Product creation failed",

            error:
                error.message

        });

    }

};


const getProducts = async (
    req,
    res
) => {

    try {

        const {
            search,
            category,
            sort,
            page = 1,
            limit = 10
        } = req.query;


        const filter = {};


        if (search) {

            filter.$or = [

                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    brand: {
                        $regex: search,
                        $options: "i"
                    }
                }

            ];

        }


        if (category) {

            filter.category = {

                $regex: category,

                $options: "i"

            };

        }


        let sortOption = {
            createdAt: -1
        };


        if (sort === "price_asc") {

            sortOption = {
                price: 1
            };

        }


        if (sort === "price_desc") {

            sortOption = {
                price: -1
            };

        }


        const pageNumber =
            Math.max(
                Number(page),
                1
            );


        const limitNumber =
            Math.min(
                Math.max(
                    Number(limit),
                    1
                ),
                50
            );


        const skip =
            (pageNumber - 1) *
            limitNumber;


        const products =
            await Product.find(filter)
                .sort(sortOption)
                .skip(skip)
                .limit(limitNumber);


        const totalProducts =
            await Product.countDocuments(
                filter
            );


        const totalPages =
            Math.ceil(
                totalProducts /
                limitNumber
            );


        res.status(200).json({

            products,

            pagination: {

                currentPage:
                    pageNumber,

                totalPages,

                totalProducts,

                productsPerPage:
                    limitNumber

            }

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to fetch products",

            error:
                error.message

        });

    }

};


const getProductById = async (
    req,
    res
) => {

    try {

        const { id } =
            req.params;


        if (
            !mongoose.Types.ObjectId.isValid(
                id
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const product =
            await Product.findById(id);


        if (!product) {

            return res.status(404).json({

                message:
                    "Product not found"

            });

        }


        res.status(200).json({

            product

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Failed to fetch product",

            error:
                error.message

        });

    }

};


const updateProduct = async (
    req,
    res
) => {

    try {

        const { id } =
            req.params;


        if (
            !mongoose.Types.ObjectId.isValid(
                id
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const {
            name,
            description,
            price,
            category,
            brand,
            stock
        } = req.body;


        const updateData = {};


        if (name !== undefined) {

            updateData.name = name;

        }


        if (
            description !== undefined
        ) {

            updateData.description =
                description;

        }


        if (price !== undefined) {

            updateData.price = price;

        }


        if (category !== undefined) {

            updateData.category =
                category;

        }


        if (brand !== undefined) {

            updateData.brand = brand;

        }


        if (stock !== undefined) {

            updateData.stock = stock;

        }


        if (req.file) {

            updateData.image =
                `/uploads/${req.file.filename}`;

        }


        const product =
            await Product.findByIdAndUpdate(

                id,

                updateData,

                {
                    new: true,

                    runValidators: true
                }

            );


        if (!product) {

            return res.status(404).json({

                message:
                    "Product not found"

            });

        }


        res.status(200).json({

            message:
                "Product updated successfully",

            product

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Product update failed",

            error:
                error.message

        });

    }

};


const deleteProduct = async (
    req,
    res
) => {

    try {

        const { id } =
            req.params;


        if (
            !mongoose.Types.ObjectId.isValid(
                id
            )
        ) {

            return res.status(400).json({

                message:
                    "Invalid product ID"

            });

        }


        const product =
            await Product.findByIdAndDelete(
                id
            );


        if (!product) {

            return res.status(404).json({

                message:
                    "Product not found"

            });

        }


        res.status(200).json({

            message:
                "Product deleted successfully"

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Product deletion failed",

            error:
                error.message

        });

    }

};

const advancedProductSearch = async (
    req,
    res
) => {

    try {

        const {
            search,
            category,
            brand,
            minPrice,
            maxPrice,
            sort,
            page = 1,
            limit = 10
        } = req.query;


        const pipeline = [];


        const matchStage = {};


        if (search) {

            matchStage.$or = [

                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    brand: {
                        $regex: search,
                        $options: "i"
                    }
                }

            ];

        }


        if (category) {

            matchStage.category = {

                $regex: category,

                $options: "i"

            };

        }


        if (brand) {

            matchStage.brand = {

                $regex: brand,

                $options: "i"

            };

        }


        if (
            minPrice !== undefined ||
            maxPrice !== undefined
        ) {

            matchStage.price = {};


            if (
                minPrice !== undefined
            ) {

                matchStage.price.$gte =
                    Number(minPrice);

            }


            if (
                maxPrice !== undefined
            ) {

                matchStage.price.$lte =
                    Number(maxPrice);

            }

        }


        if (
            Object.keys(
                matchStage
            ).length > 0
        ) {

            pipeline.push({

                $match:
                    matchStage

            });

        }


        let sortStage = {

            createdAt: -1

        };


        if (
            sort === "price_asc"
        ) {

            sortStage = {

                price: 1

            };

        }


        if (
            sort === "price_desc"
        ) {

            sortStage = {

                price: -1

            };

        }


        if (
            sort === "rating_desc"
        ) {

            sortStage = {

                ratings: -1

            };

        }


        pipeline.push({

            $sort:
                sortStage

        });


        const pageNumber =
            Math.max(
                Number(page),
                1
            );


        const limitNumber =
            Math.min(
                Math.max(
                    Number(limit),
                    1
                ),
                50
            );


        const skip =
            (pageNumber - 1) *
            limitNumber;


        pipeline.push({

            $skip:
                skip

        });


        pipeline.push({

            $limit:
                limitNumber

        });


        pipeline.push({

            $project: {

                name: 1,

                description: 1,

                price: 1,

                category: 1,

                brand: 1,

                image: 1,

                stock: 1,

                ratings: 1,

                numReviews: 1

            }

        });


        const products =
            await Product.aggregate(
                pipeline
            );


        const countPipeline = [];


        if (
            Object.keys(
                matchStage
            ).length > 0
        ) {

            countPipeline.push({

                $match:
                    matchStage

            });

        }


        countPipeline.push({

            $count:
                "total"

        });


        const countResult =
            await Product.aggregate(
                countPipeline
            );


        const totalProducts =
            countResult.length > 0
                ? countResult[0].total
                : 0;


        const totalPages =
            Math.ceil(
                totalProducts /
                limitNumber
            );


        res.status(200).json({

            products,

            pagination: {

                currentPage:
                    pageNumber,

                totalPages,

                totalProducts,

                productsPerPage:
                    limitNumber

            }

        });


    } catch (error) {

        res.status(500).json({

            message:
                "Advanced product search failed",

            error:
                error.message

        });

    }

};


export {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    advancedProductSearch
};