const checkoutProducts = {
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

let checkoutCart = {};

try {
    checkoutCart =
        JSON.parse(localStorage.getItem("onlineStoreCart")) || {};
} catch {
    checkoutCart = {};
}

function priceFormat(price) {
    return "PKR " + Number(price).toLocaleString("en-PK");
}

// DISPLAY ORDER
function displayCheckout() {

    const itemsContainer = document.getElementById("checkoutItems");
    const totalElement = document.getElementById("checkoutTotal");
    const submitButton = document.getElementById("placeOrderBtn");

    itemsContainer.innerHTML = "";

    let total = 0;
    let count = 0;

    Object.keys(checkoutCart).forEach(id => {

        const product = checkoutProducts[id];

        if (!product) return;

        const quantity = checkoutCart[id].quantity;

        if (!Number.isInteger(quantity) || quantity < 1) return;

        count += quantity;

        const subtotal = product.price * quantity;

        total += subtotal;

        const row = document.createElement("div");
        row.className = "summary-item";

        const name = document.createElement("span");
        name.textContent = product.name + " × " + quantity;

        const amount = document.createElement("strong");
        amount.textContent = priceFormat(subtotal);

        row.append(name, amount);

        itemsContainer.appendChild(row);

    });

    if (count === 0) {

        const empty = document.createElement("p");
        empty.textContent = "Your cart is empty. Please add products first.";

        itemsContainer.appendChild(empty);

        submitButton.disabled = true;

    } else {

        submitButton.disabled = false;

    }

    totalElement.textContent = priceFormat(total);
}

// SUBMIT ORDER
document.getElementById("checkoutForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = document.getElementById("checkoutMessage");
    const submitButton = document.getElementById("placeOrderBtn");

    const items = Object.keys(checkoutCart)
        .filter(id =>
            checkoutProducts[id] &&
            Number.isInteger(checkoutCart[id].quantity) &&
            checkoutCart[id].quantity > 0
        )
        .map(id => ({
            id: id,
            quantity: checkoutCart[id].quantity
        }));

    if (items.length === 0) {

        message.textContent = "Your cart is empty!";
        message.className = "error";

        return;
    }

    const orderData = {

        fullName: document.getElementById("fullName").value.trim(),

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        city: document.getElementById("city").value.trim(),

        address: document.getElementById("address").value.trim(),

        items: items

    };

    submitButton.disabled = true;
    submitButton.textContent = "PROCESSING...";

    message.textContent = "";
    message.className = "";

    try {

        const response = await fetch("/save-order", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(orderData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order failed.");
        }

        message.textContent =
            result.message + " Order ID: " + result.orderId;

        message.className = "success";

        // CLEAR CART AFTER SUCCESS
        localStorage.removeItem("onlineStoreCart");

        checkoutCart = {};

        displayCheckout();

        document.getElementById("checkoutForm").reset();

        submitButton.textContent = "ORDER PLACED";

    } catch (error) {

        message.textContent =
            error.message || "Unable to connect to the server.";

        message.className = "error";

        submitButton.disabled = false;
        submitButton.textContent = "PLACE ORDER";

    }

});

// INITIALIZE
displayCheckout();