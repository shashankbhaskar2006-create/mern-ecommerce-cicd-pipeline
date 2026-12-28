import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";


import Navbar
    from "./components/Navbar.jsx";

import ProtectedRoute
    from "./components/ProtectedRoute.jsx";


import Home
    from "./pages/Home.jsx";

import Products
    from "./pages/Products.jsx";

import ProductDetails
    from "./pages/ProductDetails.jsx";

import Cart
    from "./pages/Cart.jsx";

import Wishlist
    from "./pages/Wishlist.jsx";

import Checkout
    from "./pages/Checkout.jsx";

import Login
    from "./pages/Login.jsx";

import Register
    from "./pages/Register.jsx";

import MyOrders
    from "./pages/MyOrders.jsx";

import OrderDetails
    from "./pages/OrderDetails.jsx";

import AdminDashboard
    from "./pages/AdminDashboard.jsx";


const App = () => {

    return (

        <BrowserRouter>

            <Navbar />

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={
                        <ProductDetails />
                    }
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />


                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />


                <Route
                    path="/wishlist"
                    element={
                        <ProtectedRoute>
                            <Wishlist />
                        </ProtectedRoute>
                    }
                />


                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />


                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute>
                            <MyOrders />
                        </ProtectedRoute>
                    }
                />


                <Route
                    path="/orders/:id"
                    element={
                        <ProtectedRoute>
                            <OrderDetails />
                        </ProtectedRoute>
                    }
                />


                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute
                            adminOnly={true}
                        >
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

            </Routes>

        </BrowserRouter>

    );

};


export default App;