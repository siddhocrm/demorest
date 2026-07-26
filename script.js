// ============================================================
//  Siddho's Biryani House — Exactly 6 Royal Items Data & Cart Logic
// ============================================================

const MENU = [
  {
    id: 1,
    cat: 'biryani',
    name: 'Kolkata Special Chicken Dum Biryani',
    desc: 'Slow-cooked aromatic aged basmati layered with tender marinated chicken piece, golden fried onions, and the iconic Kolkata golden potato.',
    price: 180,
    type: 'nonveg',
    image: 'images/chicken_biryani.png'
  },
  {
    id: 2,
    cat: 'biryani',
    name: 'Royal Mutton Dum Biryani (Awadhi Style)',
    desc: 'Succulent juicy mutton chunks dum-cooked in sealed clay handi with saffron-infused basmati, secret royal spices from Lucknow, and boiled egg.',
    price: 260,
    type: 'nonveg',
    image: 'images/mutton_biryani.png'
  },
  {
    id: 3,
    cat: 'biryani',
    name: 'Subz Nawabi Veg & Paneer Dum Biryani',
    desc: 'Garden-fresh seasonal vegetables and soft paneer cubes simmered with fragrant basmati, pure desi ghee, rose water, and whole cardamom.',
    price: 140,
    type: 'veg',
    image: 'images/veg_biryani.png'
  },
  {
    id: 4,
    cat: 'sides',
    name: 'Smoky Tandoori Chicken Tikka (4 Pcs)',
    desc: 'Boneless chicken thighs marinated overnight in hung curd and red Kashmiri chili, roasted to smoky perfection over glowing charcoal.',
    price: 160,
    type: 'nonveg',
    image: 'images/chicken_tikka.png'
  },
  {
    id: 5,
    cat: 'drinks',
    name: 'Shahi Rose & Saffron Sweet Lassi',
    desc: 'Thick, creamy hand-churned yoghurt drink infused with sweet organic rose syrup, crushed pistachios, and pure Kashmir saffron strands.',
    price: 65,
    type: 'veg',
    image: 'images/sweet_lassi.png'
  },
  {
    id: 6,
    cat: 'desserts',
    name: 'Hot Kesari Khoya Gulab Jamun (2 Pcs)',
    desc: 'Melt-in-your-mouth khoya dumplings deep-fried to a golden brown and soaked warm in cardamom-saffron sugar syrup.',
    price: 50,
    type: 'veg',
    image: 'images/gulab_jamun.png'
  },
  {
    id: 7,
    cat: 'biryani',
    name: 'Kolkata Special Egg Dum Biryani',
    desc: 'The classic Kolkata biryani with two hard-boiled eggs, our signature golden potato, and fragrant long-grain basmati rice.',
    price: 130,
    type: 'nonveg',
    image: 'images/egg_biryani.png'
  },
  {
    id: 8,
    cat: 'sides',
    name: 'Kolkata Chicken Chaap',
    desc: 'A decadent Awadhi-style dish featuring a whole chicken leg slow-cooked in a rich, oily poppy seed and cashew gravy.',
    price: 150,
    type: 'nonveg',
    image: 'images/chicken_chaap.png'
  },
  {
    id: 9,
    cat: 'sides',
    name: 'Melt-in-Mouth Mutton Galouti Kebab (4 Pcs)',
    desc: 'Finely minced mutton mixed with raw papaya and secret spices, shallow fried in pure ghee until incredibly soft and smoky.',
    price: 220,
    type: 'nonveg',
    image: 'images/mutton_galouti.png'
  },
  {
    id: 10,
    cat: 'sides',
    name: 'Crispy Bhetki Fish Fry (2 Pcs)',
    desc: 'Fresh Bhetki fish fillets coated in a crunchy breadcrumb crust, deep fried to golden perfection and served with kasundi.',
    price: 190,
    type: 'nonveg',
    image: 'images/fish_fry.png'
  },
  {
    id: 11,
    cat: 'drinks',
    name: 'Classic Fresh Lime Soda',
    desc: 'Sweet and salty icy lemon soda mixed with roasted cumin powder, chaat masala, and fresh mint leaves for a refreshing burst.',
    price: 45,
    type: 'veg',
    image: 'images/fresh_lime.png'
  },
  {
    id: 12,
    cat: 'desserts',
    name: 'Zafrani Shahi Tukda',
    desc: 'Rich bread pudding dessert of fried bread slices soaked in hot milk with spices, including saffron and cardamom.',
    price: 80,
    type: 'veg',
    image: 'images/shahi_tukda.jpg'
  }
];

