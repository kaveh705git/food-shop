// worker/src/validate.js
export function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim(); // حذف تگ‌های HTML خطرناک
}

export function isValidPhone(phone) {
  return /^09[0-9]{9}$/.test(phone);
}

export function isValidUUID(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
