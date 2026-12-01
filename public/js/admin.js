const $ = (s) => document.querySelector(s);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);

const TABS = {
  content: { label: '🏠 Ana Sayfa / Site İçeriği', special: true },
  events: {
    label: 'Etkinlikler', formNew: 'Yeni Etkinlik Ekle', list: 'Mevcut Etkinlikler', image: 'Etkinlik Fotoğrafı',
    fields: [
      { n: 'title', l: 'Başlık', req: 1 },
      { n: 'date', l: 'Etkinlik Tarihi', t: 'date', req: 1 },
      { n: 'location', l: 'Etkinlik Konumu' },
      { n: 'description', l: 'Etkinlik Açıklaması', t: 'textarea' },
    ],
    row: (x) => ({ title: x.title, sub: `${x.date} · ${x.location || '-'}` }),
  },
  announcements: {
    label: 'Duyurular', formNew: 'Yeni Duyuru Paylaş', list: 'Yayındaki Duyurular', noImage: true, noEdit: false,
    fields: [
      { n: 'title', l: 'Duyuru Başlığı', req: 1 },
      { n: 'date', l: 'Tarih', t: 'date', req: 1 },
      { n: 'badge', l: 'Rozet (isteğe bağlı, örn. Önemli)' },
      { n: 'description', l: 'Açıklama', t: 'textarea' },
    ],
    row: (x) => ({ title: x.title, sub: `${x.date}${x.badge ? ' · ' + x.badge : ''}` }),
  },
  gallery: {
    label: 'Galeri', formNew: 'Galeriye Fotoğraf Ekle', list: 'Galerideki Fotoğraflar', image: 'Fotoğraf', imgReq: true, noEdit: true,
    fields: [{ n: 'caption', l: 'Kısa açıklama / başlık (isteğe bağlı)' }],
    row: (x) => ({ title: x.caption || 'Başlıksız', sub: '' }),
  },
  blogs: {
    label: 'Blog Yönetimi', formNew: 'Yeni Blog Yazısı', list: 'Blog Yazıları', image: 'Kapak Fotoğrafı',
    fields: [
      { n: 'title', l: 'Başlık', req: 1 },
      { n: 'category', l: 'Kategori' },
      { n: 'author', l: 'Yazar', def: 'Ulu Gıda Topluluğu' },
      { n: 'summary', l: 'Kısa Özet', t: 'textarea', rows: 3 },
      { n: 'content', l: 'Detaylı Metin', t: 'textarea', req: 1, rows: 14, hint: 'Paragrafları boş satırla ayırın. Alt başlık için satırı "## " ile başlatın, liste için "- " kullanın, **kalın** yazabilirsiniz.' },
    ],
    row: (x) => ({ title: x.title, sub: `${(x.createdAt || '').slice(0, 10)}${x.category ? ' · ' + x.category : ''} · /blog/${x.slug || ''}`, href: x.slug ? '/blog/' + x.slug : '' }),
    info: (cur) => (cur.slug ? `<p class="hint" style="margin:0 0 14px">🔗 Yazı adresi: <b>/blog/${esc(cur.slug)}</b> — başlığı değiştirirseniz adres otomatik güncellenir.</p>` : '<p class="hint" style="margin:0 0 14px">🔗 Yazı adresi (URL), başlıktan otomatik oluşturulur.</p>'),
  },
  board: {
    label: 'Yönetim Kurulu', formNew: 'Yeni Üye Ekle', list: 'Yönetim Kurulu Üyeleri', image: 'Üye Fotoğrafı',
    fields: [
      { n: 'name', l: 'Ad Soyad', req: 1 },
      { n: 'role', l: 'Görev / Ünvan', req: 1, list: 'roles', hint: 'Sitede hiyerarşik gösterilir: "Başkan" en üstte, "Başkan Yardımcısı" ikinci sırada; diğer üyeler yazdığınız departman adı altında gruplanır (aynı adı yazın).' },
      { n: 'order', l: 'Sıralama (küçük sayı önce)', t: 'number' },
    ],
    row: (x) => ({ title: x.name, sub: `${x.order || '-'}. · ${x.role}` }),
  },
};

let token = sessionStorage.getItem('ug_token');
let tab = 'content', items = [], editing = null;

function toast(msg, bad) {
  const t = $('#toast'); t.textContent = msg; t.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => (t.className = ''), 3000);
}
async function req(path, opts = {}) {
  opts.headers = { ...(opts.headers || {}) };
  if (token) opts.headers.Authorization = 'Bearer ' + token;
  const r = await fetch('/api/' + path, opts);
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== 'login') { logout(); throw new Error('Oturum süresi doldu.'); }
  if (!r.ok) throw new Error(data.error || 'İşlem başarısız.');
  return data;
}

