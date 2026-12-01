// Basit yerel JSON veritabanı (data/db.json) + başlangıç verileri
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data', 'db.json');
const COLLECTIONS = ['events', 'announcements', 'gallery', 'board', 'blogs'];
let state = { seq: {}, events: [], announcements: [], gallery: [], board: [], blogs: [], siteContent: null };

function load() {
  try { state = { ...state, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch { /* ilk çalıştırma */ }
}
function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, FILE);
}


/* ---------- Slug ---------- */
const TR = { 'ğ': 'g', 'ü': 'u', 'ş': 's', 'ı': 'i', 'ö': 'o', 'ç': 'c', 'Ğ': 'g', 'Ü': 'u', 'Ş': 's', 'İ': 'i', 'I': 'i', 'Ö': 'o', 'Ç': 'c' };
function slugify(text) {
  const out = String(text || '')
    .replace(/[ğüşıöçĞÜŞİIÖÇ]/g, (c) => TR[c])
    .toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return out || 'yazi';
}
function uniqueSlug(title, exceptId) {
  const base = slugify(title);
  let slug = base, n = 2;
  while (state.blogs.some((b) => b.slug === slug && b.id !== exceptId)) slug = base + '-' + n++;
  return slug;
}

/* ---------- Ana sayfa içeriği (CMS) için varsayılanlar ---------- */
function defaultContent() {
  return {
    hero: {
      eyebrow: 'Bursa Uludağ Üniversitesi',
      title: 'Gıdanın geleceğini *birlikte* şekillendiriyoruz.',
      text: 'Kariyer günleri, teknik geziler, workshoplar, eğitimler ve mentörlük programlarıyla gıda mühendisliği öğrencilerini sektörle ve birbirleriyle buluşturuyoruz.',
      btn1Text: 'Etkinlikleri Keşfet →', btn1Link: '#etkinlikler',
      btn2Text: 'Bize Katıl', btn2Link: 'https://topluluk-etkinlik.uludag.edu.tr/Account/Login',
      image: '/images/topluluk-paylasim.jpeg',
    },
    focus: [
      { icon: '🚀', title: 'Kariyer & Mentörlük', text: 'Sektörle buluşma' },
      { icon: '🎤', title: 'Sektörel Söyleşi', text: 'Sektörün önde gelen isimleriyle' },
      { icon: '🏭', title: 'Teknik Gezi', text: 'Sahada deneyim' },
      { icon: '🎉', title: 'Sosyal Etkinlikler', text: 'Workshop ve keyifli buluşmalar' },
      { icon: '🏆', title: 'Prof. Dr. Canan Ece Tamer Gıda Zirvesi', text: 'Topluluğumuzun en prestijli etkinliği' },
    ],
    about: {
      eyebrow: 'Hakkımızda',
      title: 'Öğrencilerin üretip birlikte geliştiği dinamik bir topluluk',
      p1: 'Biz, Bursa Uludağ Üniversitesi Gıda Mühendisliği Bölümü öğrencilerinden oluşan UluGıda Topluluğu olarak; öğrencilerin akademik, mesleki ve kişisel gelişimlerine katkı sağlamayı amaçlayan dinamik bir topluluğuz.',
      p2: 'Yıl boyunca düzenlediğimiz kariyer günleri, teknik geziler, workshoplar, eğitimler, mentörlük programları ve sektörel etkinliklerle öğrencilerimizi gıda sektörünün önde gelen isimleri, akademisyenler ve profesyonellerle bir araya getiriyor; üyelerimizin sektör deneyimi kazanmalarını, farklı kariyer alanlarını tanımalarını ve mesleki ağlarını geliştirmelerini destekliyoruz.',
      image: '/images/topluluk-paylasim20.jpeg',
      badgeTitle: 'Ulu Gıda', badgeText: 'Bursa Uludağ Üniversitesi',
      missionTitle: 'Misyonumuz',
      missionText: 'Öğrencilerin akademik, mesleki ve kişisel gelişimine katkı sağlamak; onları sektörün önde gelen isimleri, akademisyenler ve profesyonellerle buluşturmak.',
      visionTitle: 'Vizyonumuz',
      visionText: 'Yalnızca etkinlik düzenleyen değil; öğrencilerin fikir ürettiği, deneyim kazandığı ve birlikte geliştiği güçlü bir platform olmak.',
    },
    summit: {
      eyebrow: '★ Topluluğumuzun En Prestijli Etkinliği',
      title: 'Prof. Dr. Canan Ece Tamer\nGıda Zirvesi',
      text: 'Akademi, sektör ve öğrencileri aynı çatı altında buluşturan zirve; gıda sektörünün önde gelen kurumlarından konuşmacıların deneyimlerini paylaştığı, sunumlar ve panel oturumuyla zenginleşen topluluğumuzun en büyük buluşmasıdır.',
      date: '25 Mart 2026, Çarşamba · 09:00',
      location: 'Prof. Dr. Mete Cengiz Kültür Merkezi',
      program: 'Anma konuşmaları, sektörel sunumlar ve panel oturumu',
      speakers: 'Sütaş, Marmarabirlik, Lezita, Tellioğlu Un, Foodback, The Good Wild, TÜBİTAK',
      btnText: 'Etkinlik Programını Gör',
      dateBadge: '25 Mart 2026', dateBadgeSub: 'Gıda Zirvesi',
      image: '/images/topluluk-paylasim18.jpeg',
      image2: '/images/yk-baskan.jpeg',
      image3: '/images/topluluk-paylasim.jpeg',
      programImage: '/images/topluluk-paylasim17.jpeg',
    },
    contact: {
      address: 'Bursa Uludağ Üniversitesi, Görükle Kampüsü, 16059 Nilüfer / Bursa',
      email: '',
      linkedin: 'https://www.linkedin.com/in/ulugidatoplulugu/',
      instagram: 'https://www.instagram.com/ulugidatoplulugu/',
      footerText: 'Bursa Uludağ Üniversitesi Gıda Mühendisliği öğrencilerinin akademik, mesleki ve kişisel gelişimi için bir aradayız.',
    },
  };
}
function mergeDefaults(cur, def) {
  let changed = false;
  for (const k of Object.keys(def)) {
    if (cur[k] === undefined) { cur[k] = def[k]; changed = true; }
    else if (def[k] && typeof def[k] === 'object' && !Array.isArray(def[k]) && typeof cur[k] === 'object') {
      if (mergeDefaults(cur[k], def[k])) changed = true;
    }
  }
  return changed;
}
const getContent = () => state.siteContent;
function setContent(c) { state.siteContent = c; save(); return c; }

