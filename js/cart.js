/**
 * QuickBites — Shared Cart Manager
 * Uses localStorage to persist cart state across all pages.
 */

const CartManager = (() => {
  const CART_KEY = 'qb_cart';
  const RESTAURANT_KEY = 'qb_cart_restaurant';

  // Sample menu data (shared source of truth for the demo)
  const MENU_DATA = [
    // Pizza
    { id: 1, name: 'Margherita Pizza', description: 'Classic pizza with fresh mozzarella, San Marzano tomatoes, and basil on a thin crust.', price: 299, category: 'Pizza', image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400&q=80', veg: true, spicy: false, rating: 4.8, time: '20 min', restaurant: 'Pizza Paradise', available: true },
    { id: 2, name: 'Pepperoni Feast', description: 'Loaded with double pepperoni, mozzarella, and oregano on hand-tossed dough.', price: 449, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80', veg: false, spicy: false, rating: 4.7, time: '25 min', restaurant: 'Pizza Paradise', available: true },
    { id: 3, name: 'BBQ Chicken Pizza', description: 'Smoky BBQ sauce, grilled chicken, red onions, and cilantro on a golden crust.', price: 499, category: 'Pizza', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80', veg: false, spicy: false, rating: 4.6, time: '25 min', restaurant: 'Pizza Paradise', available: true },
    { id: 4, name: 'Veggie Supreme', description: 'Bell peppers, mushrooms, olives, corn, onion, and jalapeños with extra cheese.', price: 399, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80', veg: true, spicy: true, rating: 4.5, time: '22 min', restaurant: 'Pizza Paradise', available: true },

    // Burgers
    { id: 5, name: 'Classic Smash Burger', description: 'Double smashed beef patties, American cheese, pickles, and special sauce.', price: 249, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80', veg: false, spicy: false, rating: 4.9, time: '15 min', restaurant: 'Burger Barn', available: true },
    { id: 6, name: 'Truffle Mushroom Burger', description: 'Wagyu beef patty, truffle aioli, sautéed mushrooms, and gruyère cheese.', price: 549, category: 'Burgers', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80', veg: false, spicy: false, rating: 4.8, time: '20 min', restaurant: 'Burger Barn', available: true },
    { id: 7, name: 'Crispy Chicken Burger', description: 'Crispy fried chicken, coleslaw, jalapeños, and honey mustard glaze.', price: 299, category: 'Burgers', image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&q=80', veg: false, spicy: true, rating: 4.7, time: '15 min', restaurant: 'Burger Barn', available: true },
    { id: 8, name: 'Paneer Tikka Burger', description: 'Spiced paneer patty, mint chutney, onion rings, and fresh lettuce.', price: 199, category: 'Burgers', image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&q=80', veg: true, spicy: true, rating: 4.6, time: '15 min', restaurant: 'Burger Barn', available: true },

    // Biryani
    { id: 9, name: 'Hyderabadi Chicken Biryani', description: 'Slow-cooked basmati rice layered with spiced chicken, saffron, and fried onions.', price: 349, category: 'Biryani', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80', veg: false, spicy: true, rating: 4.9, time: '30 min', restaurant: 'Biryani House', available: true },
    { id: 10, name: 'Mutton Biryani', description: 'Tender mutton pieces with aromatic spices, mint, and long-grain basmati rice.', price: 449, category: 'Biryani', image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?w=400&q=80', veg: false, spicy: true, rating: 4.8, time: '35 min', restaurant: 'Biryani House', available: true },
    { id: 11, name: 'Veg Dum Biryani', description: 'Mixed vegetables and paneer cooked in fragrant rice with whole spices.', price: 249, category: 'Biryani', image: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&q=80', veg: true, spicy: false, rating: 4.5, time: '25 min', restaurant: 'Biryani House', available: true },

    // Sushi
    { id: 12, name: 'Salmon Nigiri Set', description: 'Fresh Atlantic salmon on seasoned sushi rice, served with wasabi and ginger.', price: 599, category: 'Sushi', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&q=80', veg: false, spicy: false, rating: 4.9, time: '20 min', restaurant: 'Sakura Sushi', available: true },
    { id: 13, name: 'Dragon Roll', description: 'Tempura shrimp, avocado, cucumber, and eel sauce with tobiko topping.', price: 649, category: 'Sushi', image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&q=80', veg: false, spicy: false, rating: 4.8, time: '25 min', restaurant: 'Sakura Sushi', available: true },

    // Desserts
    { id: 14, name: 'Molten Lava Cake', description: 'Warm chocolate fondant with a gooey center, served with vanilla ice cream.', price: 299, category: 'Desserts', image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400&q=80', veg: true, spicy: false, rating: 4.9, time: '15 min', restaurant: 'Sweet Indulgence', available: true },
    { id: 15, name: 'Tiramisu', description: 'Classic Italian coffee-flavoured dessert with mascarpone and cocoa.', price: 349, category: 'Desserts', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&q=80', veg: true, spicy: false, rating: 4.8, time: '10 min', restaurant: 'Sweet Indulgence', available: true },
    { id: 16, name: 'Gulab Jamun', description: 'Soft milk dumplings soaked in rose-scented sugar syrup.', price: 149, category: 'Desserts', image: 'https://images.unsplash.com/photo-1666190060105-f tried-gulab-jamun?w=400&q=80', veg: true, spicy: false, rating: 4.7, time: '10 min', restaurant: 'Sweet Indulgence', available: true },

    // Drinks
    { id: 17, name: 'Mango Lassi', description: 'Creamy yogurt blended with ripe Alphonso mangoes and a hint of cardamom.', price: 129, category: 'Drinks', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400&q=80', veg: true, spicy: false, rating: 4.7, time: '5 min', restaurant: 'Fresh Sips', available: true },
    { id: 18, name: 'Cold Brew Coffee', description: 'Slow-steeped premium Arabica coffee served over ice.', price: 199, category: 'Drinks', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80', veg: true, spicy: false, rating: 4.6, time: '5 min', restaurant: 'Fresh Sips', available: true },
    { id: 19, name: 'Fresh Watermelon Juice', description: 'Cold-pressed watermelon with a squeeze of lime and fresh mint.', price: 99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=400&q=80', veg: true, spicy: false, rating: 4.5, time: '5 min', restaurant: 'Fresh Sips', available: true },

    // Pasta
    { id: 20, name: 'Truffle Carbonara', description: 'Creamy egg-based sauce with pancetta, parmesan, and black truffle oil.', price: 449, category: 'Pasta', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400&q=80', veg: false, spicy: false, rating: 4.9, time: '20 min', restaurant: 'Italian Corner', available: true },
    { id: 21, name: 'Penne Arrabbiata', description: 'Spicy tomato sauce with garlic, red chili flakes, and fresh basil.', price: 299, category: 'Pasta', image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&q=80', veg: true, spicy: true, rating: 4.6, time: '18 min', restaurant: 'Italian Corner', available: true },

    // Fast Food
    { id: 22, name: 'Loaded Nachos', description: 'Crispy tortilla chips with cheese sauce, jalapeños, salsa, and sour cream.', price: 249, category: 'Fast Food', image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400&q=80', veg: true, spicy: true, rating: 4.5, time: '12 min', restaurant: 'SnackZone', available: true },
    { id: 23, name: 'Chicken Tacos', description: 'Soft tortillas with seasoned chicken, fresh pico de gallo, and lime crema.', price: 299, category: 'Fast Food', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=80', veg: false, spicy: true, rating: 4.7, time: '15 min', restaurant: 'SnackZone', available: true },
    { id: 24, name: 'French Fries Supreme', description: 'Crispy golden fries topped with truffle mayo, parmesan, and herbs.', price: 179, category: 'Fast Food', image: 'https://images.unsplash.com/photo-1630384060421-cb20aeb21e76?w=400&q=80', veg: true, spicy: false, rating: 4.4, time: '10 min', restaurant: 'SnackZone', available: true },
  ];

  // Sample restaurant data
  const RESTAURANT_DATA = [
    { id: 1, name: 'Namma Spice House', cuisine: 'South Indian', image: './images/Namma spice House restaurant 1.png', logo:'🍽️', rating: 4.7, reviews: 342, time: '20-25 min', distance: '1.2 km', costForTwo: 400, status: 'open', address:'BTM Layout, Bangalore' },
    { id: 2, name: 'Bangalore Biryani Kitchen', cuisine: 'Donne Biryani • Hyderabadi', image: './images/Bangalore Biriyani kitchen restaurant 2.png',logo:'🍛', rating: 4.8, reviews: 518, time: '15-20 min', distance: '0.8 km', costForTwo: 350, status: 'open', address:'Koramangala, Bangalore' },
    { id: 3, name: 'Royal Tandoor', cuisine: 'North Indian • Tandoori', image: './images/Royal Tandoor restaurant 3.png',logo:'🔥', rating: 4.9, reviews: 876, time: '30-35 min', distance: '2.5 km', costForTwo: 500, status: 'open', address:'Indiranagar, Bangalore' },
    { id: 4, name: 'Urban Pizza Studio', cuisine: 'Italian • Pizza', image: './images/urban Pizza Studio restaurant 4.png', logo:'🍕', rating: 4.8, reviews: 234, time: '20-30 min', distance: '3.0 km', costForTwo: 800, status: 'open', address:'HSR Layout, Bangalore' },
    { id: 5, name: 'Smoke House Grill', cuisine: 'Burgers • BBQ', image: './images/Smoke House GRILL restaurant 5.png', logo:'🍔', rating: 4.7, reviews: 412, time: '15-20 min', distance: '1.5 km', costForTwo: 300, status: 'open', address:'Whitefield, Bangalore' },
    { id: 6, name: 'Garden City Cafe', cuisine: 'Cafe • Desserts', image: './images/Garden City cafe restaurant 6.png', logo:'☕', rating: 4.6, reviews: 189, time: '20-25 min', distance: '2.0 km', costForTwo: 600, status: 'open', address:'Jayanagar, Bangalore' },
    
  ];

  // Coupons data
  const COUPON_DATA = {
    'FIRST50': { discount: 50, type: 'percentage', maxDiscount: 150, minOrder: 200, description: '50% off up to ₹150' },
    'BOGO': { discount: 100, type: 'flat', maxDiscount: 100, minOrder: 300, description: '₹100 flat off' },
    'FREEDEL': { discount: 40, type: 'flat', maxDiscount: 40, minOrder: 0, description: 'Free delivery' },
    'WEEKEND': { discount: 30, type: 'percentage', maxDiscount: 200, minOrder: 499, description: '30% off up to ₹200' },
    'QUICK20': { discount: 20, type: 'percentage', maxDiscount: 100, minOrder: 150, description: '20% off up to ₹100' },
  };

  function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    if (window.updateCartBadgeGlobal) window.updateCartBadgeGlobal();
  }

  function addItem(menuItemId) {
    const cart = getCart();
    const existing = cart.find(item => item.id === menuItemId);
    
    if (existing) {
      existing.quantity++;
    } else {
      const menuItem = MENU_DATA.find(m => m.id === menuItemId);
      if (menuItem) {
        cart.push({
          id: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          image: menuItem.image,
          veg: menuItem.veg,
          restaurant: menuItem.restaurant,
          description: menuItem.description,
          quantity: 1
        });
      }
    }
    saveCart(cart);
    return getCart();
  }

  function removeItem(menuItemId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== menuItemId);
    saveCart(cart);
    return cart;
  }

  function updateQuantity(menuItemId, quantity) {
    const cart = getCart();
    const item = cart.find(i => i.id === menuItemId);
    if (item) {
      if (quantity <= 0) {
        return removeItem(menuItemId);
      }
      item.quantity = quantity;
    }
    saveCart(cart);
    return getCart();
  }

  function getItemQuantity(menuItemId) {
    const cart = getCart();
    const item = cart.find(i => i.id === menuItemId);
    return item ? item.quantity : 0;
  }

  function getTotalItems() {
    return getCart().reduce((sum, i) => sum + i.quantity, 0);
  }

  function getSubtotal() {
    return getCart().reduce((sum, i) => sum + (i.price * i.quantity), 0);
  }

  function getDeliveryFee() {
    const subtotal = getSubtotal();
    if (subtotal === 0) return 0;
    if (subtotal >= 500) return 0; // Free delivery above ₹500
    return 40;
  }

  function getTaxes() {
    return Math.round(getSubtotal() * 0.05); // 5% tax
  }

  function applyCoupon(code) {
    const coupon = COUPON_DATA[code.toUpperCase()];
    if (!coupon) return { success: false, message: 'Invalid coupon code' };
    
    const subtotal = getSubtotal();
    if (subtotal < coupon.minOrder) {
      return { success: false, message: `Minimum order ₹${coupon.minOrder} required` };
    }

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = Math.round(subtotal * coupon.discount / 100);
      discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = coupon.discount;
    }

    localStorage.setItem('qb_coupon', JSON.stringify({ code: code.toUpperCase(), discount, description: coupon.description }));
    return { success: true, discount, message: `${coupon.description} — You save ₹${discount}!` };
  }

  function getAppliedCoupon() {
    return JSON.parse(localStorage.getItem('qb_coupon'));
  }

  function removeCoupon() {
    localStorage.removeItem('qb_coupon');
  }

  function getGrandTotal() {
    const coupon = getAppliedCoupon();
    const discount = coupon ? coupon.discount : 0;
    return getSubtotal() + getDeliveryFee() + getTaxes() - discount;
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem('qb_coupon');
    if (window.updateCartBadgeGlobal) window.updateCartBadgeGlobal();
  }

  function getMenuData() {
    return MENU_DATA;
  }

  function getMenuByCategory(category) {
    if (!category || category === 'All') return MENU_DATA;
    return MENU_DATA.filter(item => item.category === category);
  }

  function getRestaurantData() {
    return RESTAURANT_DATA;
  }

  function getRestaurantById(id) {
    return RESTAURANT_DATA.find(r => r.id === parseInt(id));
  }

  function getMenuByRestaurant(restaurantName) {
    return MENU_DATA.filter(item => item.restaurant === restaurantName);
  }

  function getCouponData() {
    return COUPON_DATA;
  }

  // Place order (mock — stores order summary)
  function placeOrder(address, paymentMethod) {
    const orderId = 'QB-' + Math.floor(10000 + Math.random() * 90000);
    const cart = getCart();
    const order = {
      orderId,
      items: cart,
      subtotal: getSubtotal(),
      delivery: getDeliveryFee(),
      tax: getTaxes(),
      discount: getAppliedCoupon() ? getAppliedCoupon().discount : 0,
      total: getGrandTotal(),
      address,
      paymentMethod,
      status: 'confirmed',
      placedAt: new Date().toISOString(),
      restaurant: cart.length > 0 ? cart[0].restaurant : 'N/A'
    };
    localStorage.setItem('qb_current_order', JSON.stringify(order));
    clearCart();
    return order;
  }

  function getCurrentOrder() {
    return JSON.parse(localStorage.getItem('qb_current_order'));
  }

  return {
    getCart,
    addItem,
    removeItem,
    updateQuantity,
    getItemQuantity,
    getTotalItems,
    getSubtotal,
    getDeliveryFee,
    getTaxes,
    applyCoupon,
    getAppliedCoupon,
    removeCoupon,
    getGrandTotal,
    clearCart,
    getMenuData,
    getMenuByCategory,
    getRestaurantData,
    getRestaurantById,
    getMenuByRestaurant,
    getCouponData,
    placeOrder,
    getCurrentOrder
  };
})();
