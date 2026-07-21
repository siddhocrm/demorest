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
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 2,
    cat: 'biryani',
    name: 'Royal Mutton Dum Biryani (Awadhi Style)',
    desc: 'Succulent juicy mutton chunks dum-cooked in sealed clay handi with saffron-infused basmati, secret royal spices from Lucknow, and boiled egg.',
    price: 260,
    type: 'nonveg',
    image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 3,
    cat: 'biryani',
    name: 'Subz Nawabi Veg & Paneer Dum Biryani',
    desc: 'Garden-fresh seasonal vegetables and soft paneer cubes simmered with fragrant basmati, pure desi ghee, rose water, and whole cardamom.',
    price: 140,
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 4,
    cat: 'sides',
    name: 'Smoky Tandoori Chicken Tikka (4 Pcs)',
    desc: 'Boneless chicken thighs marinated overnight in hung curd and red Kashmiri chili, roasted to smoky perfection over glowing charcoal.',
    price: 160,
    type: 'nonveg',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 5,
    cat: 'drinks',
    name: 'Shahi Rose & Saffron Sweet Lassi',
    desc: 'Thick, creamy hand-churned yoghurt drink infused with sweet organic rose syrup, crushed pistachios, and pure Kashmir saffron strands.',
    price: 65,
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1571006682668-8092a488c9a3?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 6,
    cat: 'desserts',
    name: 'Hot Kesari Khoya Gulab Jamun (2 Pcs)',
    desc: 'Melt-in-your-mouth khoya dumplings deep-fried to a golden brown and soaked warm in cardamom-saffron sugar syrup.',
    price: 50,
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=800&auto=format&fit=crop'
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

// ── WhatsApp Checkout ────────────────────────────────────────
placeOrderBtn.addEventListener('click', () => {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const addr = document.getElementById('cust-addr').value.trim();

  if (!name) { alert('Please enter your full name.'); return; }
  if (!phone) { alert('Please enter your contact phone/WhatsApp number.'); return; }
  if (!addr) { alert('Please enter your delivery area/address.'); return; }

  const totalAmount = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const orderLines = cart.map(c => `• *${c.name}* × ${c.qty} = ₹${c.price * c.qty}`).join('\n');

  const msg = `👑 *New Royal Biryani Order — Siddho's Biryani House*\n\n👤 Customer: *${name}*\n📱 Phone/WA: ${phone}\n📍 Delivery Area: ${addr}\n\n*Ordered Dishes:*\n${orderLines}\n\n💰 *Total Payable: ₹${totalAmount}*\n\nPlease confirm order acceptance and estimated delivery time!`;

  window.open(`https://wa.me/918900415759?text=${encodeURIComponent(msg)}`, '_blank');
});

// ── Sidebar Controls ─────────────────────────────────────────
cartToggleBtn.addEventListener('click', () => { cartSidebar.classList.add('open'); cartOverlay.classList.add('open'); });
cartCloseBtn.addEventListener('click', closeCartSidebar);
cartOverlay.addEventListener('click', closeCartSidebar);
function closeCartSidebar() { cartSidebar.classList.remove('open'); cartOverlay.classList.remove('open'); }

// ── Toast Helper ──────────────────────────────────────────────
function showToast(msg) {
  toastText.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

// ── Navbar Scroll & Hamburger ─────────────────────────────────
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

const hamburger = document.getElementById('hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const links = document.getElementById('nav-links');
    links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
    if (links.style.display === 'flex') {
      links.style.position = 'absolute';
      links.style.top = '100%';
      links.style.left = '0';
      links.style.right = '0';
      links.style.background = '#ffffff';
      links.style.padding = '18px 24px';
      links.style.flexDirection = 'column';
      links.style.boxShadow = '0 12px 30px rgba(153,27,27,0.15)';
      links.style.borderBottom = '2px solid var(--border)';
    }
  });
}

// ── Init ──────────────────────────────────────────────────────
renderMenu();
renderCart();