/* Mevcut kayıtları koruyarak eksik alanları tamamlar (slug, siteContent) */
function migrate() {
  let dirty = false;
  if (!state.siteContent) { state.siteContent = defaultContent(); dirty = true; }
  else if (mergeDefaults(state.siteContent, defaultContent())) dirty = true;
  state.blogs.forEach((b) => { if (!b.slug) { b.slug = uniqueSlug(b.title, b.id); dirty = true; } });
  if (dirty) save();
}

const all = (c) => state[c];
const find = (c, id) => state[c].find((x) => x.id === id);
function insert(c, data) {
  state.seq[c] = (state.seq[c] || 0) + 1;
  const row = { id: state.seq[c], ...data, createdAt: new Date().toISOString() };
  if (c === 'blogs' && !row.slug) row.slug = uniqueSlug(row.title);
  state[c].push(row);
  save();
  return row;
}
function update(c, id, data) {
  const row = find(c, id);
  Object.assign(row, data);
  save();
  return row;
}
function remove(c, id) {
  const i = state[c].findIndex((x) => x.id === id);
  if (i < 0) return null;
  const [row] = state[c].splice(i, 1);
  save();
  return row;
}

// Blog içeriği basit biçimlendirme destekler: "## Başlık", "- madde", boş satırla ayrılmış paragraflar, **kalın**
const BLOG = {
  title: 'Sürdürülebilir Gıda Teknolojileri ve Geleceğin Beslenme Trendleri',
  category: 'Gıda Teknolojisi',
  author: 'Ulu Gıda Topluluğu',
  summary: 'İklim değişikliği ve artan nüfus, gıda sistemlerini yeniden düşünmeye zorluyor. Alternatif proteinlerden akıllı ambalajlara, gıda mühendisliğinin geleceğini şekillendiren trendlere kısa bir bakış.',
  image: '/images/topluluk-paylasim9.jpeg',
  content: `Dünya nüfusunun 2050 yılına kadar 9,7 milyara ulaşması bekleniyor. İklim değişikliğinin tarımsal üretime etkisi de düşünüldüğünde, **daha az kaynakla daha fazla, daha güvenli ve daha sağlıklı gıda üretmek** gıda mühendisliğinin en önemli hedeflerinden biri haline geliyor. Dünya Gıda Günü 2026’nın “Bugün Yenilik Yap, Yarını Besle!” temasının da işaret ettiği gibi, bu dönüşümün öncüsü gençler.

## 1. Alternatif Protein Kaynakları

Hayvansal protein üretiminin çevresel ayak izi, araştırmacıları yeni protein kaynaklarına yöneltiyor. Bitkisel protein izolatları, mikoprotein, tek hücre proteinleri, yenilebilir böcekler ve hücre temelli et üretimi bu alanda öne çıkan başlıklar.

- Bitkisel proteinlerde temel zorluk; lezzet, doku ve besinsel kalitenin geleneksel ürünlere yaklaştırılması.
- Fermantasyon teknolojileri, yeni protein kaynaklarını daha sürdürülebilir ve ölçeklenebilir hale getiriyor.

## 2. Gıda Kaybı ve İsrafının Azaltılması

Üretilen gıdanın yaklaşık üçte biri tarladan sofraya uzanan zincirde kayboluyor veya israf ediliyor. Bu nedenle atıkların **değerlendirilmesi (upcycling)** büyük önem taşıyor: meyve-sebze işleme yan ürünlerinden lif, antioksidan ve doğal renk maddeleri elde edilebiliyor.

## 3. Akıllı Ambalaj ve İzlenebilirlik

Raf ömrünü uzatan aktif ambalajlar, gıdanın tazeliğini renk değişimiyle gösteren akıllı etiketler ve blokzincir tabanlı izlenebilirlik sistemleri, tüketici güvenini artırırken israfı da azaltıyor. Doğru ve şeffaf etiketleme, tüketiciyi bilinçlendirmenin en temel adımlarından biri olmayı sürdürüyor.

## 4. Hassas Beslenme ve Fonksiyonel Gıdalar

Bireysel ihtiyaçlara göre şekillenen beslenme yaklaşımları, probiyotik ve prebiyotik içeren fonksiyonel gıdalara olan ilgiyi artırıyor. Bağırsak mikrobiyotası araştırmaları, geleceğin ürün geliştirme çalışmalarını yönlendirecek.

## 5. Enerji Verimli ve Nazik İşleme Teknolojileri

Yüksek hidrostatik basınç, darbeli elektrik alan, ultrason ve soğuk plazma gibi **termal olmayan işleme teknikleri**; besin öğeleri ve duyusal kaliteyi korurken mikrobiyal güvenliği sağlıyor ve enerji tüketimini düşürüyor.

## Bir Gıda Mühendisi Adayı Olarak Ne Yapabiliriz?

- Sektör profesyonellerini dinleyerek ve teknik gezilerle sahayı yakından tanımak,
- Eğitim ve sertifika programlarıyla mesleki bilgimizi güncel tutmak,
- Araştırma ve girişimcilik projelerinde disiplinler arası iş birliği kurmak.

Ulu Gıda Topluluğu olarak düzenlediğimiz eğitimler, söyleşiler ve teknik gezilerle bu yolculukta birlikte öğrenmeye ve üretmeye devam ediyoruz. Gıdanın geleceği, bugün yenilik yapan gençlerin elinde.`,
};

