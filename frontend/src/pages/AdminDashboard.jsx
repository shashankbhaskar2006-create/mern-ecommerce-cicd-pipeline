import {
    useEffect,
    useState
} from "react";

import axios from "axios";

import {
    useNavigate
} from "react-router-dom";

import { io } from "socket.io-client";


const API_URL =
    import.meta.env.VITE_API_URL;


const AdminDashboard = () => {

    const navigate =
        useNavigate();


    const [stats, setStats] =
        useState(null);

    const [orders, setOrders] =
        useState([]);

    const [notification, setNotification] =
        useState("");


    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    const fetchDashboard =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                const user =
                    JSON.parse(
                        localStorage.getItem(
                            "user"
                        )
                    );


                if (!token) {

                    navigate("/login");

                    return;
                }


                if (
                    user?.role !== "admin"
                ) {

                    navigate("/");

                    return;
                }


                const response =
                    await axios.get(
                        `${API_URL}/api/admin/dashboard`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );


                setStats(
                    response.data
                );


                const ordersResponse =
                    await axios.get(
                        `${API_URL}/api/orders/admin/all`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );


                setOrders(
                    ordersResponse.data.orders
                );


            } catch (error) {

                if (
                    error.response?.status === 401 ||
                    error.response?.status === 403
                ) {

                    navigate("/");

                    return;
                }


                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard"
                );

            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchDashboard();

    }, []);


    useEffect(() => {

        const token =
            localStorage.getItem(
                "token"
            );


        const user =
            JSON.parse(
                localStorage.getItem(
                    "user"
                )
            );


        if (
            !token ||
            user?.role !== "admin"
        ) {
            return;
        }


        const socket =
            io(API_URL);


        socket.on(
            "connect",
            () => {

                console.log(
                    "Connected to Socket.io:",
                    socket.id
                );


                socket.emit(
                    "joinAdmin"
                );

            }
        );


        socket.on(
            "newOrder",
            (newOrder) => {

                console.log(
                    "New order received:",
                    newOrder
                );


                setNotification(
                    `New order received: ₹${newOrder.totalAmount}`
                );


                setOrders(
                    (previousOrders) => [
                        newOrder,
                        ...previousOrders
                    ]
                );


                setStats(
                    (previousStats) => {

                        if (!previousStats) {
                            return previousStats;
                        }


                        return {
                            ...previousStats,

                            overview: {
                                ...previousStats.overview,

                                totalOrders:
                                    previousStats
                                        .overview
                                        .totalOrders + 1,

                                totalRevenue:
                                    previousStats
                                        .overview
                                        .totalRevenue +
                                    newOrder.totalAmount
                            }
                        };

                    }
                );


                setTimeout(
                    () => {

                        setNotification("");

                    },
                    5000
                );

            }
        );


        return () => {

            socket.disconnect();

        };

    }, []);


    const updateOrderStatus =
        async (
            orderId,
            status
        ) => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.put(
                    `${API_URL}/api/orders/${orderId}/status`,
                    {
                        status
                    },
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


                setOrders(
                    (previousOrders) =>
                        previousOrders.map(
                            (order) =>
                                order._id === orderId
                                    ? {
                                        ...order,
                                        orderStatus:
                                            status
                                    }
                                    : order
                        )
                );


            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Failed to update order"
                );

            }

        };


    if (loading) {

        return (
            <div className="page-message">
                Loading admin dashboard...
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

        <div className="admin-container">

            <h1>
                Admin Dashboard
            </h1>


            {notification && (

                <div className="admin-notification">

                    {notification}

                </div>

            )}


            {stats && (

                <div className="admin-stats">

                    <div className="stat-card">

                        <span>
                            Total Users
                        </span>

                        <strong>
                            {
                                stats.overview
                                    .totalUsers
                            }
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Total Products
                        </span>

                        <strong>
                            {
                                stats.overview
                                    .totalProducts
                            }
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Total Orders
                        </span>

                        <strong>
                            {
                                stats.overview
                                    .totalOrders
                            }
                        </strong>

                    </div>


                    <div className="stat-card">

                        <span>
                            Total Revenue
                        </span>

                        <strong>
                            ₹
                            {
                                stats.overview
                                    .totalRevenue
                            }
                        </strong>

                    </div>

                </div>

            )}


            <div className="admin-orders-section">

                <h2>
                    Recent Orders
                </h2>


                {orders.length === 0 ? (

                    <p>
                        No orders found.
                    </p>

                ) : (

                    <div className="admin-orders-table">

                        {orders.map(
                            (order) => (

                                <div
                                    className="admin-order-row"
                                    key={order._id}
                                >

                                    <div>

                                        <strong>
                                            Order #
                                            {
                                                order._id
                                                    .slice(-8)
                                            }
                                        </strong>

                                        <p>
                                            {
                                                order.user
                                                    ?.name
                                            }
                                        </p>

                                        <small>
                                            {
                                                order.user
                                                    ?.email
                                            }
                                        </small>

                                    </div>


                                    <div>

                                        <strong>
                                            ₹
                                            {
                                                order.totalAmount
                                            }
                                        </strong>

                                        <p>
                                            {
                                                order.paymentStatus
                                            }
                                        </p>

                                    </div>


                                    <div>

                                        <select
                                            value={
                                                order.orderStatus
                                            }
                                            onChange={
                                                (event) =>
                                                    updateOrderStatus(
                                                        order._id,
                                                        event.target.value
                                                    )
                                            }
                                        >

                                            <option>
                                                Pending
                                            </option>

                                            <option>
                                                Processing
                                            </option>

                                            <option>
                                                Shipped
                                            </option>

                                            <option>
                                                Delivered
                                            </option>

                                            <option>
                                                Cancelled
                                            </option>

                                        </select>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

            </div>

        </div>

    );

};


export default AdminDashboard;
