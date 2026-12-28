import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";


const Navbar = () => {

    const navigate =
        useNavigate();


    // =====================================================
    // LOGIN STATE
    // =====================================================

    const [
        isLoggedIn,
        setIsLoggedIn
    ] = useState(
        Boolean(
            localStorage.getItem(
                "token"
            )
        )
    );


    // =====================================================
    // USER STATE
    // =====================================================

    const [
        user,
        setUser
    ] = useState(

        JSON.parse(
            localStorage.getItem(
                "user"
            ) || "null"
        )

    );


    // =====================================================
    // CHECK LOGIN / LOGOUT CHANGES
    // =====================================================

    useEffect(() => {

        const checkLogin =
            () => {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                const storedUser =
                    JSON.parse(
                        localStorage.getItem(
                            "user"
                        ) || "null"
                    );


                setIsLoggedIn(
                    Boolean(token)
                );


                setUser(
                    storedUser
                );

            };


        // Login / Logout event
        window.addEventListener(
            "authChange",
            checkLogin
        );


        // Storage change event
        window.addEventListener(
            "storage",
            checkLogin
        );


        return () => {

            window.removeEventListener(
                "authChange",
                checkLogin
            );


            window.removeEventListener(
                "storage",
                checkLogin
            );

        };

    }, []);


    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout =
        () => {

            // Remove token
            localStorage.removeItem(
                "token"
            );


            // Remove user
            localStorage.removeItem(
                "user"
            );


            // Update state
            setIsLoggedIn(
                false
            );


            setUser(
                null
            );


            // Tell application that auth changed
            window.dispatchEvent(
                new Event(
                    "authChange"
                )
            );


            // Go to login page
            navigate(
                "/login"
            );

        };


    // =====================================================
    // NAVBAR
    // =====================================================

    return (

        <nav className="navbar">

            <div className="navbar-container">


                {/* =================================================
                    LOGO
                ================================================= */}

                <Link
                    to="/"
                    className="logo"
                >
                    Shoppify
                </Link>


                {/* =================================================
                    NAVIGATION LINKS
                ================================================= */}

                <div className="nav-links">


                    {/* HOME */}

                    <Link
                        to="/"
                    >
                        Home
                    </Link>


                    {/* PRODUCTS */}

                    <Link
                        to="/products"
                    >
                        Products
                    </Link>


                    {/* =================================================
                        LOGGED IN LINKS
                    ================================================= */}

                    {
                        isLoggedIn && (

                            <>

                                {/* WISHLIST */}

                                <Link
                                    to="/wishlist"
                                >
                                    Wishlist
                                </Link>


                                {/* CART */}

                                <Link
                                    to="/cart"
                                >
                                    🛒 Cart
                                </Link>


                                {/* ORDERS */}

                                <Link
                                    to="/orders"
                                >
                                    📦 My Orders
                                </Link>

                            </>

                        )
                    }


                    {/* =================================================
                        ADMIN
                    ================================================= */}

                    {
                        isLoggedIn &&
                        user?.role === "admin" && (

                            <Link
                                to="/admin"
                            >
                                Admin
                            </Link>

                        )
                    }


                    {/* =================================================
                        LOGGED IN / LOGGED OUT
                    ================================================= */}

                    {
                        isLoggedIn

                            ?

                            (

                                <>

                                    {/* USER NAME */}

                                    <span
                                        className="user-greeting"
                                    >
                                        Hello,{" "}
                                        {
                                            user?.name
                                        }
                                    </span>


                                    {/* LOGOUT */}

                                    <button
                                        type="button"
                                        onClick={
                                            handleLogout
                                        }
                                    >
                                        Logout
                                    </button>

                                </>

                            )

                            :

                            (

                                <>

                                    {/* LOGIN */}

                                    <Link
                                        to="/login"
                                    >
                                        Login
                                    </Link>


                                    {/* REGISTER */}

                                    <Link
                                        to="/register"
                                    >
                                        Register
                                    </Link>

                                </>

                            )
                    }

                </div>

            </div>

        </nav>

    );

};


export default Navbar;