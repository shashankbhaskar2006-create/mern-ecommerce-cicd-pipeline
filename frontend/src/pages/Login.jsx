import {
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import axios
    from "axios";


const API_URL =
    import.meta.env.VITE_API_URL;


const Login = () => {

    const navigate =
        useNavigate();


    const [
        email,
        setEmail
    ] = useState("");


    const [
        password,
        setPassword
    ] = useState("");


    const [
        error,
        setError
    ] = useState("");


    const [
        loading,
        setLoading
    ] = useState(false);


    const handleSubmit =
        async (event) => {

            event.preventDefault();


            try {

                setLoading(true);

                setError("");


                const response =
                    await axios.post(

                        `${API_URL}/api/auth/login`,

                        {
                            email,
                            password
                        }

                    );


                // Save JWT token
                localStorage.setItem(

                    "token",

                    response.data.token

                );


                // Save logged-in user
                localStorage.setItem(

                    "user",

                    JSON.stringify(
                        response.data.user
                    )

                );


                // Tell Navbar that login happened
                window.dispatchEvent(
                    new Event("authChange")
                );


                // Go to products
                navigate(
                    "/products"
                );


            } catch (error) {

                console.error(
                    error
                );


                setError(

                    error.response?.data?.message ||
                    "Login failed"

                );

            } finally {

                setLoading(false);

            }

        };


    return (

        <div className="page">

            <div className="auth-container">

                <h1>
                    Login
                </h1>


                <form
                    onSubmit={
                        handleSubmit
                    }
                >

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={
                            (event) =>
                                setEmail(
                                    event.target.value
                                )
                        }
                        required
                    />


                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={
                            (event) =>
                                setPassword(
                                    event.target.value
                                )
                        }
                        required
                    />


                    {
                        error && (

                            <p className="error-message">

                                {
                                    error
                                }

                            </p>

                        )
                    }


                    <button
                        type="submit"
                        disabled={loading}
                    >

                        {
                            loading
                                ? "Logging in..."
                                : "Login"
                        }

                    </button>

                </form>

            </div>

        </div>

    );

};


export default Login;
