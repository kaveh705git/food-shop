/* ============================================
   Cart — منطق سبد خرید با LocalStorage
   ============================================ */

const Cart = {
  key() { return window.APP_CONFIG.CART_STORAGE_KEY || 'foodshop_cart_v1'; },

  read() {
    try {
      return JSON.parse(localStorage.getItem(this.key())) || [];
    } catch { return []; }
  },

  write(items) {
    localStorage.setItem(this.key(), JSON.stringify(items));
    this.updateBadge();
    window.dispatchEvent(new CustomEvent('cart:changed', { detail: items }));
  },

  /* افزودن محصول (اگر بود، تعداد زیاد شود) */
  add(product, quantity = 1, addons = [], note = '') {
    const items = this.read();
    // کلید یکتا: product + addons + note (اگر توضیح متفاوت باشد، آیتم جدید)
    const addonKey = addons.map(a => a.id).sort().join(',');
    const lineKey = `${product.id}__${addonKey}__${note}`;

    const existing = items.find(i => i.line_key === lineKey);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        line_key: lineKey,
        product_id: product.id,
        name: product.name,
        image_url: product.image_url,
        unit_price: product.discount_price && product.discount_price < product.price
          ? product.discount_price
          : product.price,
        base_price: product.price,
        quantity,
        addons: addons.map(a => ({ id: a.id, name: a.name, price: a.price })),
        note: note || '',
      });
    }
    this.write(items);
    UI.toast('به سبد خرید اضافه شد ✅', 'success');
  },

  remove(lineKey) {
    const items = this.read().filter(i => i.line_key !== lineKey);
    this.write(items);
  },

  updateQuantity(lineKey, qty) {
    const items = this.read();
    const it = items.find(i => i.line_key === lineKey);
    if (!it) return;
    if (qty <= 0) return this.remove(lineKey);
    it.quantity = Math.min(qty, 99);
    this.write(items);
  },

  clear() {
    localStorage.removeItem(this.key());
    this.updateBadge();
    window.dispatchEvent(new CustomEvent('cart:changed', { detail: [] }));
  },

  /* جمع تعداد */
  count() {
    return this.read().reduce((s, i) => s + i.quantity, 0);
  },

  /* جمع مبلغ (برای نمایش؛ سرور مبلغ نهایی را محاسبه می‌کند) */
  subtotal() {
    return this.read().reduce((sum, item) => {
      const addonsTotal = item.addons.reduce((s, a) => s + (a.price || 0), 0);
      return sum + (item.unit_price + addonsTotal) * item.quantity;
    }, 0);
  },

  updateBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    const c = this.count();
    badge.textContent = c > 99 ? '99+' : c;
    badge.style.display = c > 0 ? 'flex' : 'none';
  },
};

window.Cart = Cart;