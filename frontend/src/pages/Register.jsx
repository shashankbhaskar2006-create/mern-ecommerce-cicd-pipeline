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


const Register = () => {

    const navigate =
        useNavigate();


    const [
        name,
        setName
    ] = useState("");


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

                        `${API_URL}/api/auth/register`,

                        {
                            name,
                            email,
                            password
                        }

                    );


                console.log(
                    response.data
                );


                alert(
                    "Registration successful"
                );


                navigate("/login");


            } catch (error) {

                console.error(
                    error
                );


                setError(

                    error.response?.data?.message ||
                    "Registration failed"

                );

            } finally {

                setLoading(false);

            }

        };


    return (

        <div className="page">

            <div className="auth-container">

                <h1>
                    Register
                </h1>


                <form
                    onSubmit={
                        handleSubmit
                    }
                >

                    <input
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={
                            (event) =>
                                setName(
                                    event.target.value
                                )
                        }
                        required
                    />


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
                                ? "Registering..."
                                : "Register"
                        }

                    </button>

                </form>

            </div>

        </div>

    );

};


export default Register;
