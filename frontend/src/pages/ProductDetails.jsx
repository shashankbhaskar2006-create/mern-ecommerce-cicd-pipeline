import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams,
    Link
} from "react-router-dom";

import axios from "axios";


const API_URL =
    import.meta.env.VITE_API_URL;


const ProductDetails = () => {

    const {
        id
    } = useParams();

    const navigate =
        useNavigate();


    const [product, setProduct] =
        useState(null);

    const [quantity, setQuantity] =
        useState(1);

    const [loading, setLoading] =
        useState(true);

    const [addingToCart, setAddingToCart] =
        useState(false);

    const [cartMessage, setCartMessage] =
        useState("");

    const [cartAdded, setCartAdded] =
        useState(false);


    useEffect(() => {

        fetchProduct();

    }, [id]);


    const fetchProduct = async () => {

        try {

            const response =
                await axios.get(
                    `${API_URL}/api/products/${id}`
                );

            setProduct(
                response.data.product
            );

        } catch (error) {

            setCartMessage(
                error.response
                    ?.data
                    ?.message ||
                "Failed to load product"
            );

        } finally {

            setLoading(false);

        }

    };


    const handleAddToCart =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                if (!token) {

                    navigate(
                        "/login"
                    );

                    return;

                }


                setAddingToCart(true);

                setCartMessage("");


                await axios.post(
                    `${API_URL}/api/cart`,
                    {
                        productId:
                            product._id,

                        quantity
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


                setCartMessage(
                    "Product added to cart successfully"
                );

                setCartAdded(true);


            } catch (error) {

                if (
                    error.response?.status ===
                    401
                ) {

                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );

                    navigate(
                        "/login"
                    );

                    return;

                }


                setCartMessage(
                    error.response
                        ?.data
                        ?.message ||
                    "Failed to add product to cart"
                );

                setCartAdded(false);


            } finally {

                setAddingToCart(
                    false
                );

            }

        };


    const handleAddToWishlist =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                if (!token) {

                    navigate(
                        "/login"
                    );

                    return;

                }


                await axios.post(
                    `${API_URL}/api/wishlist`,
                    {
                        productId:
                            product._id
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


                setCartMessage(
                    "Product added to wishlist"
                );


            } catch (error) {

                setCartMessage(
                    error.response
                        ?.data
                        ?.message ||
                    "Failed to add to wishlist"
                );

            }

        };


    if (loading) {

        return (

            <div className="page-message">

                Loading product...

            </div>

        );

    }


    if (!product) {

        return (

            <div className="page-message">

                <h2>
                    Product not found
                </h2>

                <Link to="/products">
                    Back to Products
                </Link>

            </div>

        );

    }


    const imageUrl =
        product.image
            ? `${API_URL}${product.image}`
            : "https://via.placeholder.com/500";


    return (

        <div className="product-details-page">

            <div className="product-details">

                {/* LEFT SIDE */}

                <div className="product-details-image">

                    <div className="product-image-box">

                        <img
                            src={imageUrl}
                            alt={product.name}
                        />

                    </div>

                </div>


                {/* RIGHT SIDE */}

                <div className="product-details-info">

                    <p className="product-brand">
                        {product.brand}
                    </p>

                    <h1>
                        {product.name}
                    </h1>


                    <div className="product-rating-box">

                        <span className="rating-badge">
                            ★ {product.ratings}
                        </span>

                        <span className="review-count">
                            {product.numReviews} Reviews
                        </span>

                    </div>


                    <div className="product-detail-price">

                        ₹{product.price}

                    </div>


                    <div className="product-divider" />


                    <div className="product-description">

                        <h3>
                            About this product
                        </h3>

                        <p>
                            {product.description}
                        </p>

                    </div>


                    <div className="product-meta">

                        <div className="meta-item">

                            <span>
                                Category
                            </span>

                            <strong>
                                {product.category}
                            </strong>

                        </div>


                        <div className="meta-item">

                            <span>
                                Availability
                            </span>

                            <strong
                                className={
                                    product.stock > 0
                                        ? "in-stock"
                                        : "out-of-stock"
                                }
                            >
                                {
                                    product.stock > 0
                                        ? `${product.stock} in stock`
                                        : "Out of Stock"
                                }
                            </strong>

                        </div>

                    </div>


                    {
                        product.stock > 0
                            ? (

                                <div className="quantity-section">

                                    <span>
                                        Quantity
                                    </span>

                                    <div className="quantity-control">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity(
                                                    Math.max(
                                                        1,
                                                        quantity - 1
                                                    )
                                                )
                                            }
                                        >
                                            −
                                        </button>

                                        <span>
                                            {quantity}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity(
                                                    Math.min(
                                                        product.stock,
                                                        quantity + 1
                                                    )
                                                )
                                            }
                                        >
                                            +
                                        </button>

                                    </div>

                                </div>

                            )
                            : (

                                <div className="out-of-stock-box">

                                    Currently unavailable

                                </div>

                            )
                    }


                    <div className="product-actions">

                        <button
                            className="add-cart-button"
                            onClick={
                                handleAddToCart
                            }
                            disabled={
                                addingToCart ||
                                product.stock === 0
                            }
                        >

                            {
                                addingToCart
                                    ? "Adding..."
                                    : cartAdded
                                        ? "Added to Cart ✓"
                                        : "Add to Cart"
                            }

                        </button>


                        <button
                            className="wishlist-button"
                            onClick={
                                handleAddToWishlist
                            }
                            type="button"
                        >

                            ♡ Add to Wishlist

                        </button>

                    </div>


                    {cartMessage && (

                        <p className="cart-message">
                            {cartMessage}
                        </p>

                    )}


                    {cartAdded && (

                        <Link
                            to="/cart"
                            className="go-to-cart-button"
                        >
                            Go to Cart →
                        </Link>

                    )}


                    <Link
                        to="/products"
                        className="back-products"
                    >
                        ← Back to Products
                    </Link>

                </div>

            </div>

        </div>

    );

};


export default ProductDetails;