// ── Cart State ──────────────────────────────────────────────
let cart = [];
let activeCat = 'all';

// ── DOM Refs ─────────────────────────────────────────────────
const menuGrid = document.getElementById('menu-grid');
const catTabs = document.getElementById('cat-tabs');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartToggleBtn = document.getElementById('cart-toggle');
const cartCloseBtn = document.getElementById('cart-close');
const cartItemsContainer = document.getElementById('cart-items');
const cartFooter = document.getElementById('cart-footer');
const cartCountBadge = document.getElementById('cart-count');
const cartCountTitle = document.getElementById('cart-count-title');
const cartTotalEl = document.getElementById('cart-total');
const placeOrderBtn = document.getElementById('place-order-btn');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
const navbar = document.getElementById('navbar');

// ── Render Menu ──────────────────────────────────────────────
function renderMenu(category = 'all') {
  activeCat = category;
  const filtered = category === 'all' ? MENU : MENU.filter(m => m.cat === category);

  if (filtered.length === 0) {
    menuGrid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted);">
        <i class="fa-solid fa-utensils" style="font-size:3rem; color:#fca5a5; margin-bottom:12px; display:block;"></i>
        <p style="font-size:1.1rem; font-weight:600;">No dishes currently found in this category.</p>
      </div>`;
    return;
  }

  menuGrid.innerHTML = filtered.map(item => {
    const badgeHtml = item.type === 'veg' ? `<div class="veg-badge" title="Pure Veg"></div>` : `<div class="nonveg-badge" title="Non-Veg"></div>`;
    const catNames = { biryani: 'Dum Biryani', sides: 'Tandoori Starter', drinks: 'Royal Beverage', desserts: 'Sweet Dessert' };

    return `
      <div class="menu-card">
        ${badgeHtml}
        <span class="cat-label-pill">${catNames[item.cat] || 'Royal Dish'}</span>
        <div class="menu-img">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
        </div>
        <div class="menu-body">
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <div class="menu-footer">
            <span class="price">₹${item.price}</span>
            <button class="add-btn" onclick="addToTray(${item.id}, this)">
              <i class="fa-solid fa-plus"></i> Add to Tray
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Category filter clicks
if (catTabs) {
  catTabs.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      catTabs.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenu(btn.dataset.cat);
    });
  });
}

// ── Cart Functions ───────────────────────────────────────────
function addToTray(id, btn) {
  const item = MENU.find(m => m.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  btn.classList.add('added');
  btn.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = '<i class="fa-solid fa-plus"></i> Add to Tray';
  }, 1500);

  showToast(`${item.name} added to your tray!`);
  renderCart();
}

function updateQty(id, delta) {
  const idx = cart.findIndex(c => c.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  renderCart();
}

function renderCart() {
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const totalAmount = cart.reduce((s, c) => s + c.price * c.qty, 0);

  cartCountBadge.textContent = totalQty;
  cartCountTitle.textContent = `(${totalQty})`;
  cartTotalEl.textContent = `₹${totalAmount}`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-bowl-food"></i>
        <p>Your feast tray is empty.<br>Add some royal dishes!</p>
      </div>`;
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'block';
  cartItemsContainer.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="ci-img">
        <img src="${c.image}" alt="${c.name}">
      </div>
      <div class="ci-info">
        <strong>${c.name}</strong>
        <span>₹${c.price} × ${c.qty}</span>
      </div>
      <div class="ci-controls">
        <button class="ci-btn" onclick="updateQty(${c.id}, -1)"><i class="fa-solid fa-minus"></i></button>
        <span class="ci-qty">${c.qty}</span>
        <button class="ci-btn" onclick="updateQty(${c.id}, 1)"><i class="fa-solid fa-plus"></i></button>
      </div>
    </div>
  `).join('');
}