function seedIfEmpty() {
  load();
  if (COLLECTIONS.some((c) => (state[c] || []).length)) { migrate(); return; }
  const I = (n) => '/images/' + n;

  const events = [
    { title: 'Prof. Dr. Canan Ece Tamer Gıda Zirvesi', date: '2026-03-25', location: 'Prof. Dr. Mete Cengiz Kültür Merkezi', image: I('topluluk-paylasim18.jpeg'),
      description: 'Topluluğumuzun en prestijli etkinliği. 25 Mart 2026 Çarşamba günü saat 09:00’da Prof. Dr. Mete Cengiz Kültür Merkezi’nde; Sütaş, Marmarabirlik, Lezita, Tellioğlu Un, Foodback, The Good Wild ve TÜBİTAK’tan değerli konuşmacıların katılımıyla sunumlar ve panel oturumu gerçekleştirildi.' },
    { title: 'Mozaik Bardak Altlığı Workshopu', date: '2026-11-06', location: '20 Kahve', image: I('topluluk-paylasim15.jpeg'),
      description: 'Mozaik Bardak Altlığı Workshopu’nda yaratıcılığımızı konuşturduğumuz, keyifli ve bol eğlenceli bir akşam geçirdik. Bizi misafir eden 20 Kahve’ye teşekkür ederiz!' },
    { title: 'Excel 101 Eğitimi', date: '2026-10-27', location: 'Zoom (Online)', image: I('topluluk-paylasim14.jpeg'),
      description: 'Akademik ve profesyonel hayatında Excel’i daha etkin kullanmak isteyenler için Hakan Yandım ile Excel 101 Eğitimi. Saat 21.00. Eğitim sonunda katılımcılara sertifika verildi; aktif katılımcıları sürpriz hediyeler bekledi.' },
    { title: 'Dünya Gıda Günü 2026: “Bugün Yenilik Yap, Yarını Besle!”', date: '2026-10-23', location: 'Bursa HEKTAŞ', image: I('topluluk-paylasim9.jpeg'),
      description: 'COP 31 yolunda Bursa HEKTAŞ’ta buluştuk. Tarladan sofraya akıllı dönüşüm, iklim değişikliğinin üretime etkileri ve sürdürülebilir tarım uygulamaları; açılış konuşmaları, paneller, vizyoner sunumlar ve gün sonunda teknik tesis gezisiyle ele alındı. Bizlere bu deneyimi yaşatan HEKTAŞ’a teşekkür ederiz.' },
    { title: 'Gıda Etiketleme Eğitimi', date: '2026-10-22', location: 'Prof. Dr. Rıfat Okuyan Konferans Salonu', image: I('topluluk-paylasim12.jpeg'),
      description: 'Eğitmenimiz Timuçin İçöz ile gıda etiketlerinin önemi, etiketleme mevzuatı ve tüketiciyi doğru bilgilendirmedeki rolünü konuştuk. Saat 09.30–16.00.' },
    { title: 'Tanışma Kahvaltısı', date: '2026-10-01', location: 'Bursa', image: I('topluluk-paylasim11.jpeg'),
      description: 'Yeni döneme gelenekselleşen Tanışma Kahvaltımızla merhaba dedik. Yeni insanlarla tanışıp güzel anılar biriktirdiğimiz bu özel günde hep birlikte keyifli vakit geçirdik.' },
  ];
  const announcements = [
    { title: 'Resmi üyelik: Etkinlik kayıtları', date: '2026-10-20', badge: 'Önemli',
      description: 'Dünya Gıda Günü etkinliğine katılım için topluluğumuza resmi üye olmanız gerekmektedir. Kontenjan sınırlıdır. Kayıt: https://topluluk-etkinlik.uludag.edu.tr' },
    { title: 'Mozaik Bardak Altlığı Workshopu', date: '2026-11-06', badge: 'Workshop',
      description: '6 Kasım Cuma, saat 19.00’da 20 Kahve’de yaratıcılığımızı konuşturuyoruz. Bir sonraki etkinlikte görüşmek üzere!' },
    { title: 'Excel 101 Eğitimi’ne davetlisiniz', date: '2026-10-27', badge: 'Eğitim',
      description: 'Hakan Yandım ile Excel 101 Eğitimi, 27 Ekim Salı saat 21.00, Zoom üzerinden. Eğitim sonunda sertifika verilecek, aktif katılımcıları sürpriz hediyeler bekliyor.' },
    { title: 'Dünya Gıda Günü 2026 – Bursa HEKTAŞ', date: '2026-10-23', badge: 'Etkinlik',
      description: '23 Ekim Cuma, 09.30–15.00. Araçlarımız saat 08.00’de Ziraat Fakültesi otoparkından hareket edecektir. Katılım için resmi üyelik gereklidir; kontenjan sınırlıdır.' },
    { title: 'Gıda Etiketleme Eğitimi', date: '2026-10-22', badge: 'Eğitim',
      description: 'Timuçin İçöz ile Gıda Etiketleme Eğitimi: 22 Ekim 2026 Perşembe, 09.30–16.00, Prof. Dr. Rıfat Okuyan Konferans Salonu.' },
  ];
  const gallery = [
    ['topluluk-paylasim.jpeg', 'Gıda Topluluğu büyük aile fotoğrafı'],
    ['topluluk-paylasim9.jpeg', 'HEKTAŞ teknik tesis gezisi'],
    ['topluluk-paylasim13.jpeg', 'Yıldırım Belediyesi tanıtım standı'],
    ['topluluk-paylasim2.jpeg', 'Ulu Gıda çerçevesiyle keyifli anlar'],
    ['topluluk-paylasim10.jpeg', 'Tanışma Kahvaltısı'],
    ['topluluk-paylasim16.jpeg', 'Akşam buluşması'],
    ['topluluk-paylasim11.jpeg', 'Ekibimizle bir arada'],
    ['topluluk-paylasim12.jpeg', 'Gıda Etiketleme Eğitimi'],
    ['topluluk-paylasim19.jpeg', 'Teknik tesis gezisinden bir kare'],
    ['topluluk-paylasim18.jpeg', 'Prof. Dr. Canan Ece Tamer Gıda Zirvesi konuşmacıları'],
    ['topluluk-paylasim17.jpeg', 'Gıda Zirvesi etkinlik programı'],
  ].map(([f, caption]) => ({ image: I(f), caption }));
  const D = { yk: null, egitim: 'Eğitim ve Sektörel Söyleşi Departmanı', sosyal: 'Sosyal Etkinlik ve Workshop Departmanı', org: 'Organizasyon ve Sponsorluk Departmanı', sm: 'Sosyal Medya Departmanı', tg: 'Teknik Gezi Departmanı' };
  const board = [
    ['Berkay Tarık Daş', 'Başkan', 'yk-baskan.jpeg'],
    ['Elif Nisanur Ceritoğlu', 'Başkan Yardımcısı', 'board/yk-elif-nisanur.jpeg'],
    ['Şevval Güleç', D.egitim, 'yk-egitim1.jpeg'],
    ['Anıl Kısaç', D.egitim, 'yk-egitim2.jpeg'],
    ['Beril Özmen', D.sosyal, 'yk-sosyal1.jpeg'],
    ['Melisa Sevindi', D.sosyal, 'yk-sosyal2.jpeg'],
    ['Koray Genç', D.org, 'board/org-koray-genc.jpeg'],
    ['Elif Eylül Albayrak', D.org, 'board/org-elif-eylul.jpeg'],
    ['Dide Naz Orgun', D.sm, 'board/sm-dide.jpeg'],
    ['Koray Demirci', D.sm, 'board/sm-koray.jpeg'],
    ['Eda Deniz Yanık', D.sm, 'board/sm-eda.jpeg'],
    ['Rabia Duru Çakır', D.sm, 'board/sm-rabia.jpeg'],
    ['Türkan Bayraktar', D.tg, 'board/tg-turkan.jpeg'],
    ['Ebrar Gündöndü', D.tg, 'board/tg-ebrar.jpeg'],
    ['Ece İsce', D.tg, 'board/tg-ece.jpeg'],
  ].map(([name, role, f], i) => ({ name, role, order: String(i + 1), image: f ? I(f) : '' }));

  events.reverse().forEach((e) => insert('events', e));
  announcements.forEach((a) => insert('announcements', a));
  gallery.forEach((g) => insert('gallery', g));
  board.forEach((b) => insert('board', b));
  insert('blogs', BLOG);
  migrate();
  console.log('Başlangıç verileri (seed) yüklendi.');
}

load();
module.exports = { all, find, insert, update, remove, seedIfEmpty, slugify, uniqueSlug, defaultContent, getContent, setContent };
