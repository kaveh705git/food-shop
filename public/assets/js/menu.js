/* ============================================
   Menu — منطق صفحه منو غذاها
   ============================================ */

let allProducts = [];
let currentCategory = 'all';

document.addEventListener('DOMContentLoaded', async () => {
  // راه‌اندازی سبد خرید
  if (typeof Cart !== 'undefined') {
    Cart.updateBadge();
    window.addEventListener('cart:changed', () => Cart.updateBadge());
  }
  
  // منوی موبایل
  const toggle = document.getElementById('mobileToggle');
  if (toggle) {
    toggle.addEventListener('click', function() {
      const nav = document.getElementById('mainNav');
      const open = nav.classList.toggle('open');
      this.classList.toggle('open', open);
    });
  }

  // خواندن پارامتر دسته‌بندی از URL (اگر از صفحه اصلی کلیک شده باشد)
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('cat')) {
    currentCategory = urlParams.get('cat');
  }

  // دریافت داده‌ها از API
  await loadMenuData();
  
  // فعال‌سازی دکمه‌های افزودن به سبد
  bindAddToCart();
});

/* ===== دریافت داده‌ها ===== */
async function loadMenuData() {
  const grid = document.getElementById('menuProductsGrid');
  if (!grid) return;
  
  // نمایش اسکلت لودینگ
  grid.innerHTML = Array(8).fill(UI.skeletonCard()).join('');

  try {
    const [catRes, prodRes] = await Promise.all([
      API.get('/api/categories'),
      API.get('/api/products')
    ]);

    if (catRes.success && prodRes.success) {
      allProducts = prodRes.data;
      
      renderSidebar(catRes.data);
      renderProducts();
    }
  } catch (err) {
    console.error(err);
    grid.innerHTML = UI.emptyState('⚠️', 'خطا در دریافت اطلاعات');
  }
}

/* ===== رندر سایدبار دسته‌بندی‌ها ===== */
function renderSidebar(categories) {
  const sidebar = document.getElementById('categorySidebar');
  if (!sidebar) return;
  
  const catItems = categories.map(c => `
    <li data-cat="${c.id}" class="${currentCategory === c.id ? 'active' : ''}">
      ${c.emoji || '🍽️'} ${escapeHtml(c.name)}
    </li>
  `).join('');

  sidebar.innerHTML = `
    <li data-cat="all" class="${currentCategory === 'all' ? 'active' : ''}">همه محصولات</li>
    ${catItems}
  `;

  // رویداد کلیک روی دسته‌بندی‌ها
  sidebar.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      sidebar.querySelectorAll('li').forEach(el => el.classList.remove('active'));
      li.classList.add('active');
      currentCategory = li.dataset.cat;
      renderProducts();
    });
  });
}

/* ===== رندر محصولات (با فیلتر) ===== */
function renderProducts() {
  const grid = document.getElementById('menuProductsGrid');
  if (!grid) return;
  
  let filtered = allProducts;
  
  // فیلتر بر اساس دسته‌بندی
  if (currentCategory !== 'all' && currentCategory) {
    filtered = allProducts.filter(p => p.category_id === currentCategory);
  }

  if (!filtered || filtered.length === 0) {
    grid.innerHTML = UI.emptyState('🍽️', 'هیچ محصولی در این دسته‌بندی یافت نشد');
    return;
  }

  grid.innerHTML = filtered.map(p => UI.productCard(p)).join('');
}

/* ===== افزودن به سبد خرید ===== */
function bindAddToCart() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add"]');
    if (!btn) return;
    e.preventDefault();

    const id = btn.dataset.id;
    
    // پیدا کردن محصول از لیست واقعی
    const product = allProducts.find(p => p.id === id);
    
    if (product) {
      Cart.add(product, 1);
    } else {
      UI.toast('خطا: محصول یافت نشد', 'error');
    }
  });
}
