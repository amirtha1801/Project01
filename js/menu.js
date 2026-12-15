/* ==========================================
   QuickBites Premium Menu
   menu.js
========================================== */

const menuGrid = document.getElementById("menu-grid");
const categoryTabs = document.querySelectorAll(".category-tab");

let cart = JSON.parse(localStorage.getItem("quickbitesCart")) || [];

const menuItems = [

{
    id:1,
    name:"Royal Chicken Biryani",
    category:"biryani",
    price:349,
    rating:4.9,
    image:"images/Hero biriyani menu.png",
    badge:"BESTSELLER",
    description:"Authentic Hyderabadi dum biryani cooked with aromatic basmati rice."
},

{
    id:2,
    name:"Margherita Pizza",
    category:"pizza",
    price:299,
    rating:4.8,
    image:"images/pizza.png",
    badge:"CHEF SPECIAL",
    description:"Classic Italian pizza topped with mozzarella cheese."
},

{
    id:3,
    name:"Smoked Chicken Burger",
    category:"burgers",
    price:259,
    rating:4.7,
    image:"images/hero-burger.png",
    badge:"HOT",
    description:"Juicy grilled chicken burger with cheddar cheese."
},

{
    id:4,
    name:"Creamy Alfredo Pasta",
    category:"pasta",
    price:289,
    rating:4.8,
    image:"images/pasta.png",
    badge:"NEW",
    description:"Rich creamy Alfredo sauce with parmesan cheese."
},

{
    id:5,
    name:"Dragon Sushi Roll",
    category:"sushi",
    price:449,
    rating:4.9,
    image:"images/sushi.png",
    badge:"PREMIUM",
    description:"Fresh sushi roll topped with avocado and salmon."
},

{
    id:6,
    name:"Belgian Ice Cream",
    category:"desserts",
    price:179,
    rating:4.8,
    image:"images/icecream.png",
    badge:"SWEET",
    description:"Premium Belgian chocolate ice cream."
},

{
    id:7,
    name:"Fresh Mango Shake",
    category:"drinks",
    price:149,
    rating:4.7,
    image:"images/drink.png",
    badge:"COOL",
    description:"Fresh Alphonso mango blended with chilled milk."
},

{
    id:8,
    name:"French Fries",
    category:"fast food",
    price:129,
    rating:4.6,
    image:"images/fries.png",
    badge:"CRISPY",
    description:"Golden crispy fries served with spicy dip."
}

];
document.addEventListener("DOMContentLoaded", () => {

    renderMenu();

    updateCartBadge();

    updateStickyCart();

});
function renderMenu(category = "all") {

    menuGrid.innerHTML = "";

    const filteredItems =
        category === "all"
            ? menuItems
            : menuItems.filter(item => item.category === category);

    filteredItems.forEach(item => {

        const cartItem = cart.find(food => food.id === item.id);

        const actionHTML = cartItem
            ? `
            <div class="quantity-selector">

                <button class="qty-btn qty-minus" data-id="${item.id}">
                    −
                </button>

                <div class="qty-value">
                    ${cartItem.quantity}
                </div>

                <button class="qty-btn qty-plus" data-id="${item.id}">
                    +
                </button>

            </div>
            `
            : `
            <button class="btn-add" data-id="${item.id}">
                Add +
            </button>
            `;

        const card = document.createElement("div");

        card.className = "menu-card";

        card.innerHTML = `

            <div class="menu-image-wrapper">

                <img
                    src="${item.image}"
                    class="menu-image"
                    alt="${item.name}"
                >

                <span class="menu-badge">
                    ${item.badge}
                </span>

            </div>

            <div class="menu-content">

                <div class="menu-top">

                    <h3 class="menu-name">
                        ${item.name}
                    </h3>

                    <span class="menu-rating">
                        ⭐ ${item.rating}
                    </span>

                </div>

                <p class="menu-description">
                    ${item.description}
                </p>

                <div class="menu-bottom">

                    <div class="menu-price">
                        ₹${item.price}
                    </div>

                    ${actionHTML}

                </div>

            </div>

        `;

        menuGrid.appendChild(card);

    });

    attachCartEvents();

}
/* ==========================================
   CART FUNCTIONS
========================================== */

function updateCartBadge() {

    const badge = document.getElementById("cart-badge");

    if (!badge) return;

    let count = 0;

    cart.forEach(item => {

        count += item.quantity;

    });

    badge.textContent = count;

}



