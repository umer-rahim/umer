const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const file = path.join(__dirname, "data.json");

// PRODUCT DATABASE
// Prices are controlled by the server.

const products = {
    tshirt1: { name: "Basic Cotton T-Shirt", price: 2990 },
    tshirt2: { name: "Printed T-Shirt", price: 3490 },
    tshirt3: { name: "Graphic T-Shirt", price: 3990 },

    shirt1: { name: "Casual Shirt", price: 4990 },
    shirt2: { name: "Denim Shirt", price: 5490 },
    shirt3: { name: "Oxford Shirt", price: 5990 },

    trouser1: { name: "Straight Fit Pants", price: 4990 },
    trouser2: { name: "Relaxed Trousers", price: 5490 },
    trouser3: { name: "Classic Trousers", price: 5990 }
};

// CREATE DATABASE IF MISSING
if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
}

app.use(express.json({ limit: "20kb" }));

// PROTECT DATABASE FILE
app.use("/data.json", (req, res) => {
    res.status(404).send("Not Found");
});

// OPEN WEBSITE
app.use(express.static(__dirname));

// SAVE ORDER
app.post("/save-order", (req, res) => {

    try {

        const {
            fullName,
            email,
            phone,
            city,
            address,
            items
        } = req.body || {};

        // VALIDATE CUSTOMER INFORMATION

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof city !== "string" ||
            typeof address !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid customer information."
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();
        const cleanCity = city.trim();
        const cleanAddress = address.trim();

        if (
            cleanName.length < 2 ||
            cleanName.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            cleanEmail.length > 254 ||
            !/^[0-9+\-()\s]{7,20}$/.test(cleanPhone) ||
            cleanCity.length < 2 ||
            cleanCity.length > 100 ||
            cleanAddress.length < 5 ||
            cleanAddress.length > 500
        ) {
            return res.status(400).json({
                message: "Please enter valid customer details."
            });
        }

        // VALIDATE PRODUCTS

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 9
        ) {
            return res.status(400).json({
                message: "Your shopping cart is empty or invalid."
            });
        }

        let total = 0;
        let orderItems = [];
        let totalQuantity = 0;

        for (const item of items) {

            if (
                !item ||
                typeof item.id !== "string" ||
                !products[item.id] ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 20
            ) {
                return res.status(400).json({
                    message: "Invalid product or quantity."
                });
            }

            const product = products[item.id];

            const subtotal = product.price * item.quantity;

            total += subtotal;
            totalQuantity += item.quantity;

            orderItems.push({

                id: item.id,

                name: product.name,

                price: product.price,

                quantity: item.quantity,

                subtotal: subtotal

            });

        }

        if (totalQuantity > 50) {
            return res.status(400).json({
                message: "Maximum order quantity is 50."
            });
        }

        // READ EXISTING ORDERS

        const orders = JSON.parse(
            fs.readFileSync(file, "utf8")
        );

        if (!Array.isArray(orders)) {
            throw new Error("Invalid order database.");
        }

        // CREATE ORDER

        const order = {

            id: Date.now().toString(),

            fullName: cleanName,

            email: cleanEmail,

            phone: cleanPhone,

            city: cleanCity,

            address: cleanAddress,

            items: orderItems,

            total: total,

            date: new Date().toISOString()

        };

        // SAVE ORDER

        orders.push(order);

        fs.writeFileSync(
            file,
            JSON.stringify(orders, null, 2),
            "utf8"
        );

        console.log("New order received:", order.id);

        res.status(201).json({

            message: "Purchase successful!",

            orderId: order.id

        });

    } catch (error) {

        console.error("Order Error:", error);

        res.status(500).json({

            message: "Server error. Please try again."

        });

    }

});

// SERVER
app.listen(PORT, () => {

    console.log("--------------------------------");

    console.log("ONLINE STORE SERVER STARTED");

    console.log("Website: http://localhost:" + PORT + "/home.html");

    console.log("--------------------------------");

});