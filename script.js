// PRODUCT DATABASE
const products = {
    tshirt1: {
        name: "Basic Cotton T-Shirt",
        price: 2990,
        image: "images/t-shirt 1.webp"
    },

    tshirt2: {
        name: "Printed T-Shirt",
        price: 3490,
        image: "images/t-shirt 2.webp"
    },

    tshirt3: {
        name: "Graphic T-Shirt",
        price: 3990,
        image: "images/t-shirt 3.webp"
    },

    shirt1: {
        name: "Casual Shirt",
        price: 4990,
        image: "images/shirt 1.webp"
    },

    shirt2: {
        name: "Denim Shirt",
        price: 5490,
        image: "images/shirt 2.webp"
    },

    shirt3: {
        name: "Oxford Shirt",
        price: 5990,
        image: "images/shirt 3.webp"
    },

    trouser1: {
        name: "Straight Fit Pants",
        price: 4990,
        image: "images/trouser 1.webp"
    },

    trouser2: {
        name: "Relaxed Trousers",
        price: 5490,
        image: "images/trouser 2.webp"
    },

    trouser3: {
        name: "Classic Trousers",
        price: 5990,
        image: "images/trouser 3.webp"
    }
};

// LOAD CART
let cart = {};

try {
    cart = JSON.parse(localStorage.getItem("onlineStoreCart")) || {};
} catch {
    cart = {};
}

// FORMAT PRICE
function formatPrice(price) {
    return "PKR " + Number(price).toLocaleString("en-PK");
}

// SAVE CART
function saveCart() {
    localStorage.setItem("onlineStoreCart", JSON.stringify(cart));
}

// ADD TO CART
function addToCart(id) {

    if (!products[id]) return;

    if (cart[id]) {
        cart[id].quantity++;
    } else {
        cart[id] = {
            quantity: 1
        };
    }

    saveCart();
    updateCart();

    alert(products[id].name + " added to cart!");
}

// REMOVE PRODUCT
function removeFromCart(id) {

    delete cart[id];

    saveCart();
    updateCart();
}

// CHANGE QUANTITY
function changeQuantity(id, amount) {

    if (!cart[id]) return;

    cart[id].quantity += amount;

    if (cart[id].quantity <= 0) {
        delete cart[id];
    }

    saveCart();
    updateCart();
}

// CLEAR CART
function clearCart() {

    if (!confirm("Are you sure you want to clear your cart?")) {
        return;
    }

    cart = {};

    saveCart();
    updateCart();
}

// CALCULATE TOTAL
function calculateTotal() {

    let total = 0;

    Object.keys(cart).forEach(id => {

        if (products[id]) {
            total += products[id].price * cart[id].quantity;
        }

    });

    return total;
}

// UPDATE CART DISPLAY
function updateCart() {

    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    if (!cartItems) return;

    cartItems.innerHTML = "";

    let count = 0;

    Object.keys(cart).forEach(id => {

        const product = products[id];

        if (!product) return;

        const quantity = cart[id].quantity;

        if (!Number.isInteger(quantity) || quantity <= 0) return;

        count += quantity;

        const item = document.createElement("div");

        item.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = formatPrice(product.price) + " each";

        details.append(name, price);

        const controls = document.createElement("div");

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.setAttribute("aria-label", "Decrease quantity");
        minus.onclick = () => changeQuantity(id, -1);

        const quantityText = document.createElement("span");
        quantityText.textContent = " " + quantity + " ";

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Increase quantity");
        plus.onclick = () => changeQuantity(id, 1);

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.onclick = () => removeFromCart(id);

        controls.append(minus, quantityText, plus, remove);

        const subtotal = document.createElement("strong");
        subtotal.textContent = formatPrice(product.price * quantity);

        item.append(details, controls, subtotal);

        cartItems.appendChild(item);

    });

    if (count === 0) {

        cartItems.textContent = "Your shopping cart is empty.";

    }

    if (cartTotal) {
        cartTotal.textContent = formatPrice(calculateTotal());
    }

    if (cartCount) {
        cartCount.textContent = count;
    }
}

// MOBILE MENU
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });

    navMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
        });

    });
}

// INITIALIZE
updateCart();