function showApp(on) {
  $('#login').classList.toggle('hidden', on);
  $('#app').classList.toggle('hidden', !on);
}
function logout() {
  token = null; sessionStorage.removeItem('ug_token'); showApp(false);
}
$('#logout').onclick = logout;

$('#login-form').onsubmit = async (e) => {
  e.preventDefault(); $('#login-err').textContent = '';
  try {
    const { token: t } = await req('login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: $('#u').value, password: $('#p').value }) });
    token = t; sessionStorage.setItem('ug_token', t); $('#p').value = ''; init();
  } catch (err) { $('#login-err').textContent = err.message; }
};

function renderTabs() {
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button class="tab ${k === tab ? 'on' : ''}" data-k="${k}">${v.label}</button>`).join('');
}
$('#tabs').onclick = (e) => { const k = e.target.dataset.k; if (k) { tab = k; editing = null; load(); } };

function renderForm() {
  const c = TABS[tab];
  const cur = editing || {};
  $('#form-title').textContent = editing ? 'Kaydı Düzenle' : c.formNew;
  $('#form').innerHTML = (c.info ? c.info(cur) : '') + (tab === 'board' ? `<datalist id="roles">${[...new Set(items.map((x) => x.role))].map((r) => `<option value="${esc(r)}">`).join('')}</datalist>` : '') + c.fields.map((f) => {
    const v = cur[f.n] ?? (f.t === 'date' && !editing ? today() : (f.def && !editing ? f.def : ''));
    const input = f.t === 'textarea' ? `<textarea name="${f.n}" ${f.req ? 'required' : ''} ${f.rows ? `rows="${f.rows}"` : ''}>${esc(v)}</textarea>` : `<input name="${f.n}" type="${f.t || 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''} ${f.list ? `list="${f.list}"` : ''}>`;
    return `<div class="f"><label>${f.l}${f.req ? ' *' : ''}</label>${input}${f.hint ? `<p class="hint">${f.hint}</p>` : ''}</div>`;
  }).join('') + (c.noImage ? '' : `<div class="f"><label>${c.image}${c.imgReq && !editing ? ' *' : ''}</label><input type="file" name="image" accept="image/*" ${c.imgReq && !editing ? 'required' : ''}>${editing && cur.image ? '<p class="hint">Boş bırakırsanız mevcut fotoğraf korunur.</p>' : (tab === 'board' ? '<p class="hint">Fotoğraf yüklenmezse baş harflerden oluşan bir avatar gösterilir.</p>' : '')}</div>`)
    + `<p class="err" id="form-err"></p><div class="acts"><button class="btn btn-primary" id="save">${editing ? 'Güncelle' : 'Kaydet'}</button>${editing ? '<button type="button" class="btn btn-soft" id="cancel">Vazgeç</button>' : ''}</div>`;
  const cancel = $('#cancel'); if (cancel) cancel.onclick = () => { editing = null; renderForm(); };
}

$('#form').onsubmit = async (e) => {
  e.preventDefault();
  const btn = $('#save'); btn.disabled = true; $('#form-err').textContent = '';
  try {
    const fd = new FormData(e.target);
    if (!fd.get('image') || !fd.get('image').size) fd.delete('image');
    await req(tab + (editing ? '/' + editing.id : ''), { method: editing ? 'PUT' : 'POST', body: fd });
    toast(editing ? 'Güncellendi ✓' : 'Kaydedildi ✓'); editing = null; await load();
  } catch (err) { $('#form-err').textContent = err.message; btn.disabled = false; }
};

const ph = (x) => `<div class="avatar sm">${esc((x.name || '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toLocaleUpperCase('tr-TR'))}</div>`;
function renderList() {
  const c = TABS[tab];
  $('#list-title').textContent = `${c.list} (${items.length})`;
  $('#list').innerHTML = items.length ? items.map((x) => {
    const r = c.row(x);
    return `<div class="row">${x.image ? `<img src="${esc(x.image)}" alt="" onerror="this.outerHTML=this.dataset.ph" data-ph="${esc(ph(x))}">` : (tab === 'board' ? ph(x) : '')}<div class="t"><b>${esc(r.title)}</b><span>${esc(r.sub)}</span></div>
      <div class="acts">${r.href ? `<a class="btn btn-sm btn-soft" href="${esc(r.href)}" target="_blank">Görüntüle</a>` : ''}${c.noEdit ? '' : `<button class="btn btn-sm btn-soft" data-a="edit" data-id="${x.id}">Düzenle</button>`}<button class="btn btn-sm btn-danger" data-a="del" data-id="${x.id}">Sil</button></div></div>`;
  }).join('') : '<p class="hint">Henüz kayıt yok.</p>';
}
$('#list').onclick = async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.a === 'edit') { editing = items.find((x) => x.id === id); renderForm(); scrollTo({ top: 0, behavior: 'smooth' }); }
  if (b.dataset.a === 'del' && confirm('Bu kayıt kalıcı olarak silinecek. Emin misiniz?')) {
    try { await req(`${tab}/${id}`, { method: 'DELETE' }); toast('Silindi'); if (editing && editing.id === id) editing = null; await load(); }
    catch (err) { toast(err.message, true); }
  }
};

