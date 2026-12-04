/* ============================================
   Config — تنظیمات سمت مرورگر
   ⚠️ هرگز کلید Service Role اینجا نگذارید
   ============================================ */

window.APP_CONFIG = {
  // آدرس API (Cloudflare Worker)
  // در مرحله ۳ بعد از deploy Worker این مقدار را پر می‌کنیم
  API_BASE: 'https://food-shop-api.kaveh-work-6632.workers.dev/',  // ← بعداً تغییر می‌دهیم

  // Supabase (فقط کلید عمومی — امن با RLS)
  SUPABASE_URL: '',        // ← مرحله ۲ پر می‌شود
  SUPABASE_ANON_KEY: '',   // ← مرحله ۲ پر می‌شود

  // نام برند
  BRAND_NAME: 'فست‌فود من',

  // تنظیمات سبد
  CART_STORAGE_KEY: 'foodshop_cart_v1',

  // فرمت پول
  CURRENCY: 'تومان',
};

// فرمت‌کننده عدد فارسی
window.formatPrice = function (num) {
  const n = Number(num) || 0;
  return n.toLocaleString('fa-IR');
};

window.formatPriceWithUnit = function (num) {
  return formatPrice(num) + ' ' + (window.APP_CONFIG.CURRENCY);
};
