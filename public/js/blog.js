/* /blog – arama ve kategori filtreli yazı listesi */
let all = [], cat = '', query = '';
const params = new URLSearchParams(location.search);
cat = params.get('kategori') || ''; query = params.get('q') || '';
const tr = (s = '') => s.toLocaleLowerCase('tr-TR');

function render() {
  const q = tr(query.trim());
  const list = all.filter((b) => (!cat || b.category === cat) && (!q || tr([b.title, b.summary, b.content, b.category, b.author].join(' ')).includes(q)));
  $('#posts').innerHTML = list.length ? list.map(blogCard).join('') : '<p class="empty">Aramanızla eşleşen yazı bulunamadı.</p>';
  $('#count').textContent = `${list.length} yazı${cat ? ` · ${cat}` : ''}${q ? ` · “${query.trim()}”` : ''}`;
  const cats = [...new Set(all.map((b) => b.category).filter(Boolean))];
  $('#chips').innerHTML = cats.length ? [''].concat(cats).map((c) => `<button class="chip ${c === cat ? 'on' : ''}" data-c="${esc(c)}" aria-pressed="${c === cat}">${c ? esc(c) : 'Tümü'}</button>`).join('') : '';
  observe();
  const p = new URLSearchParams(); if (cat) p.set('kategori', cat); if (query.trim()) p.set('q', query.trim());
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
}
$('#q').value = query;
$('#q').addEventListener('input', (e) => { query = e.target.value; render(); });
$('#chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { cat = b.dataset.c; render(); } });

api('blogs').then((l) => { all = [...l].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))); render(); })
  .catch(() => { $('#posts').innerHTML = '<p class="empty">Yazılar yüklenemedi.</p>'; });