const panel = () => document.querySelector('.panel');
async function load() {
  renderTabs();
  if (TABS[tab].special) { panel().classList.add('hidden'); $('#content-view').classList.remove('hidden'); return loadContent(); }
  panel().classList.remove('hidden'); $('#content-view').classList.add('hidden');
  try { items = await req(tab); } catch (err) { toast(err.message, true); items = []; }
  renderForm(); renderList();
}

/* ---------- Ana sayfa / site içeriği (CMS) ---------- */
const CONTENT = [
  { k: 'hero', label: '🏠 Hero (Açılış Bölümü)', fields: [
    { n: 'eyebrow', l: 'Üst etiket' },
    { n: 'title', l: 'Ana başlık', t: 'textarea', rows: 2, hint: 'Vurgulamak (renkli göstermek) istediğiniz kelimeyi *yıldız* içine alın. Örn: Gıdanın geleceğini *birlikte* şekillendiriyoruz.' },
    { n: 'text', l: 'Alt açıklama', t: 'textarea', rows: 3 },
    { n: 'btn1Text', l: '1. buton metni' }, { n: 'btn1Link', l: '1. buton bağlantısı', hint: 'Örn: #etkinlikler veya https://…' },
    { n: 'btn2Text', l: '2. buton metni' }, { n: 'btn2Link', l: '2. buton bağlantısı' },
    { n: 'image', l: 'Arka plan (hero) görseli', t: 'image' },
  ] },
  { k: 'focus', label: '🧭 Odak Başlıkları (hero altındaki kartlar)', list: true },
  { k: 'about', label: '👥 Hakkımızda', fields: [
    { n: 'eyebrow', l: 'Üst etiket' }, { n: 'title', l: 'Başlık', t: 'textarea', rows: 2 },
    { n: 'p1', l: '1. paragraf', t: 'textarea', rows: 4 }, { n: 'p2', l: '2. paragraf', t: 'textarea', rows: 5 },
    { n: 'image', l: 'Hakkımızda görseli', t: 'image' },
    { n: 'badgeTitle', l: 'Görsel üzerindeki rozet – başlık' }, { n: 'badgeText', l: 'Görsel üzerindeki rozet – alt metin' },
    { n: 'missionTitle', l: 'Misyon başlığı' }, { n: 'missionText', l: 'Misyon metni', t: 'textarea', rows: 3 },
    { n: 'visionTitle', l: 'Vizyon başlığı' }, { n: 'visionText', l: 'Vizyon metni', t: 'textarea', rows: 3 },
  ] },
  { k: 'summit', label: '🏆 Prof. Dr. Canan Ece Tamer Gıda Zirvesi', fields: [
    { n: 'eyebrow', l: 'Üst etiket' }, { n: 'title', l: 'Başlık', t: 'textarea', rows: 2, hint: 'Satır sonu için Enter kullanabilirsiniz.' },
    { n: 'text', l: 'Açıklama', t: 'textarea', rows: 4 },
    { n: 'date', l: 'Tarih' }, { n: 'location', l: 'Konum' },
    { n: 'program', l: 'Program özeti' }, { n: 'speakers', l: 'Konuşmacı kurumlar' },
    { n: 'btnText', l: 'Program butonu metni' },
    { n: 'dateBadge', l: 'Görsel üzerindeki tarih rozeti' }, { n: 'dateBadgeSub', l: 'Rozet alt metni' },
    { n: 'image', l: 'Zirve görseli (büyük)', t: 'image' },
    { n: 'image2', l: 'Zirve görseli 2', t: 'image' }, { n: 'image3', l: 'Zirve görseli 3', t: 'image' },
    { n: 'programImage', l: 'Etkinlik programı görseli', t: 'image' },
  ] },
  { k: 'contact', label: '📞 İletişim & Footer', fields: [
    { n: 'address', l: 'Adres', t: 'textarea', rows: 2 },
    { n: 'email', l: 'E-posta', hint: 'Boş bırakırsanız sitede gösterilmez.' },
    { n: 'linkedin', l: 'LinkedIn bağlantısı' }, { n: 'instagram', l: 'Instagram bağlantısı' },
    { n: 'footerText', l: 'Footer kısa tanıtım metni', t: 'textarea', rows: 3 },
  ] },
];
let cdata = null;
const fld = (sec, f, v) => {
  const name = `${sec}.${f.n}`;
  if (f.t === 'image') return `<div class="f"><label>${f.l}</label><div class="imgf"><img src="${esc(v || '')}" alt="" data-prev="${name}"><div><input type="file" name="${name}" accept="image/*"><p class="hint">Yeni görsel seçmezseniz mevcut görsel korunur.</p></div></div></div>`;
  const input = f.t === 'textarea' ? `<textarea name="${name}" rows="${f.rows || 3}">${esc(v)}</textarea>` : `<input name="${name}" value="${esc(v)}">`;
  return `<div class="f"><label>${f.l}</label>${input}${f.hint ? `<p class="hint">${f.hint}</p>` : ''}</div>`;
};
const focusRow = (x = {}) => `<div class="focus-row"><input data-f="icon" value="${esc(x.icon || '')}" placeholder="🙂" maxlength="8" aria-label="İkon"><input data-f="title" value="${esc(x.title || '')}" placeholder="Başlık" aria-label="Başlık"><input data-f="text" value="${esc(x.text || '')}" placeholder="Kısa açıklama" aria-label="Kısa açıklama"><button type="button" class="btn btn-sm btn-danger" data-rm title="Sil">✕</button></div>`;

