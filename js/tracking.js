/**
 * QuickBites — Order Tracking Page Interactive Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initTrackingPage();
});

let orderStatusInterval = null;
let currentStepNum = 1;
let minutesLeft = 20;
let secondsLeft = 0;
let countdownInterval = null;

function initTrackingPage() {
  const order = CartManager.getCurrentOrder();
  
  if (order) {
    document.getElementById('order-id').textContent = order.orderId;
    document.getElementById('order-restaurant').querySelector('span').textContent = order.restaurant;
    renderOrderDetails(order);
  } else {
    // Generate a mock order if accessed directly
    const mockOrder = {
      orderId: '#QB-' + Math.floor(10000 + Math.random() * 90000),
      restaurant: 'Pizza Paradise',
      items: [
        { name: 'Margherita Pizza', quantity: 2, price: 299 },
        { name: 'Loaded Nachos', quantity: 1, price: 249 }
      ],
      subtotal: 847,
      delivery: 40,
      tax: 42,
      discount: 0,
      total: 929,
      address: '42, Maple Street, Bandra West, Mumbai',
      paymentMethod: 'Credit Card (**** 4521)'
    };
    document.getElementById('order-id').textContent = mockOrder.orderId;
    document.getElementById('order-restaurant').querySelector('span').textContent = mockOrder.restaurant;
    renderOrderDetails(mockOrder);
  }

  initDetailsToggler();
  initCountdownTimer();
  simulateOrderStatus();
  initStarRatings();
}

function renderOrderDetails(order) {
  const itemsList = document.getElementById('order-items-list');
  const bill = document.getElementById('order-bill');
  const payment = document.getElementById('order-payment');

  if (itemsList) {
    itemsList.innerHTML = order.items.map(item => `
      <div style="display: flex; justify-content: space-between; padding: 8px 0; font-size: 0.9rem;">
        <span>${item.name} <strong style="color: var(--gold-primary);">x${item.quantity}</strong></span>
        <span>₹${item.price * item.quantity}</span>
      </div>
    `).join('');
  }

  if (bill) {
    bill.innerHTML = `
      <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 12px; margin-top: 12px;">
        <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.85rem; color: var(--text-secondary);">
          <span>Subtotal</span>
          <span>₹${order.subtotal}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.85rem; color: var(--text-secondary);">
          <span>Delivery Fee</span>
          <span>₹${order.delivery}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.85rem; color: var(--text-secondary);">
          <span>GST & Restaurant Charges</span>
          <span>₹${order.tax}</span>
        </div>
        ${order.discount > 0 ? `
          <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.85rem; color: var(--success);">
            <span>Coupon Discount</span>
            <span>- ₹${order.discount}</span>
          </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; padding: 8px 0; font-weight: 600; font-size: 1.05rem; color: var(--gold-primary);">
          <span>Total Bill</span>
          <span>₹${order.total}</span>
        </div>
      </div>
    `;
  }

  if (payment) {
    payment.innerHTML = `
      <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 12px; margin-top: 8px; font-size: 0.85rem; color: var(--text-secondary);">
        <p><strong>Delivery Address:</strong> ${order.address}</p>
        <p style="margin-top: 6px;"><strong>Payment Method:</strong> ${order.paymentMethod || 'Paid Online'}</p>
      </div>
    `;
  }
}

function initDetailsToggler() {
  const toggle = document.getElementById('toggle-order-details');
  const content = document.getElementById('order-details-content');
  if (!toggle || !content) return;

  toggle.addEventListener('click', () => {
    content.classList.toggle('expanded');
    toggle.querySelector('.toggle-chevron').classList.toggle('fa-chevron-up');
    toggle.querySelector('.toggle-chevron').classList.toggle('fa-chevron-down');
  });
}

function initCountdownTimer() {
  const timerLabel = document.getElementById('countdown-timer');
  if (!timerLabel) return;

  countdownInterval = setInterval(() => {
    if (secondsLeft === 0) {
      if (minutesLeft === 0) {
        clearInterval(countdownInterval);
        timerLabel.textContent = 'Arrived!';
        return;
      }
      minutesLeft--;
      secondsLeft = 59;
    } else {
      secondsLeft--;
    }

    const minStr = minutesLeft < 10 ? '0' + minutesLeft : minutesLeft;
    const secStr = secondsLeft < 10 ? '0' + secondsLeft : secondsLeft;
    timerLabel.textContent = `${minStr}:${secStr}`;
  }, 1000);
}

function simulateOrderStatus() {
  const steps = document.querySelectorAll('.timeline-step');
  const now = new Date();
  
  // Set first step time to current time
  document.getElementById('time-1').textContent = formatTime(now);

  orderStatusInterval = setInterval(() => {
    if (currentStepNum >= 5) {
      clearInterval(orderStatusInterval);
      return;
    }

    currentStepNum++;
    const activeStep = document.querySelector(`.timeline-step[data-step="${currentStepNum}"]`);
    if (activeStep) {
      activeStep.classList.add('completed');
      
      // Update time label
      const stepTimeLabel = document.getElementById(`time-${currentStepNum}`);
      if (stepTimeLabel) {
        const stepTime = new Date();
        stepTimeLabel.textContent = formatTime(stepTime);
      }

      // If reached Delivered
      if (currentStepNum === 5) {
        clearInterval(countdownInterval);
        const timerLabel = document.getElementById('countdown-timer');
        if (timerLabel) timerLabel.textContent = 'Delivered!';
        
        // Show review card
        setTimeout(() => {
          const reviewSection = document.getElementById('review-section');
          if (reviewSection) {
            reviewSection.style.display = 'block';
            window.scrollTo({
              top: reviewSection.offsetTop - 100,
              behavior: 'smooth'
            });
          }
        }, 1000);
      }
    }
  }, 8000); // simulation interval (8s per step)
}

function formatTime(date) {
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // hour '0' is '12'
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${minutes} ${ampm}`;
}

function initStarRatings() {
  const ratingGroups = document.querySelectorAll('.star-rating');
  ratingGroups.forEach(group => {
    const stars = group.querySelectorAll('.fa-star');
    stars.forEach(star => {
      star.addEventListener('click', () => {
        const rating = parseInt(star.getAttribute('data-value'));
        stars.forEach(s => {
          const val = parseInt(s.getAttribute('data-value'));
          if (val <= rating) {
            s.classList.remove('far');
            s.classList.add('fas');
            s.style.color = 'var(--gold-primary)';
          } else {
            s.classList.remove('fas');
            s.classList.add('far');
            s.style.color = '';
          }
        });
      });
    });
  });
}
