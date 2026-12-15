/* ======================================================
   QUICKBITES HOME PAGE SCRIPTS
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderRestaurants();
  initStatCounters();
  initOffersCarousel();
  initCopyPromoCodes();
  initScrollToTop();

  initCategorySlider(); 

  // Init 3D tilt from app.js (if available)
  if (typeof init3DCardTilt === 'function') {
    init3DCardTilt('.category-card, .restaurant-card');
  }
});


/* ── RENDER RESTAURANTS ─────────────────────────────── */
function renderRestaurants() {
  const grid = document.getElementById('restaurants-grid');
  if (!grid) return;

  // Get restaurant data from CartManager
  let restaurants = [];
  if (typeof CartManager !== 'undefined' && typeof CartManager.getRestaurantData === 'function') {
    restaurants = CartManager.getRestaurantData().slice(0, 6);
  }

  if (restaurants.length === 0) {
    // Fallback data if CartManager is not available
    restaurants = [
      { id: 1, name: 'The Golden Spoon', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop', rating: 4.8, time: '25 min', cuisine: 'North Indian • Chinese', costForTwo: 500, distance: '1.2 km', status: 'open' },
      { id: 2, name: 'Pizza Paradise', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop', rating: 4.5, time: '30 min', cuisine: 'Italian • Pizza', costForTwo: 600, distance: '2.0 km', status: 'open' },
      { id: 3, name: 'Sushi Express', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&h=400&fit=crop', rating: 4.7, time: '35 min', cuisine: 'Japanese • Sushi', costForTwo: 800, distance: '3.5 km', status: 'open' },
      { id: 4, name: 'Burger Barn', image: 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600&h=400&fit=crop', rating: 4.3, time: '20 min', cuisine: 'American • Burgers', costForTwo: 400, distance: '0.8 km', status: 'open' },
      { id: 5, name: 'Biryani Blues', image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600&h=400&fit=crop', rating: 4.6, time: '40 min', cuisine: 'Mughlai • Biryani', costForTwo: 550, distance: '2.5 km', status: 'closed' },
      { id: 6, name: 'Sweet Tooth', image: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=600&h=400&fit=crop', rating: 4.4, time: '15 min', cuisine: 'Desserts • Bakery', costForTwo: 350, distance: '1.0 km', status: 'open' },
    ];
  }

  grid.innerHTML = restaurants.map((r, i) => `
    <a href="menu.html?restaurant=${r.id}" class="restaurant-card card-3d reveal delay-${(i % 3 + 1) * 100}">
      <div class="restaurant-card-image">
        <img src="${r.image}" alt="${r.name}" loading="lazy">
        <div class="image-overlay"></div>
        <span class="badge-rating">⭐ ${r.rating}</span>
        <span class="badge-time">⏱ ${r.time}</span>
      </div>
      <div class="restaurant-card-info">
        <h3 class="restaurant-name">${r.name}</h3>
        <p class="restaurant-cuisine">${r.cuisine}</p>
        <div class="restaurant-meta">
          <span>💰 ₹${r.costForTwo} for two</span>
          <span>📍 ${r.distance}</span>
        </div>
        <span class="status-badge ${r.status === 'open' ? 'status-open' : 'status-closed'}">
          <span class="status-dot"></span> ${r.status === 'open' ? 'Open Now' : 'Closed'}
        </span>
      </div>
    </a>
  `).join('');

  // Re-init scroll reveal for dynamically added elements
  document.querySelectorAll('.restaurant-card.reveal').forEach(el => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    observer.observe(el);
  });
}


/* ── STAT COUNTERS ──────────────────────────────────── */
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const isDecimal = target % 1 !== 0;
        const duration = 2000;
        const start = performance.now();

        function update(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;
          el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current) + suffix;
          if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}


/* ── OFFERS CAROUSEL ────────────────────────────────── */
function initOffersCarousel() {
  const track = document.querySelector('.offers-track');
  const dots = document.querySelectorAll('.offer-dot');
  const prevBtn = document.querySelector('.offers-prev');
  const nextBtn = document.querySelector('.offers-next');
  if (!track || !dots.length) return;

  let current = 0;
  const total = dots.length;
  let autoSlideInterval;

  function goTo(index) {
    current = ((index % total) + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAutoSlide(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAutoSlide(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); resetAutoSlide(); }));

  // Touch / swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  const carousel = document.querySelector('.offers-carousel');

  if (carousel) {
    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) { goTo(current + 1); }
        else { goTo(current - 1); }
        resetAutoSlide();
      }
    }, { passive: true });
  }

  function startAutoSlide() {
    autoSlideInterval = setInterval(() => goTo(current + 1), 5000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  // Pause on hover
  if (carousel) {
    carousel.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
    carousel.addEventListener('mouseleave', startAutoSlide);
  }

  startAutoSlide();
}


/* ── COPY PROMO CODES ───────────────────────────────── */
function initCopyPromoCodes() {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'copy-toast';
  toast.innerHTML = '<i class="fas fa-check"></i> Code copied to clipboard!';
  document.body.appendChild(toast);

  document.querySelectorAll('.promo-code-box').forEach(box => {
    const copyBtn = box.querySelector('.copy-code-btn');
    const code = box.dataset.code;

    function copyCode() {
      navigator.clipboard.writeText(code).then(() => {
        // Show visual feedback on button
        const icon = copyBtn.querySelector('i');
        copyBtn.classList.add('copied');
        icon.className = 'fas fa-check';

        // Show toast
        toast.classList.add('show');

        // Reset after delay
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          icon.className = 'fas fa-copy';
          toast.classList.remove('show');
        }, 2000);
      }).catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);

        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
      });
    }

    // Click the copy button
    if (copyBtn) copyBtn.addEventListener('click', (e) => { e.stopPropagation(); copyCode(); });
    // Click the entire promo box
    box.addEventListener('click', copyCode);
  });
}


/* ── SCROLL TO TOP ──────────────────────────────────── */
function initScrollToTop() {
  const btn = document.getElementById('scroll-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── CATEGORY SLIDER ───────────────────────── */

function initCategorySlider() {

    const categoryGrid = document.querySelector(".categories-grid");
    const leftArrow = document.querySelector(".category-arrow.left");
    const rightArrow = document.querySelector(".category-arrow.right");
    const card = document.querySelector(".category-card");

    if (!categoryGrid || !leftArrow || !rightArrow || !card) return;

    function getScrollAmount() {
    return (card.offsetWidth + 20) * 3;
}

rightArrow.addEventListener("click", () => {
    categoryGrid.scrollBy({
        left: getScrollAmount(),
        behavior: "smooth"
    });
});

leftArrow.addEventListener("click", () => {
    categoryGrid.scrollBy({
        left: -getScrollAmount(),
        behavior: "smooth"
    });
});

}
