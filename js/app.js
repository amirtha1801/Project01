document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCustomCursor();
  initNavbar();
  initAuthModal();
  initRippleEffect();
  initScrollReveal();
  updateCartBadgeGlobal();
});

/* ⏳ Loading Screen */
function initLoader() {
  const loader = document.getElementById('loading-screen');
  const bar = document.querySelector('.loader-bar');
  
  if (loader && bar) {
    // We simulate progress loading quickly
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('fade-out');
          document.body.style.overflowY = 'auto'; // Re-enable scroll
        }, 300);
      }
      bar.style.width = `${progress}%`;
    }, 100);
  } else {
    document.body.style.overflowY = 'auto';
  }
}

/* 🎯 Custom Cursor */
function initCustomCursor() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-outline');
  
  if (!dot || !ring) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Instantly move the dot
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  // Lerp effect for the trailing ring
  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Add hover state classes
  const hoverables = 'a, button, input, select, textarea, .category-card, .restaurant-card, .menu-card, .clickable';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverables)) {
      document.body.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverables)) {
      document.body.classList.remove('cursor-hover');
    }
  });
}

/* 🔝 Navbar Interactions */
function initNavbar() {
  const wrapper = document.querySelector('.navbar-wrapper');
  const searchContainer = document.querySelector('.search-container');
  const searchBtn = document.querySelector('.nav-search-btn');
  const searchInput = document.querySelector('.search-input');
  
  // Sticky Navbar Scroll
  window.addEventListener('scroll', () => {
  if (!wrapper) return;

  if (window.scrollY > 50) {
    wrapper.classList.add('scrolled');
  } else {
    wrapper.classList.remove('scrolled');
  }
});

  // Search Toggle
if (searchBtn && searchContainer && searchInput) {
  searchBtn.addEventListener('click', (e) => {
    e.preventDefault();
  });
}

  // Mobile Drawer Toggle
  const menuToggle = document.querySelector('.hamburger');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.querySelector('.drawer-close');

  if (menuToggle && mobileDrawer && drawerClose) {
    menuToggle.addEventListener('click', () => {
      mobileDrawer.classList.add('open');
    });

    drawerClose.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
    });

    // Close on navigation click
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        mobileDrawer.classList.remove('open');
      }
    });
  }

  // Scroll to top button
  const scrollTopBtn = document.getElementById('scroll-to-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

/* 🔐 Login & Signup Modal */
function initAuthModal() {
  const signinBtns = document.querySelectorAll('.btn-sign-in, #drawer-signin');
  const signupBtns = document.querySelectorAll('.btn-signup, #drawer-signup');
  const overlay = document.getElementById('auth-modal-overlay');
  const modal = document.querySelector('.auth-modal');
  const closeBtn = document.querySelector('.modal-close');
  const toggleLinks = document.querySelectorAll('.auth-toggle-link');
  
  if (!overlay || !modal) return;

  // Handle Sign In clicks
  signinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.remove('show-signup');
      modal.querySelector('.signup-view').classList.remove('active');
      modal.querySelector('.login-view').classList.add('active');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden'; // stop page scroll
    });
  });

  // Handle Sign Up clicks
  signupBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('show-signup');
      modal.querySelector('.login-view').classList.remove('active');
      modal.querySelector('.signup-view').classList.add('active');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden'; // stop page scroll
    });
  });

  const closeModal = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = ''; // restore page scroll
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Toggle View Login ↔ Signup
  toggleLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const action = link.getAttribute('data-action');
      if (action === 'signup') {
        modal.classList.add('show-signup');
        document.querySelector('.login-view').classList.remove('active');
        document.querySelector('.signup-view').classList.add('active');
      } else {
        modal.classList.remove('show-signup');
        document.querySelector('.signup-view').classList.remove('active');
        document.querySelector('.login-view').classList.add('active');
      }
    });
  });

  // Handle Mock Forms Submission
  const forms = modal.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = form.querySelector('input[type="email"]');
      const nameInput = form.querySelector('input[type="text"]');
      const userEmail = emailInput ? emailInput.value : 'user@quickbites.com';
      const userName = nameInput ? nameInput.value : userEmail.split('@')[0];
      
      // Store mock user info in localStorage
      localStorage.setItem('qb_user', JSON.stringify({
        name: userName,
        email: userEmail,
        isLoggedIn: true
      }));

      // Update SignIn button text in navbar
      updateUserNavbarState();
      
      closeModal();
      
      // Toast notification (alert style)
      showNotification(`Welcome, ${userName}!`);
    });
  });

  // 3D Mouse Tilt Effect on Modal
  modal.addEventListener('mousemove', (e) => {
    const box = modal.getBoundingClientRect();
    const x = e.clientX - box.left - box.width/2;
    const y = e.clientY - box.top - box.height/2;
    modal.style.transform = `rotateY(${x / 20}deg) rotateX(${-y / 20}deg) translateZ(10px)`;
  });

  modal.addEventListener('mouseleave', () => {
    modal.style.transform = 'rotateY(0deg) rotateX(0deg) translateZ(0)';
  });

  updateUserNavbarState();
}

