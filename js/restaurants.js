/**
 * QuickBites — Restaurants Page Interactive Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  renderRestaurants();
  initFilters();
  initSearch();
  if (window.init3DCardTilt) {
    window.init3DCardTilt('.restaurant-card');
  }
});

let activeCuisine = 'All';
let activeSort = 'popularity';
let activeStatus = false;

function renderRestaurants() {
  const grid = document.getElementById('restaurant-grid');
  if (!grid) return;

  let data = CartManager.getRestaurantData();

  // Apply Cuisine Filter
  if (activeCuisine !== 'All') {
    data = data.filter(r => r.cuisine.toLowerCase().includes(activeCuisine.toLowerCase()));
  }

  // Apply Open Status Filter
  if (activeStatus) {
    data = data.filter(r => r.status === 'open');
  }

  // Apply Sorting
  if (activeSort === 'rating') {
    data.sort((a, b) => b.rating - a.rating);
  } else if (activeSort === 'time') {
    data.sort((a, b) => parseInt(a.time) - parseInt(b.time));
  } else if (activeSort === 'cost') {
    data.sort((a, b) => a.costForTwo - b.costForTwo);
  }

  if (data.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-store-slash"></i>
        <h3>No restaurants found</h3>
        <p>Try clearing your filters or search query.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = data.map((r, i) => `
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

  // Re-run animation reveal triggers
  if (window.initScrollReveal) {
    window.initScrollReveal();
  }
}

function initFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      
      const cuisine = chip.getAttribute('data-cuisine');
      const sort = chip.getAttribute('data-sort');
      const status = chip.getAttribute('data-status');

      if (cuisine) {
        document.querySelectorAll('.filter-chip[data-cuisine]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCuisine = cuisine;
      }

      if (sort) {
        document.querySelectorAll('.filter-chip[data-sort]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeSort = sort;
      }

      if (status !== null) {
        chip.classList.toggle('active');
        activeStatus = chip.classList.contains('active');
      }

      renderRestaurants();
    });
  });

  const clearBtn = document.querySelector('.clear-filters');
  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      activeCuisine = 'All';
      activeSort = 'popularity';
      activeStatus = false;

      document.querySelectorAll('.filter-chip').forEach(c => {
        c.classList.remove('active');
        if (c.getAttribute('data-cuisine') === 'All' || c.getAttribute('data-sort') === 'popularity') {
          c.classList.add('active');
        }
      });

      renderRestaurants();
    });
  }
}

function initSearch() {
  const searchInput = document.getElementById('restaurant-search');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();
    let data = CartManager.getRestaurantData();

    if (val !== '') {
      data = data.filter(r => 
        r.name.toLowerCase().includes(val) || 
        r.cuisine.toLowerCase().includes(val)
      );
    }

    // Apply other filters
    if (activeCuisine !== 'All') {
      data = data.filter(r => r.cuisine.toLowerCase().includes(activeCuisine.toLowerCase()));
    }
    if (activeStatus) {
      data = data.filter(r => r.status === 'open');
    }

    const grid = document.getElementById('restaurant-grid');
    if (!grid) return;

    if (data.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-search-minus"></i>
          <h3>No matching spots</h3>
          <p>We couldn't find any restaurants matching "${e.target.value}".</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = data.map((r, i) => `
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

    if (window.initScrollReveal) {
      window.initScrollReveal();
    }
  });
}