// ── Order Checkout (Google Sheets Integration) ──────────────────
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxkyIf2qicvX7iWTdj8SWS_Pq_90yK8YBIJT52qRCRyIanutsfSi82uyLR0L9insgYX/exec'; // Google Apps Script Web App URL

placeOrderBtn.addEventListener('click', async () => {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const addr = document.getElementById('cust-addr').value.trim();

  if (!name) { alert('Please enter your full name.'); return; }
  if (!phone) { alert('Please enter your contact phone number.'); return; }
  if (!addr) { alert('Please enter your delivery area/address.'); return; }
  if (cart.length === 0) { alert('Your tray is empty!'); return; }

  const originalBtnText = placeOrderBtn.innerHTML;
  placeOrderBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Placing Order...';
  placeOrderBtn.style.pointerEvents = 'none';
  placeOrderBtn.style.opacity = '0.7';

  const totalAmount = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const orderDetails = cart.map(c => `${c.name} (x${c.qty}) = ₹${c.price * c.qty}`).join(' | ');

  const orderId = 'ORD-' + Math.floor(Math.random() * 90000 + 10000);
  
  const formData = new FormData();
  formData.append('action', 'create');
  formData.append('Order ID', orderId);
  formData.append('Name', name);
  formData.append('Phone', phone);
  formData.append('Address', addr);
  formData.append('Order Details', orderDetails);
  formData.append('Total Amount', '₹' + totalAmount);
  formData.append('Timestamp', new Date().toLocaleString());

  try {
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
      console.warn("Google Script URL is not set. Order submission simulated.");
      await new Promise(r => setTimeout(r, 1000)); // Simulate network delay
    } else {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: formData
      });
    }
    
    showToast('Order placed successfully!');
    cart.length = 0; // Clear cart
    renderCart();
    closeCartSidebar();
    
    // Clear inputs
    document.getElementById('cust-name').value = '';
    document.getElementById('cust-phone').value = '';
    document.getElementById('cust-addr').value = '';

  } catch (error) {
    console.error('Error placing order:', error);
    alert('There was a problem placing your order. Please try again or contact us via email.');
  } finally {
    placeOrderBtn.innerHTML = originalBtnText;
    placeOrderBtn.style.pointerEvents = 'auto';
    placeOrderBtn.style.opacity = '1';
  }
});

// ── Sidebar Controls ─────────────────────────────────────────
cartToggleBtn.addEventListener('click', () => { 
  cartSidebar.classList.add('open'); 
  cartOverlay.classList.add('open'); 
  
  // Close mobile nav menu if it's open
  const links = document.getElementById('nav-links');
  if (links) links.classList.remove('active');
  
  // Hide toast if it's currently showing
  if (toast) toast.classList.remove('show');
});
cartCloseBtn.addEventListener('click', closeCartSidebar);
cartOverlay.addEventListener('click', closeCartSidebar);
function closeCartSidebar() { cartSidebar.classList.remove('open'); cartOverlay.classList.remove('open'); }

// ── Toast Helper ──────────────────────────────────────────────
let toastTimeout;
function showToast(msg) {
  toastText.textContent = msg;
  toast.classList.add('show');
  
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 1500); // Shorter duration
}

// ── Navbar Scroll & Hamburger ─────────────────────────────────
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById('nav-links');

if (hamburger && navLinksContainer) {
  hamburger.addEventListener('click', () => {
    navLinksContainer.classList.toggle('active');
  });
  
  // Close menu when a link is clicked
  navLinksContainer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinksContainer.classList.remove('active');
    });
  });
}

// ── Init ──────────────────────────────────────────────────────
renderMenu();
renderCart();
