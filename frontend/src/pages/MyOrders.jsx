import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import axios from "axios";


const MyOrders = () => {

    const navigate =
        useNavigate();

    const [orders, setOrders] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    const API_URL =
        import.meta.env.VITE_API_URL;


    const fetchOrders =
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
                        `${API_URL}/api/orders`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );


                setOrders(
                    response.data.orders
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
                    "Failed to load orders"
                );

            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchOrders();

    }, []);


    const getStatusClass =
        (status) => {

            if (
                status === "Delivered"
            ) {

                return "status-delivered";

            }

            if (
                status === "Cancelled"
            ) {

                return "status-cancelled";

            }

            if (
                status === "Shipped"
            ) {

                return "status-shipped";

            }

            if (
                status === "Processing"
            ) {

                return "status-processing";

            }

            return "status-pending";

        };


    if (loading) {

        return (
            <div className="page-message">
                Loading orders...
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


    return (

        <div className="orders-container">

            <h1>
                My Orders
            </h1>


            {orders.length === 0 ? (

                <div className="empty-orders">

                    <h2>
                        No orders found
                    </h2>

                    <p>
                        You have not placed
                        any orders yet.
                    </p>

                    <button
                        onClick={() =>
                            navigate(
                                "/products"
                            )
                        }
                    >
                        Start Shopping
                    </button>

                </div>

            ) : (

                <div className="orders-list">

                    {orders.map(
                        (order) => (

                            <div
                                className="order-card"
                                key={order._id}
                            >

                                <div className="order-card-header">

                                    <div>

                                        <h3>
                                            Order #
                                            {
                                                order._id
                                                    .slice(-8)
                                            }
                                        </h3>

                                        <p>
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleDateString()}
                                        </p>

                                    </div>


                                    <span
                                        className={`order-status ${getStatusClass(
                                            order.orderStatus
                                        )}`}
                                    >
                                        {
                                            order.orderStatus
                                        }
                                    </span>

                                </div>


                                <div className="order-items-preview">

                                    {order.orderItems
                                        .slice(0, 3)
                                        .map(
                                            (item) => (

                                                <div
                                                    className="order-item-preview"
                                                    key={`${order._id}-${item.product}`}
                                                >

                                                    <div>

                                                        <strong>
                                                            {
                                                                item.name
                                                            }
                                                        </strong>

                                                        <p>
                                                            ₹
                                                            {
                                                                item.price
                                                            }
                                                            {" × "}
                                                            {
                                                                item.quantity
                                                            }
                                                        </p>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                </div>


                                {order.orderItems.length >
                                    3 && (

                                    <p className="more-items">
                                        +
                                        {
                                            order.orderItems.length -
                                            3
                                        }
                                        {" more items"}
                                    </p>

                                )}


                                <div className="order-card-footer">

                                    <div>

                                        <span>
                                            Payment:
                                        </span>

                                        <strong>
                                            {
                                                order.paymentStatus
                                            }
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Total:
                                        </span>

                                        <strong>
                                            ₹
                                            {
                                                order.totalAmount
                                            }
                                        </strong>

                                    </div>


                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/orders/${order._id}`
                                            )
                                        }
                                    >
                                        View Details
                                    </button>

                                </div>

                            </div>

                        )
                    )}

                </div>

            )}

        </div>

    );

};


export default MyOrders;
