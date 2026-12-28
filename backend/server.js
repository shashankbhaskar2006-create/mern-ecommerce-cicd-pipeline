import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import http from "http";

import { Server } from "socket.io";

import connectDB
    from "./config/db.js";

import authRoutes
    from "./routes/authRoutes.js";

import productRoutes
    from "./routes/productRoutes.js";

import cartRoutes
    from "./routes/cartRoutes.js";

import orderRoutes
    from "./routes/orderRoutes.js";

import wishlistRoutes
    from "./routes/wishlistRoutes.js";

import paymentRoutes
    from "./routes/paymentRoutes.js";

import adminRoutes
    from "./routes/adminRoutes.js";


const app =
    express();


const server =
    http.createServer(app);


const io =
    new Server(
        server,
        {
            cors: {
                origin:
                    "http://localhost:5173",

                methods: [
                    "GET",
                    "POST",
                    "PUT",
                    "DELETE"
                ]
            }
        }
    );


connectDB();


app.use(
    cors({
        origin:
            "http://localhost:5173"
    })
);


app.use(
    express.json()
);


app.use(
    "/uploads",
    express.static(
        path.join(
            process.cwd(),
            "uploads"
        )
    )
);


io.on(
    "connection",
    (socket) => {

        console.log(
            "Socket connected:",
            socket.id
        );


        socket.on(
            "joinAdmin",
            () => {

                socket.join(
                    "adminRoom"
                );

                console.log(
                    "Admin joined adminRoom:",
                    socket.id
                );

            }
        );


        socket.on(
            "disconnect",
            () => {

                console.log(
                    "Socket disconnected:",
                    socket.id
                );

            }
        );

    }
);


app.set(
    "io",
    io
);


app.get(
    "/",
    (req, res) => {

        res.json({
            message:
                "E-Commerce API is running"
        });

    }
);


app.use(
    "/api/auth",
    authRoutes
);


app.use(
    "/api/products",
    productRoutes
);


app.use(
    "/api/cart",
    cartRoutes
);


app.use(
    "/api/orders",
    orderRoutes
);


app.use(
    "/api/wishlist",
    wishlistRoutes
);


app.use(
    "/api/payments",
    paymentRoutes
);


app.use(
    "/api/admin",
    adminRoutes
);


const PORT =
    process.env.PORT || 5000;


server.listen(
    PORT,
    () => {

        console.log(
            `Server running on port ${PORT}`
        );

    }
);
