import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import axios
    from "axios";


const API_URL =
    import.meta.env.VITE_API_URL;


const Cart = () => {

    const navigate =
        useNavigate();


    const [
        cart,
        setCart
    ] = useState(null);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState("");


    const fetchCart =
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


                setLoading(true);

                setError("");


                const response =
                    await axios.get(

                        `${API_URL}/api/cart`,

                        {
                            headers: {

                                Authorization:
                                    `Bearer ${token}`

                            }

                        }

                    );


                setCart(
                    response.data.cart
                );


            } catch (error) {

                console.error(
                    error
                );


                if (
                    error.response?.status === 401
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


                setError(
                    error.response?.data?.message ||
                    "Failed to load cart"
                );

            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchCart();

    }, []);


    const updateQuantity =
        async (
            productId,
            quantity
        ) => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.put(

                    `${API_URL}/api/cart/${productId}`,

                    {
                        quantity
                    },

                    {
                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                fetchCart();


            } catch (error) {

                console.error(
                    error
                );


                alert(

                    error.response?.data?.message ||
                    "Failed to update cart"

                );

            }

        };


    const removeItem =
        async (
            productId
        ) => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.delete(

                    `${API_URL}/api/cart/${productId}`,

                    {
                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                fetchCart();


            } catch (error) {

                console.error(
                    error
                );


                alert(

                    error.response?.data?.message ||
                    "Failed to remove item"

                );

            }

        };


    const clearCart =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.delete(

                    `${API_URL}/api/cart`,

                    {
                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                fetchCart();


            } catch (error) {

                console.error(
                    error
                );


                alert(
                    "Failed to clear cart"
                );

            }

        };


    const calculateTotal =
        () => {

            if (
                !cart ||
                !cart.items
            ) {

                return 0;

            }


            return cart.items.reduce(

                (
                    total,
                    item
                ) => {

                    return (
                        total +
                        (
                            item.product.price *
                            item.quantity
                        )
                    );

                },

                0

            );

        };


    if (loading) {

        return (

            <div className="page">

                <h1>
                    Shopping Cart
                </h1>

                <p>
                    Loading cart...
                </p>

            </div>

        );

    }


    if (error) {

        return (

            <div className="page">

                <h1>
                    Shopping Cart
                </h1>

                <p>
                    {error}
                </p>

            </div>

        );

    }


    const items =
        cart?.items || [];


    if (
        items.length === 0
    ) {

        return (

            <div className="page">

                <h1>
                    Shopping Cart
                </h1>

                <p>
                    Your cart is empty.
                </p>


                <Link
                    to="/products"
                >
                    Continue Shopping
                </Link>

            </div>

        );

    }


    return (

        <div className="page">

            <h1>
                Shopping Cart
            </h1>


            <div className="cart-container">

                <div className="cart-items">

                    {
                        items.map(
                            item => (

                                <div
                                    className="cart-item"
                                    key={
                                        item.product._id
                                    }
                                >

                                    <img
                                        src={
                                            item.product.image
                                                ? `${API_URL}${item.product.image}`
                                                : "https://via.placeholder.com/150"
                                        }
                                        alt={
                                            item.product.name
                                        }
                                    />


                                    <div className="cart-item-info">

                                        <h3>

                                            {
                                                item.product.name
                                            }

                                        </h3>


                                        <p>

                                            ₹{
                                                item.product.price
                                            }

                                        </p>


                                        <div className="cart-quantity">

                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.product._id,
                                                        item.quantity - 1
                                                    )
                                                }
                                                disabled={
                                                    item.quantity === 1
                                                }
                                            >
                                                -
                                            </button>


                                            <span>

                                                {
                                                    item.quantity
                                                }

                                            </span>


                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.product._id,
                                                        item.quantity + 1
                                                    )
                                                }
                                                disabled={
                                                    item.quantity >=
                                                    item.product.stock
                                                }
                                            >
                                                +
                                            </button>

                                        </div>


                                        <button
                                            className="remove-button"
                                            onClick={() =>
                                                removeItem(
                                                    item.product._id
                                                )
                                            }
                                        >
                                            Remove
                                        </button>

                                    </div>

                                </div>

                            )
                        )
                    }

                </div>


                <div className="cart-summary">

                    <h2>
                        Cart Summary
                    </h2>


                    <p>

                        Total Items:
                        {" "}
                        {
                            items.reduce(
                                (
                                    total,
                                    item
                                ) =>
                                    total +
                                    item.quantity,
                                0
                            )
                        }

                    </p>


                    <h3>

                        Total:
                        {" "}
                        ₹{
                            calculateTotal()
                        }

                    </h3>


                    <button
                        className="clear-cart-button"
                        onClick={
                            clearCart
                        }
                    >
                        Clear Cart
                    </button>


                    <Link
                        to="/checkout"
                        className="checkout-button"
                    >
                        Proceed to Checkout
                    </Link>

                </div>

            </div>

        </div>

    );

};


export default Cart;
