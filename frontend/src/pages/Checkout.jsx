import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import axios from "axios";


const API_URL =
    import.meta.env.VITE_API_URL;


const Checkout = () => {

    const navigate =
        useNavigate();


    const token =
        localStorage.getItem(
            "token"
        );


    const user =
        JSON.parse(
            localStorage.getItem(
                "user"
            ) || "null"
        );


    const [
        cart,
        setCart
    ] = useState(null);


    const [
        form,
        setForm
    ] = useState({

        fullName: "",
        address: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India"

    });


    const [
        paymentMethod,
        setPaymentMethod
    ] = useState("COD");


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        placingOrder,
        setPlacingOrder
    ] = useState(false);


    const [
        error,
        setError
    ] = useState("");


    useEffect(() => {

        if (!token) {

            navigate("/login");

            return;

        }


        fetchCart();

    }, []);


    const fetchCart =
        async () => {

            try {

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
                    "Cart error:",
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

                    navigate("/login");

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


    const handleChange =
        (event) => {

            const {
                name,
                value
            } = event.target;


            setForm({

                ...form,

                [name]:
                    value

            });

        };


    const handlePaymentMethodChange =
        (method) => {

            setPaymentMethod(
                method
            );

            setError("");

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


    const createOrder =
        async () => {

            const response =
                await axios.post(

                    `${API_URL}/api/orders`,

                    {

                        shippingAddress:
                            form,

                        paymentMethod:
                            paymentMethod

                    },

                    {

                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


            return response.data.order;

        };


    const handleOnlinePayment =
        async (
            order
        ) => {

            if (
                !window.Razorpay
            ) {

                throw new Error(

                    "Razorpay checkout failed to load. Please check index.html."

                );

            }


            const response =
                await axios.post(

                    `${API_URL}/api/payments/create-order`,

                    {

                        orderId:
                            order._id

                    },

                    {

                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


            const razorpayOrder =
                response.data;


            const options = {

                key:
                    razorpayOrder.key,

                amount:
                    razorpayOrder.amount,

                currency:
                    razorpayOrder.currency,

                name:
                    "E-Commerce Platform",

                description:
                    "Order Payment",

                order_id:
                    razorpayOrder.id,


                prefill: {

                    name:
                        form.fullName,

                    email:
                        user?.email || ""

                },


                theme: {

                    color:
                        "#111111"

                },


                handler:
                    async (
                        paymentResponse
                    ) => {

                        try {

                            setError("");


                            await axios.post(

                                `${API_URL}/api/payments/verify`,

                                {

                                    orderId:
                                        order._id,

                                    razorpay_order_id:
                                        paymentResponse
                                            .razorpay_order_id,

                                    razorpay_payment_id:
                                        paymentResponse
                                            .razorpay_payment_id,

                                    razorpay_signature:
                                        paymentResponse
                                            .razorpay_signature

                                },

                                {

                                    headers: {

                                        Authorization:
                                            `Bearer ${token}`

                                    }

                                }

                            );


                            navigate(
                                "/orders"
                            );


                        } catch (
                            error
                        ) {

                            console.error(
                                "Payment verification error:",
                                error
                            );


                            setError(

                                error.response
                                    ?.data
                                    ?.message ||

                                "Payment verification failed"

                            );


                            setPlacingOrder(
                                false
                            );

                        }

                    }

            };


            const razorpay =
                new window.Razorpay(
                    options
                );


            razorpay.on(

                "payment.failed",

                (paymentError) => {

                    console.error(
                        "Payment failed:",
                        paymentError
                    );


                    setError(

                        "Payment failed. Please try again."

                    );


                    setPlacingOrder(
                        false
                    );

                }

            );


            razorpay.open();

        };


    const handlePlaceOrder =
        async (
            event
        ) => {

            event.preventDefault();


            setError("");


            if (
                !cart ||
                !cart.items ||
                cart.items.length === 0
            ) {

                setError(
                    "Your cart is empty"
                );

                return;

            }


            setPlacingOrder(
                true
            );


            try {

                const order =
                    await createOrder();


                console.log(
                    "Order created:",
                    order
                );


                if (
                    paymentMethod === "COD"
                ) {

                    navigate(
                        "/orders"
                    );

                    return;

                }


                if (
                    paymentMethod === "ONLINE"
                ) {

                    await handleOnlinePayment(
                        order
                    );

                }

            } catch (
                error
            ) {

                console.error(
                    "Place order error:",
                    error
                );


                setError(

                    error.response
                        ?.data
                        ?.message ||

                    error.message ||

                    "Failed to place order"

                );


                setPlacingOrder(
                    false
                );

            }

        };


    if (loading) {

        return (

            <div className="page-message">

                <h2>
                    Loading checkout...
                </h2>

            </div>

        );

    }


    if (
        error &&
        !cart
    ) {

        return (

            <div className="page-message">

                <h2>
                    Checkout Error
                </h2>

                <p className="error-message">
                    {error}
                </p>


                <button
                    onClick={() =>
                        navigate("/cart")
                    }
                >
                    Back to Cart
                </button>

            </div>

        );

    }


    if (
        !cart ||
        !cart.items ||
        cart.items.length === 0
    ) {

        return (

            <div className="page-message">

                <h2>
                    Your cart is empty
                </h2>


                <button
                    onClick={() =>
                        navigate("/products")
                    }
                >
                    Continue Shopping
                </button>

            </div>

        );

    }


    const total =
        calculateTotal();


    return (

        <div className="checkout-container">

            <div className="checkout-form">

                <h1>
                    Checkout
                </h1>


                <button
                    type="button"
                    className="back-cart-button"
                    onClick={() =>
                        navigate("/cart")
                    }
                >
                    ← Back to Cart
                </button>


                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}


                <form
                    onSubmit={
                        handlePlaceOrder
                    }
                >

                    <h2>
                        Shipping Address
                    </h2>


                    <div className="form-group">

                        <label>
                            Full Name
                        </label>


                        <input
                            type="text"
                            name="fullName"
                            placeholder="Enter your full name"
                            value={
                                form.fullName
                            }
                            onChange={
                                handleChange
                            }
                            required
                        />

                    </div>


                    <div className="form-group">

                        <label>
                            Address
                        </label>


                        <textarea
                            name="address"
                            placeholder="Enter your complete address"
                            value={
                                form.address
                            }
                            onChange={
                                handleChange
                            }
                            required
                        />

                    </div>


                    <div className="checkout-row">

                        <div className="form-group">

                            <label>
                                City
                            </label>


                            <input
                                type="text"
                                name="city"
                                placeholder="Enter city"
                                value={
                                    form.city
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                State
                            </label>


                            <input
                                type="text"
                                name="state"
                                placeholder="Enter state"
                                value={
                                    form.state
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>

                    </div>


                    <div className="checkout-row">

                        <div className="form-group">

                            <label>
                                Postal Code
                            </label>


                            <input
                                type="text"
                                name="postalCode"
                                placeholder="Enter postal code"
                                value={
                                    form.postalCode
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Country
                            </label>


                            <input
                                type="text"
                                name="country"
                                value={
                                    form.country
                                }
                                onChange={
                                    handleChange
                                }
                                required
                            />

                        </div>

                    </div>


                    <h2>
                        Payment Method
                    </h2>


                    <div className="payment-methods">

                        <div
                            className={
                                paymentMethod === "COD"
                                    ? "payment-option selected"
                                    : "payment-option"
                            }

                            onClick={() =>
                                handlePaymentMethodChange(
                                    "COD"
                                )
                            }
                        >

                            <input
                                type="radio"
                                name="paymentMethod"
                                value="COD"
                                checked={
                                    paymentMethod ===
                                    "COD"
                                }
                                onChange={() =>
                                    handlePaymentMethodChange(
                                        "COD"
                                    )
                                }
                            />


                            <div>

                                <strong>
                                    Cash on Delivery
                                </strong>

                                <p>
                                    Pay when your order is delivered
                                </p>

                            </div>

                        </div>


                        <div
                            className={
                                paymentMethod === "ONLINE"
                                    ? "payment-option selected"
                                    : "payment-option"
                            }

                            onClick={() =>
                                handlePaymentMethodChange(
                                    "ONLINE"
                                )
                            }
                        >

                            <input
                                type="radio"
                                name="paymentMethod"
                                value="ONLINE"
                                checked={
                                    paymentMethod ===
                                    "ONLINE"
                                }
                                onChange={() =>
                                    handlePaymentMethodChange(
                                        "ONLINE"
                                    )
                                }
                            />


                            <div>

                                <strong>
                                    Online Payment
                                </strong>

                                <p>
                                    Pay securely using Razorpay
                                </p>

                            </div>

                        </div>

                    </div>


                    <button
                        type="submit"
                        className="place-order-button"
                        disabled={
                            placingOrder
                        }
                    >

                        {
                            placingOrder

                                ? "Processing..."

                                : paymentMethod === "ONLINE"

                                    ? `Pay ₹${total}`

                                    : `Place Order - ₹${total}`
                        }

                    </button>


                </form>

            </div>


            <div className="checkout-summary">

                <h2>
                    Order Summary
                </h2>


                {
                    cart.items.map(
                        (item) => (

                            <div
                                className="summary-item"
                                key={
                                    item.product._id
                                }
                            >

                                <div>

                                    <strong>
                                        {
                                            item.product.name
                                        }
                                    </strong>


                                    <p>

                                        Quantity:
                                        {" "}
                                        {
                                            item.quantity
                                        }

                                    </p>

                                </div>


                                <strong>

                                    ₹
                                    {
                                        item.product.price *
                                        item.quantity
                                    }

                                </strong>

                            </div>

                        )
                    )
                }


                <hr />


                <div className="summary-total">

                    <span>
                        Total
                    </span>


                    <strong>
                        ₹{total}
                    </strong>

                </div>

            </div>

        </div>

    );

};


export default Checkout;
