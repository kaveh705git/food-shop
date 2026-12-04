// worker/src/supabase.js
export class SupabaseClient {
  constructor(env) {
    this.url = env.SUPABASE_URL;
    this.key = env.SUPABASE_SERVICE_ROLE_KEY; // فقط در سمت سرور!
  }

  // متد عمومی برای درخواست‌ها
  async request(endpoint, options = {}) {
    const headers = {
      'apikey': this.key,
      'Authorization': `Bearer ${this.key}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...(options.headers || {}),
    };

    const res = await fetch(`${this.url}/rest/v1/${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || data.error_description || 'Supabase error');
    }
    return data;
  }

  get(table, query = '') { return this.request(`${table}?${query}`); }
  post(table, body) { return this.request(table, { method: 'POST', body: JSON.stringify(body) }); }
  patch(table, query, body) { return this.request(`${table}?${query}`, { method: 'PATCH', body: JSON.stringify(body) }); }
  delete(table, query) { return this.request(`${table}?${query}`, { method: 'DELETE' }); }
}