function updateUserNavbarState() {
  const user = JSON.parse(localStorage.getItem('qb_user'));
  const signinBtns = document.querySelectorAll('.btn-signin, #drawer-signin');
  const signupBtns = document.querySelectorAll('.btn-signup, #drawer-signup');
  if (user && user.isLoggedIn) {
    signinBtns.forEach(btn => {
      btn.textContent = user.name;
      btn.style.background = 'transparent';
      btn.style.border = '1px solid var(--gold-primary)';
      btn.style.color = 'var(--gold-primary)';
      
      // Hover log out options
      btn.addEventListener('click', (e) => {
        if (confirm('Do you want to log out?')) {
          localStorage.removeItem('qb_user');
          location.reload();
        }
      });
    });
    signupBtns.forEach(btn => {
      btn.style.display = 'none';
    });
  } else {
    signupBtns.forEach(btn => {
      btn.style.display = '';
    });
  }
}

/* 🔘 Ripple Click Effect */
function initRippleEffect() {
  document.addEventListener('click', (e) => {
    const targetButton = e.target.closest('.btn-signin, .btn-signup, .btn-auth-submit, .btn-newsletter, .btn-hero, .add-to-cart, .btn-checkout, .btn-payment, .pill-btn, .nav-action-btn');
    if (!targetButton) return;

    // Create ripple element
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    
    // Size of ripple
    const rect = targetButton.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;
    
    // Position of ripple
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    
    targetButton.appendChild(ripple);
    
    // Remove after animation finishes
    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
  });
}

/* 👁 Scroll Reveal (Intersection Observer) */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => {
    observer.observe(el);
  });
}

/* 🛒 Global Cart Badge Update */
function updateCartBadgeGlobal() {
  const badges = document.querySelectorAll('.cart-badge');
  const cart = JSON.parse(localStorage.getItem('qb_cart')) || [];
  
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  badges.forEach(badge => {
    if (totalCount > 0) {
      badge.textContent = totalCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  });
}

/* 🛎 Toast notification */
function showNotification(message) {
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '30px';
  toast.style.left = '30px';
  toast.style.background = 'var(--glass-bg)';
  toast.style.backdropFilter = 'blur(10px)';
  toast.style.border = '1px solid var(--gold-primary)';
  toast.style.color = '#fff';
  toast.style.padding = '12px 24px';
  toast.style.borderRadius = '12px';
  toast.style.zIndex = '100000';
  toast.style.boxShadow = 'var(--gold-glow)';
  toast.style.fontFamily = 'var(--font-body)';
  toast.style.fontSize = '0.95rem';
  toast.style.animation = 'fadeInScale 0.4s ease forwards';
  toast.innerHTML = `<span style="color: var(--gold-primary); font-weight: 700;">QuickBites:</span> ${message}`;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeInScale 0.4s ease reverse forwards';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// Make sure other pages can trigger global cart updates
window.updateCartBadgeGlobal = updateCartBadgeGlobal;
window.showNotification = showNotification;

// 3D Card mouse tracker utility
window.init3DCardTilt = function(selectors) {
  const cards = document.querySelectorAll(selectors);
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const box = card.getBoundingClientRect();
      const x = e.clientX - box.left - box.width/2;
      const y = e.clientY - box.top - box.height/2;
      
      // Calculate rotation angles
      const rotY = x / (box.width / 16);
      const rotX = -y / (box.height / 16);
      
      card.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) translateY(-8px)`;
      card.style.borderColor = 'var(--glass-border-hover)';
      card.style.boxShadow = 'var(--gold-glow-strong)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateY(0deg) rotateX(0deg) translateY(0)';
      card.style.borderColor = '';
      card.style.boxShadow = '';
    });
  });
};
