// worker/src/routes.js
import { SupabaseClient } from './supabase.js';
import { sanitizeString } from './validate.js';

// ساخت پاسخ استاندارد JSON
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*', // در مرحله ۸ محدود می‌کنیم
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      ...extraHeaders,
    },
  });
}

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // مدیریت CORS (پیش‌پرواز)
  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  const sb = new SupabaseClient(env);

  try {
    // ==========================================
    // مسیرهای عمومی (بدون نیاز به احراز هویت)
    // ==========================================

    // دریافت دسته‌بندی‌ها
    if (path === '/api/categories' && method === 'GET') {
      const data = await sb.get('categories', 'is_active=eq.true&order=name.asc');
      return json({ success: true, data });
    }

    // دریافت محصولات (با فیلتر دسته‌بندی در صورت وجود)
    if (path === '/api/products' && method === 'GET') {
      const catId = url.searchParams.get('category');
      let query = 'is_available=eq.true&order=created_at.desc';
      if (catId) query += `&category_id=eq.${catId}`;
      const data = await sb.get('products', query);
      return json({ success: true, data });
    }

    // دریافت جزئیات یک محصول (با افزودنی‌ها)
    if (path.startsWith('/api/products/') && method === 'GET') {
      const id = path.split('/')[3];
      const [product] = await sb.get(`products?id=eq.${id}`);
      if (!product) return json({ success: false, message: 'محصول یافت نشد' }, 404);
      
      const addons = await sb.get(`product_addons?product_id=eq.${id}&is_active=eq.true`);
      return json({ success: true, data: { ...product, addons } });
    }

    // دریافت تنظیمات فروشگاه
    if (path === '/api/settings' && method === 'GET') {
      const [data] = await sb.get('store_settings', 'id=eq.1');
      return json({ success: true, data });
    }

    // ==========================================
    // ثبت سفارش (امن و محاسبه قیمت سمت سرور)
    // ==========================================
    if (path === '/api/orders' && method === 'POST') {
      const body = await request.json();
      
      // ۱. اعتبارسنجی ورودی
      const customerName = sanitizeString(body.customer_name);
      const customerPhone = sanitizeString(body.customer_phone);
      const customerAddress = sanitizeString(body.customer_address);
      const deliveryMethod = body.delivery_method;
      const paymentMethod = body.payment_method;
      const items = body.items || [];

      if (!customerName || customerName.length < 3) return json({ success: false, message: 'نام نامعتبر است' }, 400);
      if (!/^09[0-9]{9}$/.test(customerPhone)) return json({ success: false, message: 'شماره تلفن نامعتبر است' }, 400);
      if (deliveryMethod === 'delivery' && !customerAddress) return json({ success: false, message: 'آدرس الزامی است' }, 400);
      if (!items.length) return json({ success: false, message: 'سبد خرید خالی است' }, 400);

      // ۲. خواندن تنظیمات فروشگاه
      const [settings] = await sb.get('store_settings', 'id=eq.1');
      if (!settings.is_ordering_enabled) return json({ success: false, message: settings.closure_message }, 403);

      // ۳. محاسبه قیمت در سمت سرور (به مرورگر اعتماد نمی‌کنیم)
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const [product] = await sb.get(`products?id=eq.${item.product_id}`);
        if (!product || !product.is_available) continue;

        const unitPrice = product.discount_price || product.price;
        let addonsTotal = 0;
        const selectedAddons = [];

        if (item.addons && Array.isArray(item.addons)) {
          for (const addonId of item.addons) {
            const [addon] = await sb.get(`product_addons?id=eq.${addonId}`);
            if (addon) {
              addonsTotal += addon.price;
              selectedAddons.push({ id: addon.id, name: addon.name, price: addon.price });
            }
          }
        }

        const itemTotal = (unitPrice + addonsTotal) * item.quantity;
        subtotal += itemTotal;

        orderItems.push({
          product_id: product.id,
          product_name: product.name,
          unit_price: unitPrice,
          quantity: item.quantity,
          addons: selectedAddons,
          item_note: sanitizeString(item.note || ''),
          total_price: itemTotal,
        });
      }

      if (subtotal < settings.min_order_amount) {
        return json({ success: false, message: `حداقل مبلغ سفارش ${settings.min_order_amount} تومان است.` }, 400);
      }

      // ۴. محاسبه هزینه ارسال و مبلغ کل
      const deliveryFee = deliveryMethod === 'delivery' ? settings.delivery_fee : 0;
      const totalAmount = subtotal + deliveryFee;

      // ۵. تولید کد پیگیری یکتا
      const trackingCode = 'FD-' + Math.random().toString(36).substring(2, 8).toUpperCase();

      // ۶. درج سفارش
      const [newOrder] = await sb.post('orders', {
        tracking_code: trackingCode,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_address: customerAddress,
        delivery_method: deliveryMethod,
        payment_method: paymentMethod,
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
        customer_note: sanitizeString(body.customer_note || ''),
        status: 'pending',
      });

      // ۷. درج آیتم‌ها
      await sb.post('order_items', orderItems.map(i => ({ ...i, order_id: newOrder.id })));

      // ۸. ثبت تاریخچه وضعیت
      await sb.post('order_status_history', { order_id: newOrder.id, status: 'pending' });

      return json({ success: true, tracking_code: trackingCode, total: totalAmount });
    }

    // ==========================================
    // پیگیری سفارش
    // ==========================================
    if (path === '/api/track' && method === 'POST') {
      const body = await request.json();
      const trackingCode = sanitizeString(body.tracking_code);
      const phone = sanitizeString(body.phone);

      if (!trackingCode || !phone) return json({ success: false, message: 'اطلاعات ناقص است' }, 400);

      const orders = await sb.get('orders', `tracking_code=eq.${trackingCode}&customer_phone=eq.${phone}`);
      if (!orders.length) return json({ success: false, message: 'سفارشی با این مشخصات یافت نشد' }, 404);

      const order = orders[0];
      const items = await sb.get('order_items', `order_id=eq.${order.id}`);
      const history = await sb.get('order_status_history', `order_id=eq.${order.id}&order=created_at.asc`);

      return json({ success: true, data: { ...order, items, history } });
    }

    // مسیر پیش‌فرض (404)
    return json({ success: false, message: 'مسیر یافت نشد' }, 404);

  } catch (err) {
    console.error('Worker Error:', err);
    return json({ success: false, message: err.message || 'خطای داخلی سرور' }, 500);
  }
}
