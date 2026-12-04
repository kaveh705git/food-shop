// worker/src/auth.js
export function verifyAdminToken(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  // در اینجا فقط وجود توکن را چک می‌کنیم. 
  // در مرحله ۶ (پنل مدیریت) توکن را با Supabase Auth اعتبارسنجی می‌کنیم.
  return authHeader.replace('Bearer ', '');
}
