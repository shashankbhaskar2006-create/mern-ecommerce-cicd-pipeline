import {
    Link
} from "react-router-dom";


const ProductCard = ({
    product
}) => {

    const API_URL =
        import.meta.env.VITE_API_URL;


    const imageUrl =
        product.image
            ? `${API_URL}${product.image}`
            : "https://via.placeholder.com/300";


    return (

        <div className="product-card">

            <div className="product-image-container">

                <img
                    src={
                        imageUrl
                    }
                    alt={
                        product.name
                    }
                />

            </div>


            <div className="product-card-content">

                <h3>
                    {
                        product.name
                    }
                </h3>


                <p className="product-brand">
                    {
                        product.brand
                    }
                </p>


                <p className="product-price">
                    ₹{
                        product.price
                    }
                </p>


                <p className="product-rating">
                    <span>
                        Rating:
                    </span>

                    {" "}

                    {
                        product.ratings
                    }
                </p>


                <p className="product-stock">
                    <span>
                        Stock:
                    </span>

                    {" "}

                    {
                        product.stock
                    }
                </p>


                <Link
                    className="view-product-button"
                    to={
                        `/products/${product._id}`
                    }
                >
                    View Product
                </Link>

            </div>

        </div>

    );

};


export default ProductCard;