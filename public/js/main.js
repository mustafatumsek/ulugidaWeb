/* Ana sayfa (common.js sonrasında yüklenir) */
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const parse = (d) => { const [y, m, day] = String(d).split('-').map(Number); return new Date(y, (m || 1) - 1, day || 1); };
const longDate = (d) => parse(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
observe();

/* Odak başlıkları (hero altındaki kartlar) */
function renderFocus(list) {
  if (!Array.isArray(list) || !list.length) return;
  const n = list.length;
  const grid = $('#focus');
  grid.style.setProperty('--cols-d', n <= 5 ? n : n === 6 ? 3 : 4);
  grid.innerHTML = list.map((f) => `<div class="focus-item"><div class="fi">${esc(f.icon || '•')}</div><b>${esc(f.title)}</b>${f.text ? `<span>${esc(f.text)}</span>` : ''}</div>`).join('');
}
contentReady.then((c) => { if (c) renderFocus(c.focus); });

/* Etkinlikler */
let events = [];
function renderEvents() {
  $('#events').innerHTML = events.length ? events.map((e, i) => `
    <article class="ev rv" data-i="${i}">
      <div class="ev-img"><img src="${esc(e.image || FALLBACK)}" alt="${esc(e.title)}" loading="lazy"><span class="ev-date">${esc(longDate(e.date))}</span></div>
      <div class="ev-body"><h3>${esc(e.title)}</h3>
        ${e.location ? `<div class="meta">📍 ${esc(e.location)}</div>` : ''}
        <p class="clamp">${esc(e.description)}</p><span class="more">Detaylar →</span></div>
    </article>`).join('') : '<p class="empty">Henüz etkinlik eklenmedi.</p>';
  observe();
}
function openEvent(e) {
  $('#modal-box').className = 'modal-box';
  $('#modal-box').innerHTML = `<button class="x" aria-label="Kapat">✕</button>${e.image ? `<img src="${esc(e.image)}" alt="${esc(e.title)}">` : ''}
    <div class="in"><div class="meta">📅 ${esc(longDate(e.date))}${e.location ? ' · 📍 ' + esc(e.location) : ''}</div><h2 style="margin-top:8px">${esc(e.title)}</h2><p>${esc(e.description)}</p></div>`;
  $('#modal').classList.add('open'); document.body.style.overflow = 'hidden';
}
$('#events').addEventListener('click', (ev) => { const c = ev.target.closest('.ev'); if (c) openEvent(events[c.dataset.i]); });
const closeModal = () => { $('#modal').classList.remove('open'); document.body.style.overflow = ''; };
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.classList.contains('x')) closeModal(); });

/* Duyurular */
function renderAnn(list) {
  $('#announcements').innerHTML = list.length ? list.map((a) => {
    const d = parse(a.date);
    return `<article class="ann rv"><div class="ann-d"><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]} ${d.getFullYear()}</span></div>
      <div>${a.badge ? `<span class="tag">${esc(a.badge)}</span>` : ''}<h3>${esc(a.title)}</h3><p>${esc(a.description)}</p></div></article>`;
  }).join('') : '<p class="empty">Şu an duyuru bulunmuyor.</p>';
  observe();
}

