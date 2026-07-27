/* ==========================================================
   WEEK 5 E-COMMERCE CAPSTONE — JAVASCRIPT LOGIC
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Product Catalog JSON Array
  const PRODUCTS = [
    {
      id: 'prod-1',
      name: 'AuraBuds Pro ANC',
      category: 'audio',
      price: 199.99,
      oldPrice: 249.99,
      rating: 4.9,
      reviews: 142,
      tag: 'Best Seller',
      emoji: '🎧',
      desc: 'Active noise-canceling spatial wireless earphones with 30-hour battery life and studio-grade acoustics.'
    },
    {
      id: 'prod-2',
      name: 'StudioPro 8K Monitor',
      category: 'displays',
      price: 899.00,
      oldPrice: 999.00,
      rating: 4.8,
      reviews: 89,
      tag: 'New Release',
      emoji: '🖥️',
      desc: 'Ultra-wide 34-inch QD-OLED display with 175Hz refresh rate and DCI-P3 99% color accuracy.'
    },
    {
      id: 'prod-3',
      name: 'Quantum Mechanical Keyboard',
      category: 'peripherals',
      price: 149.50,
      oldPrice: 179.99,
      rating: 4.7,
      reviews: 210,
      tag: 'Hot Item',
      emoji: '⌨️',
      desc: 'Hot-swappable tactile RGB mechanical keyboard crafted with CNC machined anodized aluminum casing.'
    },
    {
      id: 'prod-4',
      name: 'AuraWatch Ultra Cellular',
      category: 'wearables',
      price: 349.00,
      oldPrice: 399.00,
      rating: 4.9,
      reviews: 305,
      tag: 'Trending',
      emoji: '⌚',
      desc: 'Titanium smartwatch with dual-frequency GPS, heart-rate telemetry, and sapphire crystal glass.'
    },
    {
      id: 'prod-5',
      name: 'CyberGlide Precision Mouse',
      category: 'peripherals',
      price: 79.99,
      oldPrice: 99.99,
      rating: 4.6,
      reviews: 175,
      tag: 'Pro Gear',
      emoji: '🖱️',
      desc: 'Ergonomic 26,000 DPI wireless gaming mouse with optical switches and zero-latency wireless receiver.'
    },
    {
      id: 'prod-6',
      name: 'Spatial Desk Speaker Pair',
      category: 'audio',
      price: 279.00,
      oldPrice: 320.00,
      rating: 4.8,
      reviews: 94,
      tag: 'Audiophile',
      emoji: '🔊',
      desc: 'Hi-Res Bluetooth 5.3 desktop monitors featuring woven glass-fiber drivers and silk dome tweeters.'
    },
    {
      id: 'prod-7',
      name: 'AuraRing Health Tracker',
      category: 'wearables',
      price: 229.00,
      oldPrice: 269.00,
      rating: 4.7,
      reviews: 118,
      tag: 'Innovator',
      emoji: '💍',
      desc: 'Discreet titanium smart ring monitoring sleep stages, HRV telemetry, and body temperature variance.'
    },
    {
      id: 'prod-8',
      name: 'Ergonomic Studio Arm Mount',
      category: 'peripherals',
      price: 119.00,
      oldPrice: 139.00,
      rating: 4.5,
      reviews: 62,
      tag: 'Workspace',
      emoji: '🦾',
      desc: 'Heavy-duty gas spring dual monitor arm supporting up to 35-inch displays with integrated cable routing.'
    }
  ];

  // State Management
  let cart = JSON.parse(localStorage.getItem('auratech_cart') || '[]');
  let activeCategory = 'all';
  let searchQuery = '';
  let activeDiscount = 0; // percentage (e.g. 0.20)

  // DOM Selectors
  const productsGrid = document.getElementById('productsGrid');
  const emptyResults = document.getElementById('emptyResults');
  const searchInput = document.getElementById('searchInput');
  const categoryTabs = document.getElementById('categoryTabs');

  // Cart Drawer DOM
  const cartToggle = document.getElementById('cartToggle');
  const cartBadge = document.getElementById('cartBadge');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCart = document.getElementById('closeCart');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const drawerCartCount = document.getElementById('drawerCartCount');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const cartDiscount = document.getElementById('cartDiscount');
  const discountRow = document.getElementById('discountRow');
  const cartTotal = document.getElementById('cartTotal');
  const promoInput = document.getElementById('promoInput');
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const promoMessage = document.getElementById('promoMessage');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const demoCartBtn = document.getElementById('demoCartBtn');
  const resetSearchBtn = document.getElementById('resetSearchBtn');

  // Modal DOM
  const modalOverlay = document.getElementById('modalOverlay');
  const modalBody = document.getElementById('modalBody');
  const closeModal = document.getElementById('closeModal');
  const toastContainer = document.getElementById('toastContainer');

  // Initialize App
  function init() {
    renderProducts();
    updateCartUI();
    bindEvents();
  }

  // Bind Event Listeners
  function bindEvents() {
    // Category Filtering
    categoryTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderProducts();
    });

    // Search Input
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      renderProducts();
    });

    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        activeCategory = 'all';
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('.tab-btn[data-category="all"]').classList.add('active');
        renderProducts();
      });
    }

    // Drawer Controls
    cartToggle.addEventListener('click', openCartDrawer);
    closeCart.addEventListener('click', closeCartDrawer);
    cartOverlay.addEventListener('click', closeCartDrawer);

    // Modal Close Controls
    closeModal.addEventListener('click', closeProductModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeProductModal();
    });

    // Quick Purchase Simulation
    if (demoCartBtn) {
      demoCartBtn.addEventListener('click', () => {
        addToCart(PRODUCTS[0].id);
        openCartDrawer();
      });
    }

    // Cart Actions
    cartItemsContainer.addEventListener('click', (e) => {
      const target = e.target;
      const itemId = target.dataset.id;
      if (!itemId) return;

      if (target.classList.contains('qty-plus')) {
        updateItemQty(itemId, 1);
      } else if (target.classList.contains('qty-minus')) {
        updateItemQty(itemId, -1);
      } else if (target.classList.contains('cart-item-remove')) {
        removeFromCart(itemId);
      }
    });

    // Promo Code Application
    applyPromoBtn.addEventListener('click', applyPromoCode);

    // Clear Cart
    clearCartBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      cart = [];
      saveCart();
      updateCartUI();
      showToast('Shopping cart cleared', 'warning');
    });

    // Checkout Simulation
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      showToast(`🎉 Order ${orderId} placed successfully! Thank you.`, 'success');
      cart = [];
      activeDiscount = 0;
      promoInput.value = '';
      promoMessage.textContent = '';
      discountRow.classList.add('hidden');
      saveCart();
      updateCartUI();
      closeCartDrawer();
    });
  }

  // Render Product Catalog Dynamically
  function renderProducts() {
    productsGrid.innerHTML = '';

    const filtered = PRODUCTS.filter(p => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery) ||
                            p.desc.toLowerCase().includes(searchQuery);
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      emptyResults.classList.remove('hidden');
    } else {
      emptyResults.classList.add('hidden');
    }

    filtered.forEach(p => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-image-wrap">
          <span class="product-tag-pill">${p.tag}</span>
          <span class="product-emoji">${p.emoji}</span>
          <button class="quick-view-btn" data-id="${p.id}">Quick View</button>
        </div>
        <div class="product-info">
          <div class="rating-row">
            <span>★ ${p.rating}</span>
            <span class="rating-count">(${p.reviews} reviews)</span>
          </div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <div class="product-price">
              $${p.price.toFixed(2)}
              <span class="old-price">$${p.oldPrice.toFixed(2)}</span>
            </div>
            <button class="add-cart-btn" data-id="${p.id}">
              + Add
            </button>
          </div>
        </div>
      `;

      // Quick View Event
      card.querySelector('.quick-view-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openProductModal(p.id);
      });

      // Add to Cart Event
      card.querySelector('.add-cart-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(p.id);
      });

      productsGrid.appendChild(card);
    });
  }

  // Cart Management Functions
  function addToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    const product = PRODUCTS.find(p => p.id === productId);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`Added ${product.name} to cart`, 'success');

    // Bounce Cart Badge Animation
    cartBadge.classList.add('bounce');
    setTimeout(() => cartBadge.classList.remove('bounce'), 300);
  }

  function updateItemQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(productId);
      return;
    }

    saveCart();
    updateCartUI();
  }

  function removeFromCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    if (product) {
      showToast(`Removed ${product.name} from cart`, 'warning');
    }
  }

  function saveCart() {
    localStorage.setItem('auratech_cart', JSON.stringify(cart));
  }

  function updateCartUI() {
    // Total Items Count
    const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
    cartBadge.textContent = totalCount;
    drawerCartCount.textContent = `(${totalCount} item${totalCount === 1 ? '' : 's'})`;

    // Render Items inside Drawer
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty-msg">
          <span>🛒</span>
          <p>Your shopping cart is empty.</p>
        </div>
      `;
      checkoutBtn.disabled = true;
    } else {
      checkoutBtn.disabled = false;
      cart.forEach(item => {
        const prod = PRODUCTS.find(p => p.id === item.id);
        if (!prod) return;

        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item';
        cartItemEl.innerHTML = `
          <div class="cart-item-img">${prod.emoji}</div>
          <div class="cart-item-details">
            <h4 class="cart-item-title">${prod.name}</h4>
            <div class="cart-item-price">$${(prod.price * item.qty).toFixed(2)}</div>
            <div class="cart-qty-controls">
              <button class="qty-btn qty-minus" data-id="${prod.id}">-</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn qty-plus" data-id="${prod.id}">+</button>
            </div>
          </div>
          <button class="cart-item-remove" data-id="${prod.id}" aria-label="Remove item">&times;</button>
        `;
        cartItemsContainer.appendChild(cartItemEl);
      });
    }

    // Subtotal & Total Calculations
    const subtotal = cart.reduce((acc, item) => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      return acc + (prod ? prod.price * item.qty : 0);
    }, 0);

    const discountAmount = subtotal * activeDiscount;
    const finalTotal = subtotal - discountAmount;

    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    if (activeDiscount > 0) {
      discountRow.classList.remove('hidden');
      cartDiscount.textContent = `-$${discountAmount.toFixed(2)}`;
    } else {
      discountRow.classList.add('hidden');
    }
    cartTotal.textContent = `$${finalTotal.toFixed(2)}`;
  }

  // Promo Code Application
  function applyPromoCode() {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'AFYNIX20') {
      activeDiscount = 0.20; // 20% discount
      promoMessage.className = 'promo-msg success';
      promoMessage.textContent = '✅ 20% Afynix discount applied!';
      updateCartUI();
      showToast('20% Promo code applied!', 'success');
    } else if (code === '') {
      activeDiscount = 0;
      promoMessage.textContent = '';
      updateCartUI();
    } else {
      promoMessage.className = 'promo-msg error';
      promoMessage.textContent = '❌ Invalid promo code. Try AFYNIX20';
    }
  }

  // Drawer Controls
  function openCartDrawer() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    cartDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  // Modal View Controls
  function openProductModal(productId) {
    const prod = PRODUCTS.find(p => p.id === productId);
    if (!prod) return;

    modalBody.innerHTML = `
      <div class="modal-grid">
        <div class="modal-img-wrap">
          ${prod.emoji}
        </div>
        <div>
          <span class="product-tag-pill">${prod.tag}</span>
          <h2 style="font-size:1.8rem; margin: 10px 0 6px;">${prod.name}</h2>
          <div class="rating-row" style="margin-bottom:16px;">
            <span>★ ${prod.rating}</span>
            <span class="rating-count">(${prod.reviews} customer reviews)</span>
          </div>
          <p style="color:var(--text-secondary); margin-bottom: 20px;">${prod.desc}</p>
          <div style="font-size:1.6rem; font-weight:800; color:#fff; margin-bottom:24px;">
            $${prod.price.toFixed(2)}
            <span class="old-price" style="font-size:1rem; text-decoration:line-through; color:var(--text-muted); margin-left:8px;">
              $${prod.oldPrice.toFixed(2)}
            </span>
          </div>
          <button class="btn btn-primary btn-block modal-add-btn" data-id="${prod.id}">
            🛒 Add to Cart Now
          </button>
        </div>
      </div>
    `;

    modalBody.querySelector('.modal-add-btn').addEventListener('click', () => {
      addToCart(prod.id);
      closeProductModal();
      openCartDrawer();
    });

    modalOverlay.classList.add('active');
  }

  function closeProductModal() {
    modalOverlay.classList.remove('active');
  }

  // Toast Notification Helper
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;

    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // Launch Application
  init();
});
