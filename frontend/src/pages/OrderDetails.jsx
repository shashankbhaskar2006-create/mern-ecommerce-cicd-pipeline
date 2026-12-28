import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import axios from "axios";


const OrderDetails = () => {

    const {
        id
    } = useParams();

    const navigate =
        useNavigate();


    const [order, setOrder] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    const API_URL =
        import.meta.env.VITE_API_URL;


    const fetchOrder =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                if (!token) {

                    navigate("/login");

                    return;
                }


                const response =
                    await axios.get(
                        `${API_URL}/api/orders/${id}`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );


                setOrder(
                    response.data.order
                );

            } catch (error) {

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
                    "Failed to load order"
                );

            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchOrder();

    }, [id]);


    const trackingSteps = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered"
    ];


    const getStepStatus =
        (step) => {

            if (!order) {
                return "inactive";
            }


            if (
                order.orderStatus ===
                "Cancelled"
            ) {

                return "inactive";

            }


            const currentIndex =
                trackingSteps.indexOf(
                    order.orderStatus
                );

            const stepIndex =
                trackingSteps.indexOf(
                    step
                );


            if (
                stepIndex < currentIndex
            ) {

                return "completed";

            }


            if (
                stepIndex === currentIndex
            ) {

                return "active";

            }


            return "inactive";

        };


    if (loading) {

        return (
            <div className="page-message">
                Loading order...
            </div>
        );

    }


    if (error) {

        return (
            <div className="page-message error-message">
                {error}
            </div>
        );

    }


    if (!order) {

        return (
            <div className="page-message">
                Order not found
            </div>
        );

    }


    return (

        <div className="order-details-container">

            <button
                className="back-button"
                onClick={() =>
                    navigate("/orders")
                }
            >
                Back to Orders
            </button>


            <div className="order-details-header">

                <div>

                    <h1>
                        Order Details
                    </h1>

                    <p>
                        Order #
                        {
                            order._id
                        }
                    </p>

                </div>


                <div className="order-date">

                    <span>
                        Ordered on
                    </span>

                    <strong>
                        {new Date(
                            order.createdAt
                        ).toLocaleDateString()}
                    </strong>

                </div>

            </div>


            {order.orderStatus ===
                "Cancelled" && (

                <div className="cancelled-order">

                    This order has been cancelled.

                </div>

            )}


            {order.orderStatus !==
                "Cancelled" && (

                <div className="tracking-section">

                    <h2>
                        Order Tracking
                    </h2>


                    <div className="tracking-container">

                        {trackingSteps.map(
                            (
                                step,
                                index
                            ) => (

                                <div
                                    className={`tracking-step ${getStepStatus(
                                        step
                                    )}`}
                                    key={step}
                                >

                                    <div className="tracking-circle">

                                        {getStepStatus(
                                            step
                                        ) ===
                                        "completed"
                                            ? "✓"
                                            : index + 1}

                                    </div>


                                    <span>
                                        {step}
                                    </span>

                                </div>

                            )
                        )}

                    </div>

                </div>

            )}


            <div className="order-details-grid">


                <div className="order-products-section">

                    <h2>
                        Ordered Products
                    </h2>


                    {order.orderItems.map(
                        (item) => (

                            <div
                                className="order-detail-item"
                                key={`${item.product}-${item.quantity}`}
                            >

                                <img
                                    src={
                                        item.image
                                            ? `${API_URL}${item.image}`
                                            : "https://via.placeholder.com/120"
                                    }
                                    alt={
                                        item.name
                                    }
                                />


                                <div className="order-detail-item-info">

                                    <h3>
                                        {
                                            item.name
                                        }
                                    </h3>

                                    <p>
                                        Quantity:
                                        {" "}
                                        {
                                            item.quantity
                                        }
                                    </p>

                                    <p>
                                        Price:
                                        {" "}
                                        ₹
                                        {
                                            item.price
                                        }
                                    </p>

                                </div>


                                <strong>
                                    ₹
                                    {
                                        item.price *
                                        item.quantity
                                    }
                                </strong>

                            </div>

                        )
                    )}

                </div>


                <div className="order-summary-section">

                    <h2>
                        Order Summary
                    </h2>


                    <div className="summary-row">

                        <span>
                            Payment Method
                        </span>

                        <strong>
                            {
                                order.paymentMethod
                            }
                        </strong>

                    </div>


                    <div className="summary-row">

                        <span>
                            Payment Status
                        </span>

                        <strong>
                            {
                                order.paymentStatus
                            }
                        </strong>

                    </div>


                    <div className="summary-row total-row">

                        <span>
                            Total
                        </span>

                        <strong>
                            ₹
                            {
                                order.totalAmount
                            }
                        </strong>

                    </div>

                </div>


                <div className="shipping-section">

                    <h2>
                        Shipping Address
                    </h2>


                    <p>
                        <strong>
                            {
                                order.shippingAddress
                                    .fullName
                            }
                        </strong>
                    </p>

                    <p>
                        {
                            order.shippingAddress
                                .address
                        }
                    </p>

                    <p>
                        {
                            order.shippingAddress
                                .city
                        },
                        {" "}
                        {
                            order.shippingAddress
                                .state
                        }
                    </p>

                    <p>
                        {
                            order.shippingAddress
                                .postalCode
                        }
                    </p>

                    <p>
                        {
                            order.shippingAddress
                                .country
                        }
                    </p>

                </div>

            </div>

        </div>

    );

};


export default OrderDetails;