function updateStickyCart() {

    const stickyBar = document.getElementById("sticky-cart-bar");

    const itemCount = document.getElementById("cart-bar-count");

    const subtotal = document.getElementById("cart-bar-subtotal");

    if (!stickyBar) return;

    let totalItems = 0;

    let totalPrice = 0;

    cart.forEach(item => {

        totalItems += item.quantity;

        totalPrice += item.quantity * item.price;

    });

    itemCount.textContent = totalItems;

    subtotal.textContent = totalPrice;

    if (totalItems > 0) {

        stickyBar.classList.add("visible");

    } else {

        stickyBar.classList.remove("visible");

    }

}



/* ==========================================
   ADD TO CART
========================================== */

function addToCart(id) {

    const existing = cart.find(item => item.id === id);

    if (existing) {

        existing.quantity++;

    } else {

        const food = menuItems.find(item => item.id === id);

        cart.push({

            ...food,

            quantity: 1

        });

    }

    localStorage.setItem("quickbitesCart", JSON.stringify(cart));

    renderMenu();

    updateCartBadge();

    updateStickyCart();

}



/* ==========================================
   INCREASE
========================================== */

function increaseQuantity(id) {

    const item = cart.find(food => food.id === id);

    if (item) {

        item.quantity++;

    }

    localStorage.setItem("quickbitesCart", JSON.stringify(cart));

    renderMenu();

    updateCartBadge();

    updateStickyCart();

}



/* ==========================================
   DECREASE
========================================== */

function decreaseQuantity(id) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.quantity--;

    if (item.quantity <= 0) {

        cart = cart.filter(food => food.id !== id);

    }

    localStorage.setItem("quickbitesCart", JSON.stringify(cart));

    renderMenu();

    updateCartBadge();

    updateStickyCart();

}
/* ==========================================
   BUTTON EVENTS
========================================== */

function attachCartEvents() {

    document.querySelectorAll(".btn-add").forEach(button => {

        button.onclick = function () {

            addToCart(Number(this.dataset.id));

        };

    });



    document.querySelectorAll(".qty-plus").forEach(button => {

        button.onclick = function () {

            increaseQuantity(Number(this.dataset.id));

        };

    });



    document.querySelectorAll(".qty-minus").forEach(button => {

        button.onclick = function () {

            decreaseQuantity(Number(this.dataset.id));

        };

    });

}
/* ==========================================
   CATEGORY FILTER
========================================== */

let currentCategory = "all";

categoryTabs.forEach(tab => {

    tab.addEventListener("click", function () {

        categoryTabs.forEach(btn =>
            btn.classList.remove("active")
        );

        this.classList.add("active");

        currentCategory = this.dataset.category;

        menuGrid.classList.add("fade-out");

        setTimeout(() => {

            renderMenu(currentCategory);

            menuGrid.classList.remove("fade-out");

            menuGrid.classList.add("fade-in");

            setTimeout(() => {

                menuGrid.classList.remove("fade-in");

            },300);

        },250);

    });

});
/* ==========================================
   SEARCH
========================================== */

const searchInput = document.getElementById("menu-search");

if(searchInput){

    searchInput.addEventListener("keyup",function(){

        const keyword = this.value.toLowerCase();

        document.querySelectorAll(".menu-card").forEach(card=>{

            const name = card.querySelector(".menu-name")
                             .textContent
                             .toLowerCase();

            if(name.includes(keyword)){

                card.style.display="flex";

            }

            else{

                card.style.display="none";

            }

        });

    });

}
/* ==========================================
   WISHLIST
========================================== */

let wishlist = JSON.parse(localStorage.getItem("quickbitesWishlist")) || [];

document.addEventListener("click", function (e) {

    const fav = e.target.closest(".favorite-btn");

    if (!fav) return;

    const id = Number(fav.dataset.id);

    if (wishlist.includes(id)) {

        wishlist = wishlist.filter(item => item !== id);

        fav.classList.remove("active");

        showToast("Removed from favourites ❤️");

    } else {

        wishlist.push(id);

        fav.classList.add("active");

        showToast("Added to favourites ❤️");

    }

    localStorage.setItem(
        "quickbitesWishlist",
        JSON.stringify(wishlist)
    );

});


/* ==========================================
   TOAST
========================================== */

function showToast(message){

    let toast=document.querySelector(".toast");

    if(!toast){

        toast=document.createElement("div");

        toast.className="toast";

        document.body.appendChild(toast);

    }

    toast.innerHTML=message;

    toast.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer=setTimeout(()=>{

        toast.classList.remove("show");

    },2200);

}


/* ==========================================
   SHOW TOAST WHEN ADDING
========================================== */

const oldAddToCart=addToCart;

addToCart=function(id){

    oldAddToCart(id);

    showToast("Added to Cart 🛒");

};