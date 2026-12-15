/* =============================================
   CHECKOUT PAGE – checkout.js
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
    initCheckout();
});

let currentStep = 1;
let selectedAddress = 'home';
let selectedPayment = 'card';

/**
 * Initialize all checkout functionality
 */
function initCheckout() {
    populateOrderSummary();
    initAddressSelection();
    initNewAddressForm();
    initQuickPills();
    initPaymentSelection();
    initStepNavigation();
    initOrderSummaryToggle();

    // Update cart badge
    if (typeof updateCartBadgeGlobal === 'function') {
        updateCartBadgeGlobal();
    }
}

/* =============================================
   STEP NAVIGATION
   ============================================= */

function initStepNavigation() {
    // Continue to Payment
    const btnToPayment = document.getElementById('btn-to-payment');
    if (btnToPayment) {
        btnToPayment.addEventListener('click', () => {
            // Validate address
            if (!selectedAddress && !isNewAddressFilled()) {
                if (typeof showNotification === 'function') {
                    showNotification('Please select or add a delivery address', 'error');
                }
                return;
            }
            goToStep(2);
        });
    }

    // Back to Address
    const btnBackAddress = document.getElementById('btn-back-to-address');
    if (btnBackAddress) {
        btnBackAddress.addEventListener('click', () => {
            goToStep(1);
        });
    }

    // Place Order
    const btnPlaceOrder = document.getElementById('btn-place-order');
    if (btnPlaceOrder) {
        btnPlaceOrder.addEventListener('click', () => {
            handlePlaceOrder();
        });
    }
}

/**
 * Navigate to a step (1, 2, or 3)
 */
function goToStep(step) {
    currentStep = step;

    // Update step content visibility
    document.querySelectorAll('.step-content').forEach(el => {
        el.classList.remove('active');
    });
    const stepEl = document.getElementById(`step-${step}`);
    if (stepEl) {
        stepEl.classList.add('active');
    }

    // Update step circles
    document.querySelectorAll('.step-circle').forEach(circle => {
        const circleStep = parseInt(circle.dataset.step);
        circle.classList.remove('active', 'completed');

        if (circleStep < step) {
            circle.classList.add('completed');
            circle.innerHTML = `<i class="fas fa-check"></i><span class="step-label">${getStepLabel(circleStep)}</span>`;
        } else if (circleStep === step) {
            circle.classList.add('active');
            circle.innerHTML = `${circleStep}<span class="step-label">${getStepLabel(circleStep)}</span>`;
        } else {
            circle.innerHTML = `${circleStep}<span class="step-label">${getStepLabel(circleStep)}</span>`;
        }
    });

    // Update step lines
    document.querySelectorAll('.step-line').forEach(line => {
        const lineNum = parseInt(line.dataset.line);
        line.classList.toggle('completed', lineNum < step);
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getStepLabel(step) {
    const labels = { 1: 'Address', 2: 'Payment', 3: 'Confirm' };
    return labels[step] || '';
}

/* =============================================
   ADDRESS SELECTION
   ============================================= */

function initAddressSelection() {
    const addressOptions = document.querySelectorAll('.address-option');
    addressOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Deselect all
            addressOptions.forEach(opt => opt.classList.remove('selected'));
            // Select clicked
            option.classList.add('selected');
            selectedAddress = option.dataset.address;
        });
    });
}

function initNewAddressForm() {
    const btnAdd = document.getElementById('btn-add-address');
    const formEl = document.getElementById('new-address-form');

    if (btnAdd && formEl) {
        btnAdd.addEventListener('click', () => {
            formEl.classList.toggle('visible');
            if (formEl.classList.contains('visible')) {
                // Deselect saved addresses
                document.querySelectorAll('.address-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                selectedAddress = 'new';
                btnAdd.innerHTML = '<i class="fas fa-minus-circle"></i> <span>Cancel</span>';
            } else {
                // Re-select first address
                const first = document.querySelector('.address-option');
                if (first) {
                    first.classList.add('selected');
                    selectedAddress = first.dataset.address;
                }
                btnAdd.innerHTML = '<i class="fas fa-plus-circle"></i> <span>Add New Address</span>';
            }
        });
    }

    // Save as pills
    const savePills = document.querySelectorAll('.save-pill');
    savePills.forEach(pill => {
        pill.addEventListener('click', () => {
            savePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    });
}

function isNewAddressFilled() {
    const flat = document.getElementById('addr-flat');
    const street = document.getElementById('addr-street');
    return flat && flat.value.trim() && street && street.value.trim();
}

/* =============================================
   QUICK PILLS
   ============================================= */

function initQuickPills() {
    const pills = document.querySelectorAll('.quick-pill');
    const textarea = document.getElementById('delivery-instructions');

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            const text = pill.dataset.text;
            if (textarea) {
                const current = textarea.value.trim();
                if (current) {
                    textarea.value = current + '. ' + text;
                } else {
                    textarea.value = text;
                }
            }
            pill.classList.toggle('active');
        });
    });
}

/* =============================================
   PAYMENT SELECTION
   ============================================= */

function initPaymentSelection() {
    const paymentOptions = document.querySelectorAll('.payment-option');
    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            selectedPayment = option.dataset.method;
        });
    });
}

/* =============================================
   ORDER SUMMARY
   ============================================= */

