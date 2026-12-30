/* 核心：图标、API、路由、布局、通用组件 */
const ICONS = {
  stethoscope:'<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  'circle-play':'<path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"/><circle cx="12" cy="12" r="10"/>',
  'clipboard-list':'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  'file-text':'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'book-open':'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  'chart-column':'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  menu:'<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  'log-out':'<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  search:'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  'user-check':'<path d="m16 11 2 2 4-4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>',
  'user-x':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/>',
  'trash-2':'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  'circle-check-big':'<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
  'circle-x':'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  download:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'chevron-left':'<path d="m15 18-6-6 6-6"/>',
  'chevron-right':'<path d="m9 18 6-6-6-6"/>',
  play:'<polygon points="6 3 20 12 6 21 6 3"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  'circle-alert':'<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  'arrow-left':'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'
};
const icon = (n, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return isNaN(d) ? '-' : d.toLocaleDateString('zh-CN');
}
function fmtDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d)) return '-';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fmtSize(n) {
  n = Number(n || 0);
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}
function fmtDur(sec) {
  sec = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* ---------------- 状态 ---------------- */
let ME = null;
// 前端静态托管在 CloudBase 域名下时，API 指向 Supabase Edge Function；本地 python 服务用相对路径
const SUPABASE_FN_BASE = 'https://ldbfrgiviiuoqlhnvtko.supabase.co/functions/v1';
// 非本机地址（GitHub Pages / CloudBase 等线上站点）统一走 Supabase；本机/内网仍走相对路径（Python 本地版）
const IS_LOCAL_HOST = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
const API_BASE = IS_LOCAL_HOST ? '' : SUPABASE_FN_BASE;
let CURRENT_QUERY = '';

/* ---------------- API ---------------- */
async function api(method, path, body) {
  const headers = {};
  const token = localStorage.getItem('pharm_token');
  if (token) headers['Authorization'] = 'Bearer ' + token;
  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(API_BASE + path, { method, headers, body: payload });
  let data = null;
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('pharm_token');
      ME = null;
      if (parseLocation() !== '/login') navigate('/login', true);
    }
    throw new Error((data && data.error) || ('请求失败 (' + res.status + ')'));
  }
  return data;
}
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(new Error('读取文件失败'));
    r.readAsDataURL(file);
  });
}
async function uploadFile(file, extra) {
  // 本地 python 版：base64 经 /api/upload 落盘；Supabase 版：先取预签名地址，浏览器直传 Storage
  if (!SUPABASE_FN_BASE || !/supabase\.co/.test(API_BASE)) {
    const data = await fileToBase64(file);
    return api('POST', '/api/upload', Object.assign({ name: file.name, data }, extra || {}));
  }
  const sign = await api('POST', '/api/upload/sign', { name: file.name, kind: (extra || {}).kind || '' });
  const res = await fetch(sign.signed_url, {
    method: 'PUT',
    headers: { 'Content-Type': sign.content_type || file.type || 'application/octet-stream' },
    body: file
  });
  if (!res.ok) throw new Error('文件上传失败 (' + res.status + ')');
  return { path: sign.path, url: sign.public_url, size: file.size, name: file.name };
}

/* ---------------- Toast ---------------- */
function toast(msg, type) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' err' : '');
  el.innerHTML = `${icon(type === 'error' ? 'circle-x' : 'circle-check-big')}<span>${esc(msg)}</span>`;
  box.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .2s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 200); }, 2600);
}

