// public/assets/js/auth.js

// ⚠️ مقادیر خود را از تنظیمات Supabase جایگزین کنید
const SUPABASE_URL = 'https://kbwcofcrjktmezrljbkm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_xZ8UCuL1Chljx_ND6D_aVQ_OqbURuIl';

// بارگذاری کتابخانه Supabase (اگر قبلاً بارگذاری نشده باشد)
if (typeof window.supabase === 'undefined') {
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  script.onload = initAuth;
  document.head.appendChild(script);
} else {
  initAuth();
}

function initAuth() {
  if (SUPABASE_URL === 'YOUR_SUPABASE_URL') {
    console.warn('Supabase URL is not configured in auth.js');
    return;
  }

  const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  window.supabaseClient = supabaseClient; // ذخیره در window برای استفاده در صفحات دیگر

  supabaseClient.auth.getSession().then(({ data: { session } }) => {
    updateAuthUI(session);
  });
}

function updateAuthUI(session) {
  const btn = document.getElementById('userAuthBtn');
  const text = document.getElementById('userAuthText');
  
  if (!btn || !text) return;

  if (session && session.user) {
    // کاربر لاگین کرده است
    const fullName = session.user.user_metadata?.full_name || 'پنل کاربری';
    const firstName = fullName.split(' ')[0];
    text.textContent = firstName;
    btn.href = '/dashboard.html';
    btn.title = 'پنل کاربری';
    btn.style.borderColor = '#e63946';
    btn.style.color = '#e63946';
    btn.style.background = '#fff8f5';
  } else {
    // کاربر مهمان است
    text.textContent = 'ورود / ثبت‌نام';
    btn.href = '/login.html';
    btn.title = 'ورود / ثبت‌نام';
    btn.style.borderColor = '';
    btn.style.color = '';
    btn.style.background = '';
  }
}
