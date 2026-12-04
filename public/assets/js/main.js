/* ============================================
   Main — صفحه اصلی (منوی موبایل، دسته‌بندی، محصولات)
   ============================================ */

/* ===== داده نمونه (Mock) — مرحله ۴ به دیتابیس وصل می‌شود ===== */
const MOCK_CATEGORIES = [
  { id: 1, name: 'ساندویچ', emoji: '🥪', count: 18 },
  { id: 2, name: 'همبرگر', emoji: '🍔', count: 12 },
  { id: 3, name: 'پیتزا', emoji: '🍕', count: 15 },
  { id: 4, name: 'فلافل', emoji: '🧆', count: 6 },
  { id: 5, name: 'سوخاری', emoji: '🍗', count: 9 },
  { id: 6, name: 'سیب‌زمینی', emoji: '🍟', count: 7 },
  { id: 7, name: 'غذاهای ایرانی', emoji: '🍚', count: 11 },
  { id: 8, name: 'نوشیدنی', emoji: '🥤', count: 14 },
];

const MOCK_PRODUCTS = [
  { id: 101, name: 'ساندویچ برگر ویژه', description: 'گوشت چرخ‌کرده، پنیر چدار، سس مخصوص', price: 145000, discount_price: 119000, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=70', category_id: 1, is_bestseller: true, is_special: true, is_available: true },
  { id: 102, name: 'پیتزا پپرونی', description: 'خمیر تازه، پپرونی، پنیر موزارلا', price: 220000, discount_price: 189000, image_url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=70', category_id: 3, is_bestseller: true, is_special: false, is_available: true },
  { id: 103, name: 'همبرگر دوبل', description: 'دو لایه گوشت، پنیر، کاهو، گوجه', price: 185000, discount_price: null, image_url: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&q=70', category_id: 2, is_bestseller: true, is_special: false, is_available: true },
  { id: 104, name: 'ساندویچ فلافل', description: 'فلافل تازه، سبزیجات، سس کنجدی', price: 75000, discount_price: 65000, image_url: 'https://images.unsplash.com/photo-1593001874117-c99c800e3eb1?w=400&q=70', category_id: 1, is_bestseller: false, is_special: true, is_available: true },
  { id: 105, name: 'مرغ سوخاری', description: 'تکه مرغ تازه با پوشش ترد', price: 165000, discount_price: null, image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&q=70', category_id: 5, is_bestseller: true, is_special: false, is_available: true },
  { id: 106, name: 'سیب‌زمینی سرخ‌کرده', description: 'با سس مخصوص', price: 55000, discount_price: 45000, image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=70', category_id: 6, is_bestseller: false, is_special: true, is_available: true },
  { id: 107, name: 'چلوکباب کوبیده', description: 'دو سیخ کوبیده، برنج ایرانی', price: 285000, discount_price: null, image_url: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&q=70', category_id: 7, is_bestseller: true, is_special: false, is_available: true },
  { id: 108, name: 'نوشیدنی کوکا', description: 'نوشیدنی خنک ۳۰۰ میلی‌لیتر', price: 25000, discount_price: null, image_url: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=70', category_id: 8, is_bestseller: false, is_special: false, is_available: true },
  { id: 109, name: 'ساندویچ شنیسل مرغ', description: 'فیله مرغ سوخاری، سس مخصوص', price: 155000, discount_price: 139000, image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=70', category_id: 1, is_bestseller: false, is_special: true, is_available: true },
  { id: 110, name: 'پیتزا مخصوص', description: 'قارچ، ژامبون، فلفل دلمه', price: 245000, discount_price: null, image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=70', category_id: 3, is_bestseller: true, is_special: false, is_available: true },
];

document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initMobileMenu();
  initHeaderScroll();
  initCartBadge();
  renderCategories();
  renderProductSections();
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
  Cart.updateBadge();
  window.addEventListener('cart:changed', () => Cart.updateBadge());
}

/* ===== Categories ===== */
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  grid.innerHTML = MOCK_CATEGORIES.map(c => `
    <a href="/menu.html?cat=${c.id}" class="category-card">
      <div class="category-emoji">${c.emoji}</div>
      <div class="category-name">${c.name}</div>
      <div class="category-count">${c.count} آیتم</div>
    </a>
  `).join('');
}

/* ===== Product sections ===== */
function renderProductSections() {
  const bestsellers = MOCK_PRODUCTS.filter(p => p.is_bestseller).slice(0, 4);
  const specials = MOCK_PRODUCTS.filter(p => p.is_special).slice(0, 4);
  const newest = [...MOCK_PRODUCTS].sort((a, b) => b.id - a.id).slice(0, 4);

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

/* ===== Add to cart ===== */

/* ===== افزودن به سبد خرید ===== */
function bindAddToCart() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add"]');
    if (!btn) return;
    e.preventDefault();

    // شناسه محصول را از دکمه می‌خوانیم
    const id = btn.dataset.id;
    
    // پیدا کردن محصول از لیست محصولاتی که از API گرفتیم
    // نکته: ما باید محصولات را در یک متغیر سراسری ذخیره کرده باشیم
    // در کد main.js، ما قبلاً MOCK_PRODUCTS داشتیم. حالا باید از allProducts استفاده کنیم.
    // اما چون main.js محصولات را در تابع loadHomePageData می‌گیرد، باید آن‌ها را جایی ذخیره کنیم.
    
    // راه حل ساده: ما در تابع loadHomePageData یک متغیر سراسری به نام globalProducts می‌سازیم.
    if (window.globalProducts) {
      const product = window.globalProducts.find(p => p.id === id);
      if (product) {
        Cart.add(product, 1);
      } else {
        UI.toast('محصول یافت نشد', 'error');
      }
    } else {
        UI.toast('خطا: محصولات لود نشده‌اند', 'error');
    }
  });
}