/* ---------------- 对话框 ---------------- */
function openDialog(html, opts = {}) {
  const root = document.getElementById('dialogRoot');
  root.innerHTML = `<div class="dialog-overlay" id="dialogOverlay"><div class="dialog ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  const ov = document.getElementById('dialogOverlay');
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeDialog(); });
  return root.querySelector('.dialog');
}
function closeDialog() {
  document.getElementById('dialogRoot').innerHTML = '';
}
function confirmDialog({ title, desc, confirmText = '确认', cancelText = '取消', danger = true }) {
  return new Promise(resolve => {
    openDialog(`
      <div class="dialog-header">
        <h2 class="dialog-title">${esc(title)}</h2>
        <p class="dialog-desc">${desc}</p>
      </div>
      <div class="dialog-footer">
        <button type="button" class="btn btn-default btn-outline" id="cfCancel">${esc(cancelText)}</button>
        <button type="button" class="btn btn-default ${danger ? 'btn-destructive' : 'btn-primary'}" id="cfOk">${esc(confirmText)}</button>
      </div>`);
    const done = v => { closeDialog(); resolve(v); };
    document.getElementById('cfCancel').onclick = () => done(false);
    document.getElementById('cfOk').onclick = () => done(true);
  });
}

/* ---------------- 导航 ---------------- */
const USER_NAV = [
  { label: '学习资料', path: '/user/videos', icon: 'circle-play' },
  { label: '考试项目', path: '/user/exams', icon: 'clipboard-list' },
  { label: '我的成绩', path: '/user/records', icon: 'file-text' }
];
const ADMIN_NAV = [
  { label: '学习资料管理', path: '/admin/videos', icon: 'circle-play' },
  { label: '知识库管理', path: '/admin/knowledge', icon: 'book-open' },
  { label: '考试项目管理', path: '/admin/projects', icon: 'clipboard-list' },
  { label: '考试成绩管理', path: '/admin/scores', icon: 'chart-column' },
  { label: '用户管理', path: '/admin/users', icon: 'users' }
];

const ROUTES = [
  { re: /^\/login$/, page: 'login' },
  { re: /^\/user\/videos$/, page: 'user-videos', role: 'user' },
  { re: /^\/user\/exams$/, page: 'user-exams', role: 'user' },
  { re: /^\/user\/exam\/([\w-]+)$/, page: 'user-exam', role: 'user' },
  { re: /^\/user\/result\/([\w-]+)$/, page: 'user-result', role: 'user' },
  { re: /^\/user\/detail\/([\w-]+)$/, page: 'user-detail', role: 'user' },
  { re: /^\/user\/records$/, page: 'user-records', role: 'user' },
  { re: /^\/admin\/videos$/, page: 'admin-videos', role: 'admin' },
  { re: /^\/admin\/knowledge$/, page: 'admin-knowledge', role: 'admin' },
  { re: /^\/admin\/projects$/, page: 'admin-projects', role: 'admin' },
  { re: /^\/admin\/scores$/, page: 'admin-scores', role: 'admin' },
  { re: /^\/admin\/users$/, page: 'admin-users', role: 'admin' }
];

function navigate(path, replace) {
  const h = '#' + path;
  if (replace) { history.replaceState({}, '', h); route(); }
  else if (location.hash === h) { route(); }
  else { location.hash = h; }
}
window.addEventListener('hashchange', () => route());

function shell(activePath) {
  const nav = ME.role === 'admin' ? ADMIN_NAV : USER_NAV;
  const roleText = ME.role === 'admin' ? '管理员' : (ME.profession || '学员');
  const navHtml = nav.map(it => `<button type="button" class="nav-item ${activePath === it.path ? 'active' : ''}" data-path="${it.path}">${icon(it.icon)}${it.label}</button>`).join('');
  const brand = `
    <div class="sidebar-brand">
      <div class="brand-row">
        <div class="brand-logo">${icon('stethoscope')}</div>
        <div><p class="brand-title">药学/GCP培训考试</p><p class="brand-sub">温州市人民医院</p></div>
      </div>
    </div>`;
  const foot = `
    <div class="sidebar-foot">
      <div class="user-block"><p class="user-name">${esc(ME.name || '用户')}</p><p class="user-role">${esc(roleText)}</p></div>
      <button type="button" class="btn-logout" id="logoutBtn">${icon('log-out')}退出登录</button>
    </div>`;
  document.getElementById('app').innerHTML = `
    <div class="app">
      <aside class="sidebar" id="sidebar">
        ${brand}
        <div class="sidebar-scroll"><nav class="sidebar-nav">${navHtml}</nav></div>
        ${foot}
      </aside>
      <div class="main">
        <header class="mobile-header">
          <button type="button" class="icon-btn" id="menuBtn" aria-label="打开菜单">${icon('menu')}</button>
          <div style="min-width:0"><p class="m-title">${esc(ME.name || '用户')}</p><p class="m-sub">${esc(roleText)}</p></div>
        </header>
        <main class="content" id="page-content"><div class="loading">加载中...</div></main>
      </div>
    </div>
    <div class="overlay" id="overlay"></div>`;
  document.getElementById('menuBtn').onclick = () => {
    document.getElementById('sidebar').classList.add('drawer');
    document.getElementById('overlay').classList.add('show');
  };
  document.getElementById('overlay').onclick = closeDrawer;
  document.getElementById('logoutBtn').onclick = async () => {
    try { await api('POST', '/api/auth/logout', {}); } catch (e) {}
    localStorage.removeItem('pharm_token');
    ME = null;
    navigate('/login', true);
  };
}
function closeDrawer() {
  const s = document.getElementById('sidebar'), o = document.getElementById('overlay');
  if (s) s.classList.remove('drawer');
  if (o) o.classList.remove('show');
}
function contentEl() { return document.getElementById('page-content'); }

document.addEventListener('click', e => {
  const nav = e.target.closest('[data-path]');
  if (nav) { closeDrawer(); navigate(nav.dataset.path); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDialog(); });

/* ---------------- 路由分发 ---------------- */
const PAGE_RENDERERS = {};
function parseLocation() {
  const raw = (location.hash && location.hash.length > 1) ? location.hash.slice(1) : (location.pathname + location.search);
  const qi = raw.indexOf('?');
  CURRENT_QUERY = qi >= 0 ? raw.slice(qi + 1) : '';
  return (qi >= 0 ? raw.slice(0, qi) : raw) || '/';
}
async function route() {
  const path = parseLocation();
  if (path === '/' || path === '') {
    if (!ME) return navigate('/login', true);
    return navigate(ME.role === 'admin' ? '/admin/users' : '/user/videos', true);
  }
  const match = ROUTES.find(r => r.re.test(path));
  if (!match) return navigate(ME ? (ME.role === 'admin' ? '/admin/users' : '/user/videos') : '/login', true);
  if (match.page === 'login') {
    if (ME) return navigate(ME.role === 'admin' ? '/admin/users' : '/user/videos', true);
    return PAGE_RENDERERS.login();
  }
  if (!ME) return navigate('/login', true);
  if (match.role && ME.role !== match.role) {
    toast('无权限访问该页面', 'error');
    return navigate(ME.role === 'admin' ? '/admin/users' : '/user/videos', true);
  }
  const m = path.match(match.re);
  shell(path);
  try {
    await PAGE_RENDERERS[match.page](...m.slice(1));
  } catch (err) {
    if (err && err.message && /未登录|登录已过期/.test(err.message)) return;
    contentEl().innerHTML = `<div class="card"><div class="card-content empty">${icon('circle-alert')}<p>${esc(err.message || '加载失败')}</p></div></div>`;
  }
}

async function boot() {
  const token = localStorage.getItem('pharm_token');
  if (token) {
    try { const r = await api('GET', '/api/me'); ME = r.user; }
    catch (e) { ME = null; }
  }
  await route();
}
window.addEventListener('DOMContentLoaded', boot);
