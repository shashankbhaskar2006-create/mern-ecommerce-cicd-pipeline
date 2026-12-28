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


const Wishlist = () => {

    const navigate =
        useNavigate();


    const [
        products,
        setProducts
    ] = useState([]);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState("");


    const fetchWishlist =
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

                        `${API_URL}/api/wishlist`,

                        {
                            headers: {

                                Authorization:
                                    `Bearer ${token}`

                            }

                        }

                    );


                setProducts(
                    response.data.wishlist.products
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
                    "Failed to load wishlist"
                );

            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchWishlist();

    }, []);


    const removeFromWishlist =
        async (
            productId
        ) => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.delete(

                    `${API_URL}/api/wishlist/${productId}`,

                    {
                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                fetchWishlist();


            } catch (error) {

                console.error(
                    error
                );


                alert(

                    error.response?.data?.message ||
                    "Failed to remove product"

                );

            }

        };


    const clearWishlist =
        async () => {

            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                await axios.delete(

                    `${API_URL}/api/wishlist`,

                    {
                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                setProducts([]);


            } catch (error) {

                console.error(
                    error
                );


                alert(
                    "Failed to clear wishlist"
                );

            }

        };


    if (loading) {

        return (

            <div className="page">

                <h1>
                    Wishlist
                </h1>

                <p>
                    Loading wishlist...
                </p>

            </div>

        );

    }


    if (error) {

        return (

            <div className="page">

                <h1>
                    Wishlist
                </h1>

                <p>
                    {error}
                </p>

            </div>

        );

    }


    return (

        <div className="page">

            <h1>
                My Wishlist
            </h1>


            {
                products.length === 0
                    ? (

                        <div>

                            <p>
                                Your wishlist is empty.
                            </p>


                            <Link
                                to="/products"
                            >
                                Browse Products
                            </Link>

                        </div>

                    )
                    : (

                        <>

                            <div className="products-grid">

                                {
                                    products.map(
                                        product => (

                                            <div
                                                className="product-card"
                                                key={
                                                    product._id
                                                }
                                            >

                                                <img
                                                    src={
                                                        product.image
                                                            ? `${API_URL}${product.image}`
                                                            : "https://via.placeholder.com/300"
                                                    }
                                                    alt={
                                                        product.name
                                                    }
                                                />


                                                <h3>

                                                    {
                                                        product.name
                                                    }

                                                </h3>


                                                <p>

                                                    {
                                                        product.brand
                                                    }

                                                </p>


                                                <p>

                                                    ₹{
                                                        product.price
                                                    }

                                                </p>


                                                <Link
                                                    to={
                                                        `/products/${product._id}`
                                                    }
                                                >
                                                    View Product
                                                </Link>


                                                <br />


                                                <button
                                                    className="remove-button"
                                                    onClick={() =>
                                                        removeFromWishlist(
                                                            product._id
                                                        )
                                                    }
                                                >
                                                    Remove
                                                </button>

                                            </div>

                                        )
                                    )
                                }

                            </div>


                            <button
                                className="clear-cart-button"
                                onClick={
                                    clearWishlist
                                }
                            >
                                Clear Wishlist
                            </button>

                        </>

                    )
            }

        </div>

    );

};


export default Wishlist;
