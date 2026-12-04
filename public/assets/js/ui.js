/* ============================================
   UI Helpers — Toast, Product Card, Skeleton
   ============================================ */

const UI = {
  /* ===== Toast ===== */
  toast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(-30px)';
      setTimeout(() => el.remove(), 300);
    }, duration);
  },

  /* ===== Product Card HTML ===== */
  productCard(p) {
    const hasDiscount = p.discount_price && p.discount_price < p.price;
    const finalPrice = hasDiscount ? p.discount_price : p.price;
    const outOfStock = p.is_available === false || p.stock === 0;

    const badges = [];
    if (p.is_bestseller) badges.push('<span class="badge badge-bestseller">🔥 پرفروش</span>');
    if (p.is_special) badges.push('<span class="badge badge-special">⭐ ویژه</span>');
    if (hasDiscount) {
      const pct = Math.round((1 - p.discount_price / p.price) * 100);
      badges.push(`<span class="badge badge-discount">${pct}% تخفیف</span>`);
    }
    if (outOfStock) badges.push('<span class="badge badge-out">ناموجود</span>');

    const imgSrc = p.image_url || '/assets/img/placeholder.webp';

    return `
      <article class="product-card ${outOfStock ? 'out-of-stock' : ''}" data-id="${p.id}">
        <div class="product-badges">${badges.join('')}</div>
        <img class="product-image" src="${imgSrc}" alt="${escapeHtml(p.name)}"
             loading="lazy" width="400" height="300" />
        <div class="product-body">
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.description || '')}</p>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-current">
                ${formatPrice(finalPrice)}
                <span class="price-unit">تومان</span>
              </span>
              ${hasDiscount ? `<span class="price-old">${formatPrice(p.price)}</span>` : ''}
            </div>
          </div>
          <button class="btn-add" data-action="add" data-id="${p.id}" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'ناموجود' : '🛒 افزودن به سبد'}
          </button>
        </div>
      </article>
    `;
  },

  skeletonCard() {
    return `
      <div class="product-card skeleton" style="height:340px;"></div>
    `;
  },

  emptyState(icon, title, subtitle = '') {
    return `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-icon">${icon}</div>
        <h3>${title}</h3>
        ${subtitle ? `<p>${subtitle}</p>` : ''}
      </div>
    `;
  },
};

/* جلوگیری از XSS در قالب‌ها */
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

window.UI = UI;
window.escapeHtml = escapeHtml;