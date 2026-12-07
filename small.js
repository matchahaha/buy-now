// ===============================
// PRODUCTS
// ===============================

const products = [

    {
        id: 1,
        name: "Classic T-Shirt",
        price: 499,
        category: "clothing",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
    },

    {
        id: 2,
        name: "Denim Jacket",
        price: 1299,
        category: "clothing",
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5"
    },

    {
        id: 3,
        name: "Wireless Headphones",
        price: 1599,
        category: "electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
    },

    {
        id: 4,
        name: "Smart Watch",
        price: 1999,
        category: "electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30"
    },

    {
        id: 5,
        name: "Leather Wallet",
        price: 599,
        category: "accessories",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93"
    },

    {
        id: 6,
        name: "Sunglasses",
        price: 399,
        category: "accessories",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083"
    }

];


// ===============================
// CART
// ===============================

let cart = [];


// ===============================
// DISPLAY PRODUCTS
// ===============================

function displayProducts(productList) {

    const container =
        document.getElementById("product-container");

    container.innerHTML = "";

    if (productList.length === 0) {

        container.innerHTML =
            "<p>No products found.</p>";

        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `

            <img
                src="${product.image}"
                alt="${product.name}"
            >

            <div class="product-info">

                <h3>
                    ${product.name}
                </h3>

                <p>
                    Category: ${product.category}
                </p>

                <div class="price">
                    ₱${product.price.toLocaleString()}
                </div>

                <button
                    class="add-btn"
                    onclick="addToCart(${product.id})"
                >
                    Add to Cart
                </button>

            </div>
        `;

        container.appendChild(card);

    });
}


// ===============================
// ADD TO CART
// ===============================

function addToCart(id) {

    const product = products.find(
        product => product.id === id
    );

    const existingProduct = cart.find(
        item => item.id === id
    );

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    updateCart();

    alert(product.name + " added to cart!");
}


// ===============================
// UPDATE CART
// ===============================

function updateCart() {

    const cartItems =
        document.getElementById("cart-items");

    const cartCount =
        document.getElementById("cart-count");

    const cartTotal =
        document.getElementById("cart-total");

    cartItems.innerHTML = "";

    let total = 0;

    let count = 0;


    cart.forEach(item => {

        total += item.price * item.quantity;

        count += item.quantity;


        const div =
            document.createElement("div");

        div.className = "cart-item";

        div.innerHTML = `

            <div>

                <strong>
                    ${item.name}
                </strong>

                <br>

                ₱${item.price.toLocaleString()}

            </div>


            <div class="quantity">

                <button
                    onclick="changeQuantity(${item.id}, -1)"
                >
                    -
                </button>

                <span>
                    ${item.quantity}
                </span>

                <button
                    onclick="changeQuantity(${item.id}, 1)"
                >
                    +
                </button>

            </div>
        `;

        cartItems.appendChild(div);

    });


    cartCount.textContent = count;

    cartTotal.textContent =
        total.toLocaleString();

}


// ===============================
// CHANGE QUANTITY
// ===============================

function changeQuantity(id, amount) {

    const item = cart.find(
        product => product.id === id
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {

        cart = cart.filter(
            product => product.id !== id
        );

    }

    updateCart();
}


// ===============================
// OPEN CART
// ===============================

function openCart() {

    document.getElementById(
        "cart-modal"
    ).style.display = "flex";

}


// ===============================
// CLOSE CART
// ===============================

function closeCart() {

    document.getElementById(
        "cart-modal"
    ).style.display = "none";

}


// ===============================
// OPEN CHECKOUT
// ===============================

function openCheckout() {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;
    }

    closeCart();

    document.getElementById(
        "checkout-modal"
    ).style.display = "flex";

}


// ===============================
// CLOSE CHECKOUT
// ===============================

function closeCheckout() {

    document.getElementById(
        "checkout-modal"
    ).style.display = "none";

}


// ===============================
// CHECKOUT
// ===============================

document.getElementById(
    "checkout-form"
).addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const name =
            document.getElementById(
                "customer-name"
            ).value;


        const payment =
            document.getElementById(
                "payment"
            ).value;


        const message =
            document.getElementById(
                "order-message"
            );


        message.textContent =
            "Thank you, " +
            name +
            "! Your order has been placed using " +
            payment +
            ".";


        message.style.color = "green";


        cart = [];

        updateCart();

        this.reset();

    }
);


// ===============================
// SEARCH
// ===============================

function searchProducts() {

    const search =
        document.getElementById(
            "search"
        ).value.toLowerCase();


    const filtered =
        products.filter(product =>
            product.name
                .toLowerCase()
                .includes(search)
        );


    displayProducts(filtered);

}


// ===============================
// FILTER
// ===============================

function filterProducts(category) {

    if (category === "all") {

        displayProducts(products);

        return;
    }


    const filtered =
        products.filter(
            product =>
                product.category === category
        );


    displayProducts(filtered);

}


// ===============================
// INITIAL DISPLAY
// ===============================

displayProducts(products);

updateCart();