/* Tüm genel sayfalarda ortak yardımcılar: menü, içerik bağlama, biçimlendirme */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FALLBACK = '/images/logo.jpeg';
const api = (p) => fetch('/api/' + p).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
const shortDate = (iso) => new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
// *vurgu* → <em>, satır sonu → <br>
const emText = (s = '') => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
const fmtInline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
function fmtContent(text = '') {
  let html = '', list = false;
  const close = () => { if (list) { html += '</ul>'; list = false; } };
  String(text).replace(/\r/g, '').split('\n').forEach((raw) => {
    const l = raw.trim();
    if (!l) return close();
    if (l.startsWith('## ')) { close(); html += `<h3>${fmtInline(l.slice(3))}</h3>`; }
    else if (/^[-*] /.test(l)) { if (!list) { html += '<ul>'; list = true; } html += `<li>${fmtInline(l.slice(2))}</li>`; }
    else { close(); html += `<p>${fmtInline(l)}</p>`; }
  });
  close(); return html;
}

/* Navbar */
(function initNav() {
  const nav = $('#nav'), menu = $('#menu'); if (!nav) return;
  const solid = document.body.hasAttribute('data-solid');
  const onScroll = () => nav.classList.toggle('scrolled', solid || scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').onclick = () => { menu.classList.toggle('open'); document.body.classList.toggle('menu-open'); };
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { menu.classList.remove('open'); document.body.classList.remove('menu-open'); } });
  if (location.pathname.startsWith('/blog')) { const a = $('[data-nav="blog"]'); if (a) a.classList.add('active'); }
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();

/* Scroll reveal */
// Görünür olanlar ve ekranın üstünde kalanlar (hızlı kaydırma / #bağlantı) açılır
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .05 });
const observe = () => document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el));

/* CMS içeriğini data-* niteliklerine göre DOM'a yerleştirir */
const getPath = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
function bindContent(c, root = document) {
  root.querySelectorAll('[data-t]').forEach((el) => { const v = getPath(c, el.dataset.t); if (v != null) el.textContent = v; });
  root.querySelectorAll('[data-h]').forEach((el) => { const v = getPath(c, el.dataset.h); if (v) el.innerHTML = emText(v); });
  root.querySelectorAll('[data-img]').forEach((el) => { const v = getPath(c, el.dataset.img); if (v) el.src = v; });
  root.querySelectorAll('[data-lbsrc]').forEach((el) => { const v = getPath(c, el.dataset.lbsrc); if (v) el.dataset.lb = v; });
  root.querySelectorAll('[data-href]').forEach((el) => { const v = getPath(c, el.dataset.href); if (v) el.href = v; });
  root.querySelectorAll('[data-mailto]').forEach((el) => { const v = getPath(c, el.dataset.mailto); if (v) { el.href = 'mailto:' + v; el.textContent = v; } });
  root.querySelectorAll('[data-handle]').forEach((el) => { const v = getPath(c, el.dataset.handle); if (v) el.textContent = 'Instagram: @' + String(v).replace(/\/+$/, '').split('/').pop(); });
  root.querySelectorAll('[data-bg]').forEach((el) => { const v = getPath(c, el.dataset.bg); if (v) el.style.setProperty('--hero-img', `url("${v}")`); });
  root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !getPath(c, el.dataset.show); });
}
const loadContent = () => (window.__SITE_CONTENT__ ? Promise.resolve(window.__SITE_CONTENT__) : api('content'));
const contentReady = loadContent().then((c) => { bindContent(c); return c; }).catch(() => null);

/* Blog kartı (ana sayfa + blog listesi) */
const blogCard = (b) => `
  <a class="ev blog-card rv" href="/blog/${encodeURIComponent(b.slug)}">
    <div class="ev-img"><img src="${esc(b.image || FALLBACK)}" alt="${esc(b.title)}" loading="lazy">${b.category ? `<span class="tag-over">${esc(b.category)}</span>` : ''}<span class="ev-date">${esc(shortDate(b.createdAt))}</span></div>
    <div class="ev-body"><h3>${esc(b.title)}</h3><p class="clamp">${esc(b.summary || '')}</p><span class="more">Devamını Oku →</span></div>
  </a>`;
