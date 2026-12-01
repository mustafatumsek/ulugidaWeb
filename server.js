require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('./db');

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'ulugida';
const ADMIN_PASS = process.env.ADMIN_PASS || 'ulugida2026';
const JWT_SECRET = process.env.JWT_SECRET || 'degistirin-bu-gizli-anahtari';
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.set('trust proxy', true);
// HTTP -> HTTPS yönlendirmesi (yalnızca proxy "x-forwarded-proto: http" bildirirse; yerel geliştirmede etkisizdir)
app.use((req, res, next) => {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (proto === 'http' && process.env.FORCE_HTTPS !== 'false') {
    return res.redirect(301, 'https://' + req.headers.host + req.originalUrl);
  }
  next();
});
app.use(cors());
app.use(express.json({ limit: '1mb' }));

/* ---------- Sayfa şablonları, SEO, robots.txt, sitemap.xml ---------- */
const PUBLIC = path.join(__dirname, 'public');
const siteUrl = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
const xmlEsc = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
const attr = (s) => xmlEsc(s);
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
const readPublic = (f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8');
const absUrl = (base, u) => (!u ? '' : /^https?:\/\//.test(u) ? u : base + (u.startsWith('/') ? '' : '/') + u);
const plain = (t) => String(t || '').replace(/^#+\s*/gm, '').replace(/^[-*]\s+/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const clip = (t, n) => (t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

/* <!--NAV-->, <!--FOOTER-->, <!--SITE_CONTENT-->, <!--SEO_HEAD--> ve __SITE_URL__ yer tutucularını doldurur */
function renderPage(req, res, file, opts = {}) {
  try {
    const base = siteUrl(req);
    let html = readPublic(file).replace(/<html/i, '<!-- created by @mustafatumsek -->\n<html');
    const sub = (key, val) => { html = html.split(key).join(val); };
    sub('<!--NAV-->', readPublic('partials/nav.html'));
    sub('<!--FOOTER-->', readPublic('partials/footer.html'));
    sub('<!--SITE_CONTENT-->', `<script>window.__SITE_CONTENT__=${safeJson(db.getContent())};</script>`);
    if (opts.head) sub('<!--SEO_HEAD-->', opts.head(base));
    sub('__SITE_URL__', base);
    res.status(opts.status || 200).type('html').send(html);
  } catch (e) { console.error(e); res.status(500).send('Sunucu hatası'); }
}

function metaBlock(base, { title, description, url, image, type = 'website', extra = '', imgDims = false, noindex = false }) {
  const img = absUrl(base, image || '/images/og-cover.jpg');
  return `<title>${attr(title)}</title>
  <meta name="description" content="${attr(description)}">
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
  <meta name="theme-color" content="#0a1f44">
  <link rel="canonical" href="${attr(url)}">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:site_name" content="BUÜ Ulu Gıda Topluluğu">
  <meta property="og:url" content="${attr(url)}">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(description)}">
  <meta property="og:image" content="${attr(img)}">
  ${imgDims || !image ? '<meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">\n  ' : ''}<meta property="og:image:alt" content="${attr(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(title)}">
  <meta name="twitter:description" content="${attr(description)}">
  <meta name="twitter:image" content="${attr(img)}">
  ${extra}`;
}

const sortedBlogs = () => [...db.all('blogs')].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
const findBySlug = (slug) => db.all('blogs').find((b) => b.slug === slug);

app.get(['/', '/index.html'], (req, res) => renderPage(req, res, 'index.html'));
app.get('/blog', (req, res) => renderPage(req, res, 'blog.html', {
  head: (base) => metaBlock(base, {
    title: 'Blog | Ulu Gıda Topluluğu – Gıda Mühendisliği Yazıları',
    description: 'Bursa Uludağ Üniversitesi Gıda Topluluğu blogu: gıda mühendisliği, sürdürülebilirlik, sektörel gelişmeler ve topluluğumuzdan haberler.',
    url: base + '/blog',
  }),
}));
app.get('/blog/:slug', (req, res) => {
  const post = findBySlug(req.params.slug);
  if (!post) {
    return renderPage(req, res, 'blog-detail.html', {
      status: 404,
      head: (base) => metaBlock(base, { title: 'Yazı bulunamadı | Ulu Gıda Topluluğu Blog', description: 'Aradığınız blog yazısı bulunamadı.', url: base + '/blog', noindex: true }),
    });
  }
  renderPage(req, res, 'blog-detail.html', {
    head: (base) => {
      const url = `${base}/blog/${post.slug}`;
      const description = clip(plain(post.summary) || plain(post.content), 160);
      const ld = {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description,
        image: absUrl(base, post.image || '/images/og-cover.jpg'), datePublished: post.createdAt, dateModified: post.updatedAt || post.createdAt,
        author: { '@type': 'Organization', name: post.author || 'Ulu Gıda Topluluğu' },
        publisher: { '@type': 'Organization', name: 'Bursa Uludağ Üniversitesi Gıda Topluluğu', logo: { '@type': 'ImageObject', url: base + '/images/logo.jpeg' } },
        mainEntityOfPage: url, articleSection: post.category || undefined,
      };
      const extra = `<meta property="article:published_time" content="${attr(post.createdAt)}">
  ${post.category ? `<meta property="article:section" content="${attr(post.category)}">\n  ` : ''}<script type="application/ld+json">${safeJson(ld)}</script>
  <script>window.__POST__=${safeJson(post)};</script>`;
      return metaBlock(base, { title: `${post.title} | Ulu Gıda Topluluğu`, description, url, image: post.image, type: 'article', extra });
    },
  });
});
['/blog.html', '/blog-detail.html', '/partials/nav.html', '/partials/footer.html'].forEach((p) =>
  app.get(p, (_req, res) => res.redirect(301, p.startsWith('/blog') ? '/blog' : '/')));

app.get('/robots.txt', (req, res) => {
  res.type('text').send(readPublic('robots.txt').split('__SITE_URL__').join(siteUrl(req)));
});
app.get('/sitemap.xml', (req, res) => {
  const base = siteUrl(req);
  const day = (v) => (v ? String(v).slice(0, 10) : new Date().toISOString().slice(0, 10));
  const blogs = sortedBlogs();
  const latest = blogs.length ? day(blogs[0].updatedAt || blogs[0].createdAt) : day();
  const urls = [
    { loc: base + '/', pr: '1.0', freq: 'weekly', mod: day() },
    { loc: base + '/blog', pr: '0.8', freq: 'weekly', mod: latest },
    ...blogs.map((b) => ({ loc: `${base}/blog/${b.slug}`, pr: '0.7', freq: 'monthly', mod: day(b.updatedAt || b.createdAt) })),
  ];
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${xmlEsc(u.loc)}</loc><lastmod>${u.mod}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pr}</priority></url>`).join('\n') + '\n</urlset>';
  res.type('application/xml').send(xml);
});
app.use(express.static(path.join(__dirname, 'public')));

/* ---------- Dosya yükleme ---------- */
const storage = multer.diskStorage({
  destination: (_r, _f, cb) => cb(null, UPLOAD_DIR),
  filename: (_r, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
    cb(null, Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ext);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_r, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

function removeUpload(url) {
  if (url && url.startsWith('/uploads/')) {
    fs.unlink(path.join(UPLOAD_DIR, path.basename(url)), () => {});
  }
}

/* ---------- Kimlik doğrulama ---------- */
function safeEq(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}
function getToken(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return null;
}
function auth(req, res, next) {
  try {
    jwt.verify(getToken(req), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Yetkisiz erişim. Lütfen giriş yapın.' });
  }
}

const attempts = new Map();
app.post('/api/login', (req, res) => {
  const ip = req.ip;
  const rec = attempts.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > 15 * 60 * 1000) { rec.n = 0; rec.t = Date.now(); }
  if (rec.n >= 10) return res.status(429).json({ error: 'Çok fazla deneme. Daha sonra tekrar deneyin.' });
  const { username, password } = req.body || {};
  if (safeEq(username || '', ADMIN_USER) && safeEq(password || '', ADMIN_PASS)) {
    attempts.delete(ip);
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token });
  }
  rec.n++; attempts.set(ip, rec);
  res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
});
app.get('/api/me', auth, (_req, res) => res.json({ ok: true }));

/* ---------- Genel CRUD üreticisi ---------- */
function crud(name, { fields, imageField = 'image', requireImage = false, sort, required = [], beforeSave }) {
  const base = '/api/' + name;
  const pick = (body) => {
    const o = {};
    fields.forEach((f) => { if (body[f] !== undefined) o[f] = String(body[f]).trim(); });
    return o;
  };

  app.get(base, (_req, res) => {
    const list = [...db.all(name)].sort(sort);
    res.json(list);
  });

  app.post(base, auth, upload.single('image'), (req, res) => {
    const data = pick(req.body);
    for (const r of required) {
      if (!data[r]) { if (req.file) removeUpload('/uploads/' + req.file.filename); return res.status(400).json({ error: `"${r}" alanı zorunludur.` }); }
    }
    if (requireImage && !req.file) return res.status(400).json({ error: 'Fotoğraf yüklemek zorunludur.' });
    if (req.file) data[imageField] = '/uploads/' + req.file.filename;
    if (beforeSave) beforeSave(data, null);
    res.status(201).json(db.insert(name, data));
  });

  app.put(base + '/:id', auth, upload.single('image'), (req, res) => {
    const id = Number(req.params.id);
    const cur = db.find(name, id);
    if (!cur) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    const data = pick(req.body);
    for (const r of required) if (r in data && !data[r]) return res.status(400).json({ error: `"${r}" alanı boş olamaz.` });
    if (req.file) { data[imageField] = '/uploads/' + req.file.filename; removeUpload(cur[imageField]); }
    if (beforeSave) beforeSave(data, cur);
    res.json(db.update(name, id, data));
  });

  app.delete(base + '/:id', auth, (req, res) => {
    const removed = db.remove(name, Number(req.params.id));
    if (!removed) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    removeUpload(removed[imageField]);
    res.json({ ok: true });
  });
}

const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date));
crud('events', { fields: ['title', 'date', 'location', 'description'], required: ['title', 'date'], sort: byDateDesc });
crud('announcements', { fields: ['title', 'date', 'description', 'badge'], required: ['title', 'date'], sort: byDateDesc });
crud('gallery', { fields: ['caption'], requireImage: true, sort: (a, b) => b.id - a.id });
crud('board', { fields: ['name', 'role', 'order'], required: ['name', 'role'], sort: (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || a.id - b.id });

/* Blog: slug başlıktan otomatik üretilir (yeni yazı veya başlık değişince) */
app.get('/api/blogs/slug/:slug', (req, res) => {
  const post = findBySlug(req.params.slug);
  if (!post) return res.status(404).json({ error: 'Yazı bulunamadı.' });
  res.json(post);
});
crud('blogs', {
  fields: ['title', 'summary', 'content', 'author', 'category'], required: ['title', 'content'],
  sort: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
  beforeSave: (data, cur) => {
    if (!cur) data.slug = db.uniqueSlug(data.title);
    else {
      data.updatedAt = new Date().toISOString();
      if (data.title && data.title !== cur.title) data.slug = db.uniqueSlug(data.title, cur.id);
      else if (!cur.slug) data.slug = db.uniqueSlug(cur.title, cur.id);
    }
  },
});

/* ---------- Ana sayfa içeriği (CMS) ---------- */
const IMAGE_KEYS = { hero: ['image'], about: ['image'], summit: ['image', 'image2', 'image3', 'programImage'] };
const LINK_KEYS = ['hero.btn1Link', 'hero.btn2Link', 'contact.linkedin', 'contact.instagram'];
const str = (v, max = 4000) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);

app.get('/api/content', (_req, res) => res.json(db.getContent()));
app.put('/api/content', auth, upload.any(), (req, res) => {
  const files = req.files || [];
  const dropNew = () => files.forEach((f) => removeUpload('/uploads/' + f.filename));
  const fail = (msg) => { dropNew(); return res.status(400).json({ error: msg }); };
  let incoming;
  try { incoming = JSON.parse(req.body.data || '{}'); } catch { return fail('Geçersiz veri.'); }
  if (!incoming || typeof incoming !== 'object') return fail('Geçersiz veri.');

  const def = db.defaultContent();
  const next = JSON.parse(JSON.stringify(db.getContent()));
  for (const sec of Object.keys(def)) {
    if (sec === 'focus' || !incoming[sec] || typeof incoming[sec] !== 'object') continue;
    for (const key of Object.keys(def[sec])) {
      if ((IMAGE_KEYS[sec] || []).includes(key) || incoming[sec][key] === undefined) continue;
      const v = str(incoming[sec][key]);
      if (LINK_KEYS.includes(`${sec}.${key}`) && v && !/^(https?:\/\/|\/|#)/i.test(v)) return fail('Bağlantılar http(s)://, / veya # ile başlamalıdır.');
      if (sec === 'contact' && key === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return fail('Geçerli bir e-posta adresi girin.');
      next[sec][key] = v;
    }
  }
  if (Array.isArray(incoming.focus)) {
    const list = incoming.focus.slice(0, 8).map((x) => ({ icon: str(x && x.icon, 8), title: str(x && x.title, 80), text: str(x && x.text, 160) })).filter((x) => x.title);
    if (!list.length) return fail('En az bir odak başlığı olmalıdır.');
    next.focus = list;
  }
  const old = [];
  const used = new Set();
  for (const f of files) {
    const [sec, key] = f.fieldname.split('.');
    if ((IMAGE_KEYS[sec] || []).includes(key) && !used.has(f.fieldname)) {
      used.add(f.fieldname); old.push(next[sec][key]); next[sec][key] = '/uploads/' + f.filename;
    } else removeUpload('/uploads/' + f.filename);
  }
  db.setContent(next);
  old.forEach(removeUpload);
  res.json(next);
});

/* ---------- Hata yönetimi ---------- */
app.use('/api', (_req, res) => res.status(404).json({ error: 'Bulunamadı.' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Dosya 8 MB sınırını aşıyor.' : 'Sunucu hatası.';
  res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 500).json({ error: msg });
});

db.seedIfEmpty();
app.listen(PORT, () => {
  console.log(`\n  Ulu Gıda web sitesi:  http://localhost:${PORT}`);
  console.log(`  Admin paneli:         http://localhost:${PORT}/admin.html\n`);
});
