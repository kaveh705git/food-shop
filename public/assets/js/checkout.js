// public/assets/js/checkout.js

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  setupFormListeners();
});

/* ===== نمایش اقلام سبد ===== */
function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  if (!container) return;

  const items = Cart.read();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>سبد خرید شما خالی است</h3>
        <p>می‌توانید از منوی غذاها محصولی را انتخاب کنید.</p>
        <a href="/menu.html" class="btn btn-primary" style="margin-top: var(--space-4);">مشاهده منو</a>
      </div>
    `;
    updateSummary();
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="cart-item">
      <img src="${item.image_url || '/assets/img/placeholder.webp'}" alt="${escapeHtml(item.name)}" />
      <div class="cart-item-info">
        <div class="cart-item-title">${escapeHtml(item.name)}</div>
        <div class="cart-item-price">${formatPrice(item.unit_price)} تومان</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="changeQty('${item.line_key}', -1)">−</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="changeQty('${item.line_key}', 1)">+</button>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="removeItem('${item.line_key}')">حذف</button>
    </div>
  `).join('');

  updateSummary();
}

/* ===== تغییر تعداد ===== */
window.changeQty = function(lineKey, delta) {
  const items = Cart.read();
  const item = items.find(i => i.line_key === lineKey);
  if (!item) return;
  
  const newQty = item.quantity + delta;
  Cart.updateQuantity(lineKey, newQty);
  renderCart(); // رفرش صفحه
};

/* ===== حذف آیتم ===== */
window.removeItem = function(lineKey) {
  Cart.remove(lineKey);
  renderCart();
};

/* ===== به‌روزرسانی خلاصه سفارش ===== */
function updateSummary() {
  const items = Cart.read();
  const subtotal = Cart.subtotal(); 
  const deliveryFee = 30000; // فعلاً ثابت (بعداً از تنظیمات خوانده می‌شود)
  
  const total = subtotal > 0 ? subtotal + deliveryFee : 0;

  document.getElementById('subtotalText').textContent = formatPrice(subtotal) + ' تومان';
  document.getElementById('deliveryFeeText').textContent = formatPrice(deliveryFee) + ' تومان';
  document.getElementById('totalText').textContent = formatPrice(total) + ' تومان';
}

/* ===== شنونده‌های فرم ===== */
function setupFormListeners() {
  const submitBtn = document.getElementById('submitOrderBtn');
  const checkoutForm = document.getElementById('checkoutForm'); // فرم را گرفتیم

  // تغییر روش دریافت (اگر حضوری باشد، هزینه ارسال صفر می‌شود)
  document.getElementById('deliveryMethod').addEventListener('change', (e) => {
    const isPickup = e.target.value === 'pickup';
    const fee = isPickup ? 0 : 30000;
    document.getElementById('deliveryFeeText').textContent = formatPrice(fee) + ' تومان';
    
    const subtotal = Cart.subtotal();
    const total = subtotal > 0 ? subtotal + fee : 0;
    document.getElementById('totalText').textContent = formatPrice(total) + ' تومان';
  });

  // جلوگیری از رفتار پیش‌فرض فرم (رفرش صفحه)
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
  });

  // ارسال فرم
  submitBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const items = Cart.read();
    if (items.length === 0) {
      UI.toast('سبد خرید شما خالی است', 'error');
      return;
    }

    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const address = document.getElementById('customerAddress').value.trim();
    const deliveryMethod = document.getElementById('deliveryMethod').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const note = document.getElementById('customerNote').value.trim();

    // اعتبارسنجی سمت کلاینت
    if (name.length < 3) return UI.toast('نام و نام خانوادگی را کامل وارد کنید', 'error');
    if (!/^09[0-9]{9}$/.test(phone)) return UI.toast('شماره تلفن نامعتبر است (مثال: 09123456789)', 'error');
    if (deliveryMethod === 'delivery' && address.length < 10) return UI.toast('آدرس دقیق را وارد کنید', 'error');

    // آماده‌سازی داده برای ارسال به API
    const payload = {
      customer_name: name,
      customer_phone: phone,
      customer_address: address,
      delivery_method: deliveryMethod,
      payment_method: paymentMethod,
      customer_note: note,
      items: items.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        note: i.note || '',
        addons: [] // در آینده اضافه می‌شود
      }))
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'در حال ثبت...';

    try {
      // ارسال به Cloudflare Worker
      const res = await API.post('/api/orders', payload);

      if (res.success) {
        localStorage.setItem('last_order_tracking', res.tracking_code);
        UI.toast('سفارش با موفقیت ثبت شد!', 'success');
        Cart.clear();
        
        // استفاده از Alert برای اطمینان از دیده شدن پیغام
        setTimeout(() => {
          alert(`✅ سفارش شما با موفقیت ثبت شد.\n\nکد پیگیری شما: ${res.tracking_code}\n\nلطفاً این کد را برای پیگیری سفارش نگه دارید.`);
          window.location.href = `/track.html?code=${res.tracking_code}`;
        }, 1000);
      } else {
        UI.toast(res.message || 'خطا در ثبت سفارش', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'ثبت نهایی سفارش';
      }
    } catch (err) {
      console.error('API Error:', err);
      // نمایش خطای دقیق‌تر برای دیباگ
      UI.toast(err.message || 'خطا در ارتباط با سرور', 'error');
      alert('خطا در ثبت سفارش. لطفاً کنسول مرورگر (F12) را بررسی کنید.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'ثبت نهایی سفارش';
    }
  });
}
