// public/assets/js/menu.js

let allProducts = [];
let currentCategory = 'all';

document.addEventListener('DOMContentLoaded', async () => {
  Cart.updateBadge();
  window.addEventListener('cart:changed', () => Cart.updateBadge());
  
  // منوی موبایل
  document.getElementById('mobileToggle')?.addEventListener('click', function() {
    const nav = document.getElementById('mainNav');
    const open = nav.classList.toggle('open');
    this.classList.toggle('open', open);
  });

  // خواندن پارامتر دسته‌بندی از URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('cat')) {
    currentCategory = urlParams.get('cat');
  }

  await loadMenuData();
  bindAddToCart();
});

async function loadMenuData() {
  const grid = document.getElementById('menuProductsGrid');
  const sidebar = document.getElementById('categorySidebar');
  
  // نمایش اسکلت
  grid.innerHTML = Array(8).fill(UI.skeletonCard()).join('');

  try {
    const [catRes, prodRes] = await Promise.all([
      API.get('/api/categories'),
      API.get('/api/products')
    ]);

    if (catRes.success && prodRes.success) {
      allProducts = prodRes.data;
      
      // رندر سایدبار دسته‌بندی‌ها
      renderSidebar(catRes.data);
      
      // رندر محصولات (با فیلتر دسته‌بندی)
      renderProducts();
    }
  } catch (err) {
    console.error(err);
    grid.innerHTML = UI.emptyState('⚠️', 'خطا در دریافت اطلاعات');
  }
}

function renderSidebar(categories) {
  const sidebar = document.getElementById('categorySidebar');
  
  // بررسی می‌کنیم که آیا دسته‌بندی انتخاب شده در URL با UUID مطابقت دارد
  // (چون ما در صفحه اصلی لینک را با id (UUID) می‌فرستیم)
  
  const catItems = categories.map(c => `
    <li data-cat="${c.id}" class="${currentCategory === c.id ? 'active' : ''}">
      ${c.emoji || '🍽️'} ${escapeHtml(c.name)}
    </li>
  `).join('');

  sidebar.innerHTML = `
    <li data-cat="all" class="${currentCategory === 'all' ? 'active' : ''}">همه محصولات</li>
    ${catItems}
  `;

  // اضافه کردن رویداد کلیک
  sidebar.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      sidebar.querySelectorAll('li').forEach(el => el.classList.remove('active'));
      li.classList.add('active');
      currentCategory = li.dataset.cat;
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = document.getElementById('menuProductsGrid');
  
  let filtered = allProducts;
  if (currentCategory !== 'all') {
    // فیلتر بر اساس دسته‌بندی
    filtered = allProducts.filter(p => p.category_id === currentCategory);
  }

  if (!filtered.length) {
    grid.innerHTML = UI.emptyState('🍽️', 'محصولی در این دسته‌بندی یافت نشد');
    return;
  }

  grid.innerHTML = filtered.map(p => UI.productCard(p)).join('');
}

function bindAddToCart() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add"]');
    if (!btn) return;
    e.preventDefault();

    const id = btn.dataset.id;
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    Cart.add(product, 1);
  });
}
