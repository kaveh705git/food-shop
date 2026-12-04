/* ============================================
   Main — منطق صفحه اصلی (خانه)
   ============================================ */

let homeProducts = []; // ذخیره محصولات در حافظه برای استفاده در سبد خرید

document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initMobileMenu();
  initHeaderScroll();
  initCartBadge();
  
  // دریافت داده‌ها از API
  loadHomePageData();
  
  // فعال‌سازی دکمه‌های افزودن به سبد
  bindAddToCart();
});

/* ===== Year ===== */
function initYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear().toLocaleString('fa-IR', { useGrouping: false });
}

/* ===== Mobile Menu ===== */
function initMobileMenu() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ===== Header scroll shadow ===== */
function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ===== Cart badge ===== */
function initCartBadge() {
  if (typeof Cart !== 'undefined') {
    Cart.updateBadge();
    window.addEventListener('cart:changed', () => Cart.updateBadge());
  }
}

/* ===== دریافت اطلاعات از API ===== */
async function loadHomePageData() {
  showSkeletons();

  try {
    const [catRes, prodRes] = await Promise.all([
      API.get('/api/categories'),
      API.get('/api/products')
    ]);

    if (catRes.success && prodRes.success) {
      // ذخیره محصولات برای استفاده در سبد خرید
      homeProducts = prodRes.data; 
      
      renderCategories(catRes.data);
      renderProductSections(homeProducts);
    } else {
      throw new Error('خطا در دریافت داده‌ها');
    }
  } catch (err) {
    console.error(err);
    UI.toast('خطا در ارتباط با سرور. لطفاً اینترنت خود را بررسی کنید.', 'error');
    showEmptyStates();
  }
}

/* ===== نمایش لودینگ ===== */
function showSkeletons() {
  const grids = ['categoriesGrid', 'bestsellersGrid', 'specialGrid', 'newestGrid'];
  grids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === 'categoriesGrid') {
      el.innerHTML = Array(8).fill('<div class="skeleton" style="height:120px;"></div>').join('');
    } else {
      el.innerHTML = Array(4).fill(UI.skeletonCard()).join('');
    }
  });
}

/* ===== نمایش خطا ===== */
function showEmptyStates() {
  const grids = ['categoriesGrid', 'bestsellersGrid', 'specialGrid', 'newestGrid'];
  grids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = UI.emptyState('⚠️', 'خطا در دریافت اطلاعات', 'لطفاً صفحه را رفرش کنید.');
  });
}

/* ===== رندر دسته‌بندی‌ها ===== */
function renderCategories(categories) {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  if (!categories.length) {
    grid.innerHTML = UI.emptyState('📂', 'دسته‌بندی یافت نشد');
    return;
  }

  grid.innerHTML = categories.map(c => `
    <a href="/menu.html?cat=${c.id}" class="category-card">
      <div class="category-emoji">${c.emoji || '🍽️'}</div>
      <div class="category-name">${escapeHtml(c.name)}</div>
    </a>
  `).join('');
}

/* ===== رندر بخش‌های محصولات ===== */
function renderProductSections(products) {
  const bestsellers = products.filter(p => p.is_bestseller).slice(0, 4);
  const specials = products.filter(p => p.is_special).slice(0, 4);
  const newest = [...products].slice(0, 4); 

  fillGrid('bestsellersGrid', bestsellers);
  fillGrid('specialGrid', specials);
  fillGrid('newestGrid', newest);
}

function fillGrid(id, products) {
  const grid = document.getElementById(id);
  if (!grid) return;
  
  if (!products.length) {
    grid.innerHTML = UI.emptyState('🍽️', 'محصولی یافت نشد');
    return;
  }
  
  grid.innerHTML = products.map(p => UI.productCard(p)).join('');
}

/* ===== افزودن به سبد خرید ===== */
function bindAddToCart() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add"]');
    if (!btn) return;
    e.preventDefault();

    // شناسه محصول را از دکمه می‌خوانیم
    const id = btn.dataset.id;
    
    // پیدا کردن محصول از لیست واقعی که از API گرفتیم
    const product = homeProducts.find(p => p.id === id);
    
    if (product) {
      Cart.add(product, 1);
    } else {
      UI.toast('خطا: محصول یافت نشد', 'error');
    }
  });
}
