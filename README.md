<h1 align="center">🎓 Ulu Gıda Topluluğu — Web Sitesi ve İçerik Yönetim Paneli</h1>

<p align="center">
  <strong>Bursa Uludağ Üniversitesi · Gıda Mühendisliği</strong><br/>
  <em>Topluluğun etkinlik, duyuru, ekip ve blog içeriğini tek yerde sunan, kod bilgisi gerektirmeden yönetilebilen web platformu.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%205-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Backend" />
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="Frontend" />
  <img src="https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/Status-Canlıda%20%E2%9C%93-00C853?style=for-the-badge" alt="Status" />
</p>

---

## 📖 Proje Hakkında

Ulu Gıda Topluluğu; kariyer günleri, teknik geziler, workshoplar ve eğitimler düzenleyen bir öğrenci topluluğudur. Bu proje, topluluğun dijital kimliğini oluşturmak ve içerik güncellemelerini yönetim kurulunun kendi başına yapabilmesini sağlamak amacıyla uçtan uca tasarlanmış ve kodlanmıştır.

Ziyaretçiler etkinlikleri, duyuruları, galeriyi, yönetim kurulunu ve blog yazılarını tek bir sitede görür. Yönetim paneli üzerinden tüm içerik, kaynak koda dokunmadan anlık olarak güncellenir.

## 🚀 Öne Çıkan Özellikler

* **İçerik Yönetim Paneli:** Etkinlikler, duyurular, galeri, yönetim kurulu ve blog yazıları için tam kapsamlı CRUD işlemleri. Ana sayfa metin ve görselleri de panelden düzenlenir.
* **Sunucu Tarafında SEO:** Her sayfa ve blog yazısı için title, meta açıklama, canonical, Open Graph ve JSON-LD (`BlogPosting`) etiketleri sunucuda üretilir. Dinamik `sitemap.xml` ve `robots.txt` sunulur.
* **Güvenli Yönetim:** JWT tabanlı oturum yönetimi. Yönetici bilgileri ve gizli anahtar kod dışında, ortam değişkenleriyle yönetilir.
* **Görsel Yükleme:** Multer ile kontrollü görsel yükleme, silinen kayıtların görsellerinin temizlenmesi.
* **Topluluk Kimliğine Uygun Tasarım:** Üniversite ve topluluk kimliğini yansıtan mavi-lacivert tema, mobil, tablet ve masaüstü uyumlu arayüz.
* **HTTPS Yönlendirmesi:** Proxy arkasında HTTP isteklerinin HTTPS'e 301 ile yönlendirilmesi.

## 🛠️ Kullanılan Teknolojiler

| Katman | Teknoloji |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express 5 |
| **Kimlik Doğrulama** | JWT (`jsonwebtoken`) |
| **Dosya Yükleme** | Multer |
| **Veri Katmanı** | JSON tabanlı dosya veritabanı (`data/db.json`) |
| **Yayın** | cPanel (gcPanel) Node.js Selector, Passenger, Let's Encrypt SSL |

## 📂 Proje Yapısı

```
ulugida-web/
├── server.js            # Express sunucusu, API, SEO şablonlama, sitemap/robots
├── db.js                # JSON veri katmanı ve başlangıç içerikleri
├── package.json
├── .env.example         # Ortam değişkenleri şablonu
├── data/                # Çalışma zamanı verisi (db.json burada oluşur)
└── public/
    ├── index.html       # Ana sayfa
    ├── blog.html        # Blog listesi
    ├── blog-detail.html # Blog yazısı şablonu
    ├── admin.html       # Yönetim paneli
    ├── css/ js/         # Stiller ve istemci kodu
    ├── partials/        # Ortak navbar ve footer
    ├── images/          # Site görselleri
    └── uploads/         # Panelden yüklenen görseller
```

## 🚀 Kurulum ve Çalıştırma

### Ön Gereksinimler
* Node.js 18 veya üzeri

### Adımlar

```bash
# 1. Repoyu klonlayın
git clone https://github.com/mustafatumsek/ulugidaWeb.git

# 2. Proje dizinine girin
cd ulugidaWeb

# 3. Bağımlılıkları yükleyin
npm install

# 4. Ortam değişkenlerini hazırlayın
cp .env.example .env
# .env dosyasında ADMIN_USER, ADMIN_PASS ve JWT_SECRET değerlerini doldurun

# 5. Sunucuyu başlatın
npm start
```

Site `http://localhost:3000`, yönetim paneli `http://localhost:3000/admin.html` adresinde açılır.

### Ortam Değişkenleri

| Değişken | Açıklama |
|---|---|
| `PORT` | Sunucu portu (varsayılan `3000`) |
| `ADMIN_USER` / `ADMIN_PASS` | Yönetim paneli giriş bilgileri |
| `JWT_SECRET` | JWT imzalama anahtarı (uzun ve rastgele olmalı) |
| `SITE_URL` | Canlı adres (sitemap, canonical ve Open Graph için) |
| `FORCE_HTTPS` | `false` verilirse HTTPS yönlendirmesi kapanır |

## 🔒 Güvenlik Notları

* `.env` dosyası ve çalışma zamanı verileri (`data/db.json`, `public/uploads`) repoya dahil edilmez.
* Canlı ortamda varsayılan değerleri **mutlaka** kendi güçlü değerlerinizle değiştirin.
* Yönetim uç noktaları JWT ile korunur.

## 🔗 Canlı Demo

Projeyi canlı ortamda incelemek için:
**[https://ulugida.com](https://ulugida.com)**

## 👨‍💻 Geliştirici

**Mustafa Tümsek**

[![linkedin](https://img.shields.io/badge/linkedin-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mustafatumsek/)
