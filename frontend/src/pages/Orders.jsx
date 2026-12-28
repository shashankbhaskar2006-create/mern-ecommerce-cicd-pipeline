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


const Orders = () => {

    const navigate =
        useNavigate();


    const [
        orders,
        setOrders
    ] = useState([]);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState("");


    const token =
        localStorage.getItem(
            "token"
        );


    const API_URL =
        import.meta.env.VITE_API_URL;


    useEffect(() => {

        console.log(
            "ORDERS PAGE LOADED"
        );


        if (!token) {

            navigate(
                "/login"
            );

            return;

        }

        fetchOrders();

    }, []);


    const fetchOrders =
        async () => {

            try {

                console.log(
                    "FETCH ORDERS CALLED"
                );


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


                console.log(
                    "MY ORDERS RESPONSE:",
                    response.data
                );


                console.log(
                    "MY ORDERS ARRAY:",
                    response.data?.orders
                );


                setOrders(
                    Array.isArray(
                        response.data?.orders
                    )
                        ? response.data.orders
                        : []
                );


            } catch (error) {

                console.error(
                    "MY ORDERS ERROR:",
                    error
                );


                console.error(
                    "MY ORDERS ERROR RESPONSE:",
                    error.response?.data
                );


                if (
                    error.response
                        ?.status === 401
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
                    error.response
                        ?.data
                        ?.message ||
                    "Failed to load orders"
                );


            } finally {

                setLoading(false);

            }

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

            <div className="page-message">

                <h2>
                    My Orders
                </h2>

                <p>
                    {error}
                </p>

            </div>

        );

    }


    return (

        <div className="orders-container">

            <h1>
                My Orders
            </h1>


            {
                orders.length === 0
                    ? (

                        <div className="empty-orders">

                            <h2>
                                No orders found
                            </h2>

                            <Link
                                to="/products"
                            >
                                Start Shopping
                            </Link>

                        </div>

                    )
                    : (

                        <div className="orders-list">

                            {
                                orders.map(
                                    (order) => (

                                        <div
                                            className="order-card"
                                            key={
                                                order._id
                                            }
                                        >

                                            <div className="order-header">

                                                <div>

                                                    <h3>
                                                        Order #
                                                        {
                                                            order._id?.slice(
                                                                -8
                                                            )
                                                        }
                                                    </h3>

                                                    <p>
                                                        {
                                                            order.createdAt
                                                                ? new Date(
                                                                    order.createdAt
                                                                ).toLocaleDateString()
                                                                : "Date unavailable"
                                                        }
                                                    </p>

                                                </div>


                                                <span
                                                    className={
                                                        `order-status ${
                                                            order.orderStatus
                                                                ?.toLowerCase() ||
                                                            ""
                                                        }`
                                                    }
                                                >
                                                    {
                                                        order.orderStatus ||
                                                        "Pending"
                                                    }
                                                </span>

                                            </div>


                                            <div className="order-products">

                                                {
                                                    order.orderItems?.map(
                                                        (item, index) => (

                                                            <div
                                                                className="order-product"
                                                                key={
                                                                    item._id ||
                                                                    index
                                                                }
                                                            >

                                                                <div>

                                                                    <strong>
                                                                        {
                                                                            item.name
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
                                                                        (
                                                                            Number(
                                                                                item.price
                                                                            ) *
                                                                            Number(
                                                                                item.quantity
                                                                            )
                                                                        ).toLocaleString(
                                                                            "en-IN"
                                                                        )
                                                                    }
                                                                </strong>

                                                            </div>

                                                        )
                                                    )
                                                }

                                            </div>


                                            <div className="order-footer">

                                                <strong>
                                                    Total:
                                                    {" "}
                                                    ₹
                                                    {
                                                        Number(
                                                            order.totalAmount || 0
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )
                                                    }
                                                </strong>


                                                <Link
                                                    to={
                                                        `/orders/${order._id}`
                                                    }
                                                    className="view-order-button"
                                                >
                                                    View Details
                                                </Link>

                                            </div>

                                        </div>

                                    )
                                )
                            }

                        </div>

                    )
            }

        </div>

    );

};


export default Orders;
