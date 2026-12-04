/* ============================================
   API Client — لایه ارتباط با Cloudflare Worker
   ============================================ */

const API = {
  async request(path, options = {}) {
    const url = window.APP_CONFIG.API_BASE.replace(/\/$/, '') + path;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    // توکن مدیر اگر وجود داشته باشد
    const adminToken = localStorage.getItem('admin_token');
    if (adminToken) headers['Authorization'] = `Bearer ${adminToken}`;

    try {
      const res = await fetch(url, {
        ...options,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'خطا در ارتباط با سرور');
      }
      return data;
    } catch (err) {
      // اگر API در دسترس نبود (مرحله ۱ - Mock)
      console.warn('[API] fallback:', err.message);
      throw err;
    }
  },

  get(path) { return this.request(path, { method: 'GET' }); },
  post(path, body) { return this.request(path, { method: 'POST', body }); },
  put(path, body) { return this.request(path, { method: 'PUT', body }); },
  del(path) { return this.request(path, { method: 'DELETE' }); },
};

window.API = API;