async function loadContent() {
  try { cdata = await req('content'); } catch (err) { return toast(err.message, true); }
  $('#content-view').innerHTML = `<form id="cform">${CONTENT.map((sec, i) => `
    <details class="acc" ${i === 0 ? 'open' : ''}><summary>${sec.label}</summary><div class="acc-body">
      ${sec.list ? `<p class="hint" style="margin-top:0">Her satır bir kart: ikon (emoji), başlık ve kısa açıklama. En fazla 8 kart; başlığı boş olan satırlar kaydedilmez.</p><div id="focus-list">${(cdata.focus || []).map(focusRow).join('')}</div><button type="button" class="btn btn-sm btn-soft" id="focus-add">＋ Kart ekle</button>`
        : `<div class="cgrid">${sec.fields.map((f) => fld(sec.k, f, (cdata[sec.k] || {})[f.n] ?? '')).join('')}</div>`}
    </div></details>`).join('')}
    <p class="err" id="cerr"></p>
    <div class="savebar"><button class="btn btn-primary" id="csave">Değişiklikleri Kaydet</button><a class="btn btn-soft" href="/" target="_blank">Siteyi Gör ↗</a></div></form>`;
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'focus-add') { const l = $('#focus-list'); if (l.children.length >= 8) return toast('En fazla 8 kart eklenebilir.', true); l.insertAdjacentHTML('beforeend', focusRow()); }
  if (e.target.matches('[data-rm]')) e.target.closest('.focus-row').remove();
});
document.addEventListener('change', (e) => {
  const inp = e.target; if (inp.type !== 'file' || !inp.files[0]) return;
  const img = document.querySelector(`[data-prev="${inp.name}"]`); if (img) img.src = URL.createObjectURL(inp.files[0]);
});
$('#content-view').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target, btn = $('#csave'); btn.disabled = true; $('#cerr').textContent = '';
  try {
    const data = {}, fd = new FormData();
    CONTENT.forEach((sec) => {
      if (sec.list) {
        data.focus = [...form.querySelectorAll('.focus-row')].map((r) => ({ icon: r.querySelector('[data-f=icon]').value, title: r.querySelector('[data-f=title]').value, text: r.querySelector('[data-f=text]').value })).filter((x) => x.title.trim());
        return;
      }
      data[sec.k] = {};
      sec.fields.forEach((f) => {
        const el = form.elements[`${sec.k}.${f.n}`];
        if (f.t === 'image') { if (el.files[0]) fd.append(`${sec.k}.${f.n}`, el.files[0]); }
        else data[sec.k][f.n] = el.value;
      });
    });
    fd.append('data', JSON.stringify(data));
    await req('content', { method: 'PUT', body: fd });
    toast('Ana sayfa güncellendi ✓');
    await loadContent();
  } catch (err) { $('#cerr').textContent = err.message; btn.disabled = false; }
});

async function init() {
  if (!token) return showApp(false);
  try { await req('me'); showApp(true); load(); } catch { showApp(false); }
}
init();
