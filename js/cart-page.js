/* =============================================
   CART PAGE – cart-page.js
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});

/**
 * Main render function – reads CartManager and builds the UI
 */
function renderCart() {
    const cart = CartManager.getCart();
    const cartItemsWrapper = document.getElementById('cart-items-wrapper');
    const emptyCart = document.getElementById('empty-cart');
    const cartItemsEl = document.getElementById('cart-items');
    const cartRestaurant = document.getElementById('cart-restaurant');

    if (!cart || cart.length === 0) {
        // Show empty state
        cartItemsWrapper.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }

    // Show cart content
    cartItemsWrapper.style.display = 'block';
    emptyCart.style.display = 'none';

    // Show restaurant name (from first item)
    if (cart[0] && cart[0].restaurant) {
        cartRestaurant.innerHTML = `<i class="fas fa-store"></i> Ordering from <strong>${cart[0].restaurant}</strong>`;
    } else {
        cartRestaurant.innerHTML = '';
    }

    // Render cart items
    cartItemsEl.innerHTML = cart.map(item => renderCartItem(item)).join('');

    // Attach event listeners
    attachCartListeners();

    // Update bill
    updateBillSummary();

    // Update coupon display
    updateCouponDisplay();

    // Update global badge
    if (typeof updateCartBadgeGlobal === 'function') {
        updateCartBadgeGlobal();
    }
}

/**
 * Renders a single cart item HTML
 */
function renderCartItem(item) {
    const vegClass = item.isVeg ? 'veg' : 'non-veg';
    const itemTotal = (item.price * item.quantity).toFixed(2);
    const perPrice = item.price.toFixed(2);
    const imgSrc = item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop';

    return `
        <div class="cart-item reveal" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${imgSrc}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">
                    <span class="veg-dot ${vegClass}"></span>
                    ${item.name}
                </div>
                <div class="cart-item-desc">${item.description || ''}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-control">
                    <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
                    <span class="qty-count">${item.quantity}</span>
                    <button class="qty-btn qty-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
                </div>
                <div class="cart-item-price">
                    <div class="price-per">₹${perPrice} each</div>
                    <div class="price-total">₹${itemTotal}</div>
                </div>
                <button class="remove-btn" data-id="${item.id}" aria-label="Remove item">
                    <i class="fas fa-trash-alt"></i> Remove
                </button>
            </div>
        </div>
    `;
}

/**
 * Attaches click listeners to cart controls
 */
function attachCartListeners() {
    // Quantity minus
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.dataset.id;
            const currentQty = CartManager.getItemQuantity(id);
            if (currentQty <= 1) {
                // Remove with animation
                handleRemoveItem(id);
            } else {
                CartManager.updateQuantity(id, currentQty - 1);
                renderCart();
            }
        });
    });

    // Quantity plus
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.dataset.id;
            const currentQty = CartManager.getItemQuantity(id);
            CartManager.updateQuantity(id, currentQty + 1);
            renderCart();
        });
    });

    // Remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.dataset.id;
            handleRemoveItem(id);
        });
    });

    // Apply coupon
    const applyBtn = document.getElementById('apply-coupon');
    if (applyBtn) {
        applyBtn.addEventListener('click', handleApplyCoupon);
    }

    // Coupon input enter key
    const couponInput = document.getElementById('coupon-input');
    if (couponInput) {
        couponInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyCoupon();
            }
        });
    }
}

/**
 * Handles removing an item with animation
 */
function handleRemoveItem(id) {
    const itemEl = document.querySelector(`.cart-item[data-id="${id}"]`);
    if (itemEl) {
        itemEl.classList.add('removing');
        setTimeout(() => {
            CartManager.removeItem(id);
            renderCart();
            if (typeof showNotification === 'function') {
                showNotification('Item removed from cart', 'info');
            }
        }, 400);
    } else {
        CartManager.removeItem(id);
        renderCart();
    }
}

/**
 * Handles coupon application
 */
function handleApplyCoupon() {
    const input = document.getElementById('coupon-input');
    const messageEl = document.getElementById('coupon-message');
    const code = input.value.trim();

    if (!code) {
        messageEl.className = 'coupon-message error';
        messageEl.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a promo code';
        return;
    }

    const result = CartManager.applyCoupon(code);

    if (result && result.success) {
        messageEl.className = 'coupon-message success';
        messageEl.innerHTML = `<i class="fas fa-check-circle"></i> ${result.message || 'Coupon applied successfully!'}`;
        input.value = '';
        updateBillSummary();
        updateCouponDisplay();
        if (typeof showNotification === 'function') {
            showNotification('Coupon applied! 🎉', 'success');
        }
    } else {
        messageEl.className = 'coupon-message error';
        messageEl.innerHTML = `<i class="fas fa-times-circle"></i> ${(result && result.message) || 'Invalid coupon code'}`;
    }
}

/**
 * Shows/hides coupon applied state
 */
function updateCouponDisplay() {
    const coupon = CartManager.getAppliedCoupon();
    const messageEl = document.getElementById('coupon-message');

    // Remove existing applied badge
    const existing = document.querySelector('.coupon-applied');
    if (existing) existing.remove();

    if (coupon) {
        const appliedHTML = `
            <div class="coupon-applied">
                <span class="coupon-applied-text">
                    <i class="fas fa-check-circle"></i>
                    <strong>${coupon.code || coupon}</strong> applied
                </span>
                <button class="coupon-remove" id="coupon-remove">
                    <i class="fas fa-times"></i> Remove
                </button>
            </div>
        `;
        const couponSection = document.querySelector('.coupon-section');
        couponSection.insertAdjacentHTML('beforeend', appliedHTML);

        // Attach remove listener
        document.getElementById('coupon-remove').addEventListener('click', () => {
            CartManager.removeCoupon();
            updateBillSummary();
            updateCouponDisplay();
            messageEl.className = 'coupon-message';
            messageEl.innerHTML = '';
            if (typeof showNotification === 'function') {
                showNotification('Coupon removed', 'info');
            }
        });
    }
}

/**
 * Updates the bill summary section
 */
function updateBillSummary() {
    const subtotal = CartManager.getSubtotal();
    const delivery = CartManager.getDeliveryFee();
    const taxes = CartManager.getTaxes();
    const grandTotal = CartManager.getGrandTotal();
    const coupon = CartManager.getAppliedCoupon();

    document.getElementById('bill-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('bill-delivery').textContent = delivery > 0 ? `₹${delivery.toFixed(2)}` : 'FREE';
    document.getElementById('bill-taxes').textContent = `₹${taxes.toFixed(2)}`;
    document.getElementById('bill-grand-total').textContent = `₹${grandTotal.toFixed(2)}`;

    // Handle delivery fee styling
    const deliveryEl = document.getElementById('bill-delivery');
    if (delivery === 0) {
        deliveryEl.style.color = 'var(--success)';
    } else {
        deliveryEl.style.color = '';
    }

    // Handle discount row
    const discountRow = document.getElementById('bill-discount-row');
    const discountValue = document.getElementById('bill-discount');

    if (coupon) {
        const discount = (subtotal + delivery + taxes) - grandTotal;
        if (discount > 0) {
            discountRow.style.display = 'flex';
            discountValue.textContent = `-₹${discount.toFixed(2)}`;
        } else {
            discountRow.style.display = 'none';
        }
    } else {
        discountRow.style.display = 'none';
    }
}