/* Galeri + lightbox */
let photos = [], gPhotos = [], cur = 0;
function renderGallery(list) {
  photos = gPhotos = list;
  $('#gallery').innerHTML = list.length ? list.map((g, i) => `<figure data-i="${i}" class="rv"><img src="${esc(g.image)}" alt="${esc(g.caption || 'Galeri fotoğrafı')}" loading="lazy">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('') : '<p class="empty">Galeri henüz boş.</p>';
  observe();
}
const lb = $('#lightbox');
function showPhoto(i) {
  cur = (i + photos.length) % photos.length;
  $('#lb-img').src = photos[cur].image; $('#lb-img').alt = photos[cur].caption || 'Büyütülmüş fotoğraf'; $('#lb-cap').textContent = photos[cur].caption || '';
  lb.classList.toggle('single', photos.length < 2);
  lb.classList.add('open'); document.body.style.overflow = 'hidden';
}
const closeLb = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
$('#gallery').addEventListener('click', (e) => { const f = e.target.closest('figure'); if (f) { photos = gPhotos; showPhoto(+f.dataset.i); } });
lb.addEventListener('click', (e) => {
  if (e.target.classList.contains('x') || e.target === lb) closeLb();
  else if (e.target.classList.contains('prev')) showPhoto(cur - 1);
  else if (e.target.classList.contains('next')) showPhoto(cur + 1);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeLb(); closeModal(); }
  if (lb.classList.contains('open')) { if (e.key === 'ArrowLeft') showPhoto(cur - 1); if (e.key === 'ArrowRight') showPhoto(cur + 1); }
});
// Tek görsel lightbox (zirve vb.)
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-lb]'); if (!t) return;
  photos = [{ image: t.dataset.lb, caption: t.dataset.cap }]; showPhoto(0);
});

/* Yönetim kurulu: hiyerarşik yapı (Başkan → Başkan Yardımcısı → Departmanlar) */
const initials = (n = '') => n.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toLocaleUpperCase('tr-TR')).join('');
function avatar(m, cls = '') {
  const ph = `<div class="avatar ${cls}">${esc(initials(m.name))}</div>`;
  return m.image ? `<img class="${cls}" src="${esc(m.image)}" alt="${esc(m.name)}" loading="lazy" onerror="this.outerHTML=this.dataset.ph" data-ph="${esc(ph)}">` : ph;
}
const norm = (s = '') => s.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
const num = (m) => (Number(m.order) || 9999);
function renderBoard(list) {
  const box = $('#board');
  if (!list.length) { box.innerHTML = '<p class="empty">Yönetim kurulu bilgisi yakında.</p>'; return; }
  const sorted = [...list].sort((a, b) => num(a) - num(b) || a.id - b.id);
  const presidents = sorted.filter((m) => norm(m.role) === 'başkan');
  const vps = sorted.filter((m) => /^başkan yard/.test(norm(m.role)));
  const rest = sorted.filter((m) => !presidents.includes(m) && !vps.includes(m));
  const depts = [];
  rest.forEach((m) => {
    const key = norm(m.role);
    let d = depts.find((x) => x.key === key);
    if (!d) depts.push((d = { key, name: m.role, members: [] }));
    d.members.push(m);
  });
  const lead = (m, cls) => `<div class="member lead ${cls} rv">${avatar(m)}<h3>${esc(m.name)}</h3><p>${esc(m.role)}</p></div>`;
  let html = '';
  if (presidents.length) html += `<div class="org-tier">${presidents.map((m) => lead(m, 'pres')).join('')}</div>`;
  if (vps.length) html += `<div class="org-tier">${vps.map((m) => lead(m, 'vp')).join('')}</div>`;
  if (depts.length) html += `<div class="org-tier org-depts">${depts.map((d) => `
    <div class="dept rv"><h3>${esc(d.name)}</h3><div class="dept-members">${d.members.map((m) => `<div class="dm">${avatar(m, 'dsm')}<span>${esc(m.name)}</span></div>`).join('')}</div></div>`).join('')}</div>`;
  box.innerHTML = html;
  observe();
}

/* Blog: en güncel 3 yazı → /blog/:slug */
function renderBlogs(list) {
  const top = [...list].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 3);
  $('#blogs').innerHTML = top.length ? top.map(blogCard).join('') : '<p class="empty">Henüz blog yazısı yok.</p>';
  observe();
}

/* Eski #blog-ID bağlantılarını yeni adrese yönlendir, #etkinlik-ID modalını aç */
function openFromHash() {
  const m = location.hash.match(/^#(blog|etkinlik)-(\d+)$/); if (!m) return;
  if (m[1] === 'blog') return; // yönlendirme aşağıda
  const item = events.find((x) => x.id === +m[2]); if (item) openEvent(item);
}
addEventListener('hashchange', openFromHash);

Promise.all([api('events'), api('announcements'), api('gallery'), api('board'), api('blogs')])
  .then(([e, a, g, b, bl]) => {
    events = e; renderEvents(); renderAnn(a); renderGallery(g); renderBoard(b); renderBlogs(bl);
    const m = location.hash.match(/^#blog-(\d+)$/);
    const old = m && bl.find((x) => x.id === +m[1]);
    if (old && old.slug) location.replace('/blog/' + old.slug); else openFromHash();
  })
  .catch(() => { $('#events').innerHTML = '<p class="empty">İçerik yüklenemedi. Sunucunun çalıştığından emin olun.</p>'; });