function populateOrderSummary() {
    const cart = CartManager.getCart();
    const itemsEl = document.getElementById('order-summary-items');
    const billEl = document.getElementById('order-summary-bill');

    if (!cart || cart.length === 0) {
        // Redirect to cart if empty
        if (itemsEl) {
            itemsEl.innerHTML = '<p style="color: var(--text-secondary); padding: 10px 0;">Your cart is empty.</p>';
        }
        return;
    }

    // Render items
    if (itemsEl) {
        itemsEl.innerHTML = cart.map(item => `
            <div class="summary-item">
                <span class="summary-item-name">
                    <span class="veg-dot ${item.isVeg ? 'veg' : 'non-veg'}"></span>
                    ${item.name}
                    <span class="summary-item-qty">×${item.quantity}</span>
                </span>
                <span class="summary-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
    }

    // Render bill
    if (billEl) {
        const subtotal = CartManager.getSubtotal();
        const delivery = CartManager.getDeliveryFee();
        const taxes = CartManager.getTaxes();
        const grandTotal = CartManager.getGrandTotal();
        const coupon = CartManager.getAppliedCoupon();
        let discountHTML = '';

        if (coupon) {
            const discount = (subtotal + delivery + taxes) - grandTotal;
            if (discount > 0) {
                discountHTML = `
                    <div class="bill-row discount">
                        <span class="bill-label"><i class="fas fa-percent"></i> Discount</span>
                        <span class="bill-value">-₹${discount.toFixed(2)}</span>
                    </div>
                `;
            }
        }

        billEl.innerHTML = `
            <div class="bill-row" style="margin-top: 10px;">
                <span class="bill-label">Subtotal</span>
                <span class="bill-value">₹${subtotal.toFixed(2)}</span>
            </div>
            <div class="bill-row">
                <span class="bill-label">Delivery</span>
                <span class="bill-value" ${delivery === 0 ? 'style="color: var(--success)"' : ''}>${delivery > 0 ? '₹' + delivery.toFixed(2) : 'FREE'}</span>
            </div>
            <div class="bill-row">
                <span class="bill-label">Taxes</span>
                <span class="bill-value">₹${taxes.toFixed(2)}</span>
            </div>
            ${discountHTML}
            <div class="bill-row total">
                <span class="bill-label">Total</span>
                <span class="bill-value">₹${grandTotal.toFixed(2)}</span>
            </div>
        `;
    }
}

function initOrderSummaryToggle() {
    const toggle = document.getElementById('order-summary-toggle');
    const content = document.getElementById('order-summary-content');

    if (toggle && content) {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('expanded');
            content.classList.toggle('expanded');
        });
    }
}

/* =============================================
   PLACE ORDER
   ============================================= */

function handlePlaceOrder() {
    // Determine selected address text
    let addressText = '';
    if (selectedAddress === 'new') {
        const flat = document.getElementById('addr-flat');
        const street = document.getElementById('addr-street');
        const city = document.getElementById('addr-city');
        const pin = document.getElementById('addr-pin');
        addressText = [
            flat ? flat.value : '',
            street ? street.value : '',
            city ? city.value : '',
            pin ? pin.value : ''
        ].filter(Boolean).join(', ');
    } else {
        const selectedEl = document.querySelector(`.address-option.selected .address-text`);
        addressText = selectedEl ? selectedEl.textContent.trim() : selectedAddress;
    }

    // Determine payment method
    const paymentLabels = {
        card: 'Credit/Debit Card',
        upi: 'UPI',
        netbanking: 'Net Banking',
        cod: 'Cash on Delivery'
    };
    const paymentLabel = paymentLabels[selectedPayment] || selectedPayment;

    // Place order via CartManager
    const order = CartManager.placeOrder(addressText, paymentLabel);

    // Populate confirmation screen
    populateOrderConfirmation(order);

    // Go to step 3
    goToStep(3);

    if (typeof showNotification === 'function') {
        showNotification('Order placed successfully! 🎉', 'success');
    }
}

function populateOrderConfirmation(order) {
    // Order ID
    const orderIdEl = document.getElementById('success-order-id');
    if (orderIdEl) {
        const orderId = (order && order.id) ? order.id : 'QB-' + Math.random().toString(36).substring(2, 8).toUpperCase();
        orderIdEl.textContent = `Order #${orderId}`;
    }

    // ETA
    const etaEl = document.getElementById('success-eta');
    if (etaEl) {
        const eta = (order && order.eta) ? order.eta : '30-40 mins';
        etaEl.textContent = eta;
    }

    // Items
    const itemsEl = document.getElementById('success-items');
    if (itemsEl) {
        const items = (order && order.items) ? order.items : CartManager.getCart();
        if (items && items.length) {
            itemsEl.innerHTML = items.map(item => `
                <div class="success-item">
                    <span class="success-item-name">
                        <span class="veg-dot ${item.isVeg ? 'veg' : 'non-veg'}"></span>
                        ${item.name} × ${item.quantity}
                    </span>
                    <span class="success-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('');
        }
    }

    // Total
    const totalEl = document.getElementById('success-total');
    if (totalEl) {
        const total = (order && order.total) ? order.total : CartManager.getGrandTotal();
        totalEl.textContent = `₹${total.toFixed ? total.toFixed(2) : total}`;
    }
}
