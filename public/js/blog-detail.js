/* /blog/:slug – tam sayfa yazı (sunucu yazıyı __POST__ olarak gömer; yoksa API'den çekilir) */
const slug = decodeURIComponent(location.pathname.replace(/^\/blog\//, '').replace(/\/$/, ''));
const readMin = (t = '') => Math.max(1, Math.round(t.split(/\s+/).length / 200));

function renderPost(b) {
  const url = location.origin + '/blog/' + b.slug;
  const enc = encodeURIComponent;
  $('#post').innerHTML = `
    <div class="container post-wrap">
      <a class="back" href="/blog">← Tüm yazılar</a>
      ${b.category ? `<a class="tag" href="/blog?kategori=${enc(b.category)}">${esc(b.category)}</a>` : ''}
      <h1>${esc(b.title)}</h1>
      <div class="byline">✍️ ${esc(b.author || 'Ulu Gıda Topluluğu')} · ${esc(shortDate(b.createdAt))} · ${readMin(b.content)} dk okuma</div>
      ${b.image ? `<figure class="cover"><img src="${esc(b.image)}" alt="${esc(b.title)}"></figure>` : ''}
      ${b.summary ? `<p class="lead-sum">${esc(b.summary)}</p>` : ''}
      <div class="body">${fmtContent(b.content)}</div>
      <div class="share"><b>Paylaş:</b>
        <a target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}">LinkedIn</a>
        <a target="_blank" rel="noopener" href="https://wa.me/?text=${enc(b.title + ' ' + url)}">WhatsApp</a>
        <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(b.title)}">X</a>
        <button type="button" id="copy">Bağlantıyı kopyala</button>
      </div>
    </div>`;
  $('#copy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(url).then(() => { $('#copy').textContent = 'Kopyalandı ✓'; }); };
}
function notFound() {
  $('#post').innerHTML = '<div class="container post-wrap"><a class="back" href="/blog">← Tüm yazılar</a><h1>Yazı bulunamadı</h1><p class="lead">Aradığınız yazı kaldırılmış veya adresi değişmiş olabilir.</p><a class="btn btn-primary" href="/blog">Blog sayfasına dön</a></div>';
}

const first = window.__POST__ ? Promise.resolve(window.__POST__) : api('blogs/slug/' + encodeURIComponent(slug)).catch(() => null);
first.then((b) => { b ? renderPost(b) : notFound(); });
api('blogs').then((l) => {
  const others = l.filter((x) => x.slug !== slug).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 3);
  if (!others.length) return;
  $('#others').innerHTML = others.map(blogCard).join(''); $('#more').hidden = false; observe();
}).catch(() => {});
