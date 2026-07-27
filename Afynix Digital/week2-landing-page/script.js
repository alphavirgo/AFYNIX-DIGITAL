/* ==========================================================
   WEEK 2 — E-COMMERCE LANDING PAGE JAVASCRIPT
   Handles: Shopping cart state, wishlist toggles, color picker,
   promo code calculations, checkout modal, and newsletter form.
   ========================================================== */

// Cart State & Wishlist State
let cart = [];
let wishlist = new Set();
let discountApplied = false;

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     1. COLOR PICKER INTEGRATION
  ----------------------------------------- */
  const colorDots = document.querySelectorAll('.color-dot');
  const mainProductImg = document.getElementById('mainProductImg');
  const selectedColorName = document.getElementById('selectedColorName');

  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');

      const newImg = dot.getAttribute('data-img');
      const colorName = dot.getAttribute('data-color');

      if (selectedColorName && colorName) {
        selectedColorName.textContent = colorName;
      }

      if (mainProductImg && newImg) {
        mainProductImg.style.opacity = '0';
        setTimeout(() => {
          mainProductImg.src = newImg;
          mainProductImg.style.opacity = '1';
        }, 150);
      }
    });
  });

  /* -----------------------------------------
     2. CART DRAWER & WISHLIST UI TOGGLES
  ----------------------------------------- */
  const cartBtn = document.getElementById('cartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartDrawer = document.getElementById('cartDrawer');

  function openCart() {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Wishlist Button Handler
  const wishlistBtn = document.getElementById('wishlistBtn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', () => {
      const wishlistCount = document.getElementById('wishlistCount');
      if (wishlist.has('AuraBuds Pro')) {
        wishlist.delete('AuraBuds Pro');
        alert('Item removed from your Wishlist.');
      } else {
        wishlist.add('AuraBuds Pro');
        alert('❤️ Added AuraBuds Pro to your Wishlist!');
      }
      wishlistCount.textContent = wishlist.size;
    });
  }

  /* -----------------------------------------
     3. PROMO CODE COUPON CALCULATION
  ----------------------------------------- */
  const applyCouponBtn = document.getElementById('applyCouponBtn');
  const couponInput = document.getElementById('couponInput');

  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
      const code = couponInput.value.trim().toUpperCase();
      if (code === 'AFYNIX20') {
        discountApplied = true;
        alert('🎉 Promo code AFYNIX20 applied! 20% discount added.');
        updateCartUI();
      } else if (code === '') {
        alert('Please enter a coupon code.');
      } else {
        alert('Invalid promo code. Use AFYNIX20 for 20% off.');
      }
    });
  }

  /* -----------------------------------------
     4. CHECKOUT MODAL HANDLERS
  ----------------------------------------- */
  const checkoutBtn = document.getElementById('checkoutBtn');
  const checkoutModal = document.getElementById('checkoutModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const checkoutForm = document.getElementById('checkoutForm');
  const checkoutStatus = document.getElementById('checkoutStatus');

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      closeCart();
      checkoutModal.classList.add('open');
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      checkoutModal.classList.remove('open');
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      checkoutStatus.textContent = '⏳ Processing secure order...';
      checkoutStatus.style.color = '#4F46E5';

      setTimeout(() => {
        checkoutStatus.textContent = '🎉 Order Placed Successfully! Confirmation sent to email.';
        checkoutStatus.style.color = '#10B981';
        cart = [];
        discountApplied = false;
        updateCartUI();

        setTimeout(() => {
          checkoutModal.classList.remove('open');
          checkoutStatus.textContent = '';
        }, 3000);
      }, 1500);
    });
  }

  /* -----------------------------------------
     5. NEWSLETTER FORM VALIDATION
  ----------------------------------------- */
  const newsForm = document.getElementById('newsletterForm');
  const newsEmail = document.getElementById('newsEmail');
  const newsStatus = document.getElementById('newsStatus');

  if (newsForm) {
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailPattern.test(newsEmail.value.trim())) {
        newsStatus.textContent = '🎉 Thank you for subscribing! Your 10% discount code is WELCOME10.';
        newsStatus.style.color = '#10B981';
        newsForm.reset();
      } else {
        newsStatus.textContent = 'Please enter a valid email address.';
        newsStatus.style.color = '#EF4444';
      }
    });
  }

});

/* -----------------------------------------
   GLOBAL CART MANAGEMENT FUNCTIONS
----------------------------------------- */
function addToCart(title, price, variant) {
  const existingItem = cart.find(item => item.title === title && item.variant === variant);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ title, price, variant, qty: 1 });
  }

  updateCartUI();

  // Open cart drawer automatically when adding an item
  const cartOverlay = document.getElementById('cartOverlay');
  const cartDrawer = document.getElementById('cartDrawer');
  if (cartOverlay && cartDrawer) {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
  }
}

function updateCartQty(index, change) {
  if (cart[index]) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
  }
  updateCartUI();
}

function updateCartUI() {
  const cartCount = document.getElementById('cartCount');
  const drawerCartCount = document.getElementById('drawerCartCount');
  const container = document.getElementById('cartItemsContainer');
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountRow = document.getElementById('discountRow');
  const discountEl = document.getElementById('cartDiscount');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  if (cartCount) cartCount.textContent = totalItems;
  if (drawerCartCount) drawerCartCount.textContent = totalItems;

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 40px 20px; color:#64748B;">
        <div style="font-size:3rem; margin-bottom:10px;">🛍️</div>
        <p style="font-weight:700; color:#0F172A;">Your cart is empty</p>
        <p style="font-size:0.88rem;">Explore our editions above to add items to your cart.</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = '$0.00';
    if (discountRow) discountRow.style.display = 'none';
    if (totalEl) totalEl.textContent = '$0.00';
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;

  let rawSubtotal = 0;
  container.innerHTML = '';

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    rawSubtotal += itemTotal;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-title">${item.title}</div>
        <div style="font-size:0.8rem; color:#64748B;">Variant: ${item.variant}</div>
        <div class="cart-item-price">$${item.price}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateCartQty(${index}, -1)">-</button>
          <span style="font-weight:700;">${item.qty}</span>
          <button class="qty-btn" onclick="updateCartQty(${index}, 1)">+</button>
        </div>
      </div>
      <div style="font-weight:800; font-size:1.05rem; color:#0F172A;">$${itemTotal}</div>
    `;
    container.appendChild(div);
  });

  let discountAmount = 0;
  if (discountApplied) {
    discountAmount = rawSubtotal * 0.20;
    if (discountRow) discountRow.style.display = 'flex';
    if (discountEl) discountEl.textContent = `-$${discountAmount.toFixed(2)}`;
  } else {
    if (discountRow) discountRow.style.display = 'none';
  }

  const finalTotal = rawSubtotal - discountAmount;
  if (subtotalEl) subtotalEl.textContent = `$${rawSubtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${finalTotal.toFixed(2)}`;
}
