import {
    useEffect,
    useState
} from "react";

import axios
    from "axios";

import ProductCard
    from "../components/ProductCard.jsx";


const API_URL =
    import.meta.env.VITE_API_URL;


const Products = () => {

    const [
        products,
        setProducts
    ] = useState([]);


    const [
        search,
        setSearch
    ] = useState("");


    const [
        category,
        setCategory
    ] = useState("");


    const [
        sort,
        setSort
    ] = useState("");


    const [
        page,
        setPage
    ] = useState(1);


    const [
        pagination,
        setPagination
    ] = useState({

        currentPage: 1,

        totalPages: 0,

        totalProducts: 0,

        productsPerPage: 8

    });


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState("");


    const fetchProducts =
        async () => {

            try {

                setLoading(true);

                setError("");


                const params =
                    new URLSearchParams();


                if (
                    search.trim()
                ) {

                    params.append(
                        "search",
                        search.trim()
                    );

                }


                if (category) {

                    params.append(
                        "category",
                        category
                    );

                }


                if (sort) {

                    params.append(
                        "sort",
                        sort
                    );

                }


                params.append(
                    "page",
                    page
                );


                params.append(
                    "limit",
                    8
                );


                const response =
                    await axios.get(

                        `${API_URL}/api/products?${params.toString()}`

                    );


                setProducts(
                    response.data.products
                );


                setPagination(
                    response.data.pagination
                );


            } catch (error) {

                console.error(
                    error
                );


                setError(
                    "Failed to load products"
                );


            } finally {

                setLoading(false);

            }

        };


    useEffect(() => {

        fetchProducts();

    }, [
        search,
        category,
        sort,
        page
    ]);


    const handleSearchChange =
        (event) => {

            setSearch(
                event.target.value
            );

            setPage(1);

        };


    const handleCategoryChange =
        (event) => {

            setCategory(
                event.target.value
            );

            setPage(1);

        };


    const handleSortChange =
        (event) => {

            setSort(
                event.target.value
            );

            setPage(1);

        };


    const handlePrevious =
        () => {

            if (
                page > 1
            ) {

                setPage(
                    page - 1
                );

            }

        };


    const handleNext =
        () => {

            if (
                page <
                pagination.totalPages
            ) {

                setPage(
                    page + 1
                );

            }

        };


    return (

        <div className="products-page">

            <div className="products-header">

                <h1>
                    Products
                </h1>

                <p>
                    Discover products you'll love.
                </p>

            </div>


            <div className="product-filters">

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={
                        handleSearchChange
                    }
                />


                <select
                    value={category}
                    onChange={
                        handleCategoryChange
                    }
                >

                    <option value="">
                        All Categories
                    </option>

                    <option value="Mobile">
                        Mobile
                    </option>

                    <option value="Laptop">
                        Laptop
                    </option>

                    <option value="Headphones">
                        Headphones
                    </option>

                    <option value="Accessories">
                        Accessories
                    </option>

                </select>


                <select
                    value={sort}
                    onChange={
                        handleSortChange
                    }
                >

                    <option value="">
                        Latest
                    </option>

                    <option value="price_asc">
                        Price: Low to High
                    </option>

                    <option value="price_desc">
                        Price: High to Low
                    </option>

                    <option value="rating_desc">
                        Highest Rated
                    </option>

                </select>

            </div>


            {
                loading && products.length === 0
                    ? (

                        <div className="loading-container">

                            <p>
                                Loading products...
                            </p>

                        </div>

                    )
                    : null
            }


            {
                error
                    ? (

                        <div className="error-container">

                            <p>
                                {error}
                            </p>

                        </div>

                    )
                    : null
            }


            {
                !loading &&
                !error &&
                products.length > 0
                    ? (

                        <p className="products-count">

                            Showing{" "}
                            <strong>
                                {products.length}
                            </strong>
                            {" "}of{" "}
                            <strong>
                                {pagination.totalProducts}
                            </strong>
                            {" "}products

                        </p>

                    )
                    : null
            }


            {
                !loading &&
                !error &&
                products.length === 0
                    ? (

                        <div className="empty-container">

                            <h2>
                                No products found
                            </h2>

                            <p>
                                Try another search or category.
                            </p>

                        </div>

                    )
                    : null
            }


            {
                products.length > 0
                    ? (

                        <div className="products-grid">

                            {
                                products.map(
                                    product => (

                                        <ProductCard
                                            key={
                                                product._id
                                            }
                                            product={
                                                product
                                            }
                                        />

                                    )
                                )
                            }

                        </div>

                    )
                    : null
            }


            {
                pagination.totalPages > 0
                    && (

                        <div className="pagination">

                            <button
                                onClick={
                                    handlePrevious
                                }
                                disabled={
                                    page === 1
                                }
                            >
                                Previous
                            </button>


                            {
                                Array.from(
                                    {
                                        length:
                                            pagination.totalPages
                                    },
                                    (
                                        _,
                                        index
                                    ) =>
                                        index + 1
                                ).map(
                                    pageNumber => (

                                        <button
                                            key={
                                                pageNumber
                                            }
                                            onClick={() =>
                                                setPage(
                                                    pageNumber
                                                )
                                            }
                                            className={
                                                pageNumber === page
                                                    ? "active"
                                                    : ""
                                            }
                                        >
                                            {
                                                pageNumber
                                            }
                                        </button>

                                    )
                                )
                            }


                            <button
                                onClick={
                                    handleNext
                                }
                                disabled={
                                    page ===
                                    pagination.totalPages
                                }
                            >
                                Next
                            </button>

                        </div>

                    )
            }

        </div>

    );

};


export default Products;