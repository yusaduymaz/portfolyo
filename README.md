<div align="center">

# 🚀 MYD Portfolio

**Modern, dinamik ve tam yönetilebilir kişisel portföy web sitesi**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

<br>

[Canlı Demo](#) · [Özellikler](#-özellikler) · [Kurulum](#-kurulum) · [Ekran Görüntüleri](#-ekran-görüntüleri)

</div>

---

## 📋 Hakkında

MYD Portfolio, **Supabase** backend entegrasyonu ile tam dinamik hale getirilmiş modern bir kişisel portföy sitesidir. Tüm içerikler (projeler, sertifikalar, hakkımda bilgileri, iletişim mesajları vb.) admin panelinden yönetilebilir. Sıfır framework, saf JavaScript ile modüler mimari kullanılmıştır.

### Neden Bu Proje?

- 🎨 **Premium Tasarım** — Glassmorphism, gradient'ler, mikro-animasyonlar
- ⚡ **Framework Yok** — Saf HTML/CSS/JS, hızlı yükleme
- 🔐 **Güvenli** — Supabase Auth + RLS + Email whitelist
- 📱 **Tam Responsive** — Mobil, tablet ve masaüstü uyumlu
- 🛠️ **Admin Panel** — Tüm içerikler CMS gibi yönetilebilir

---

## ✨ Özellikler

### 🌐 Public Portfolio
- Hero bölümü, hakkımda, uzmanlık alanları, sertifikalar, projeler
- İletişim formu (mesajlar Supabase'e kaydedilir)
- Dinamik sosyal medya linkleri
- SEO optimizasyonu (meta tags, Open Graph, semantic HTML)
- ScrollReveal animasyonları

### 🔒 Admin Panel
- **Tam CRUD** — Tüm tablolarda ekleme, düzenleme, silme
- **Görsel Yükleme** — Supabase Storage ile profil/proje görselleri
- **Mesaj Yönetimi** — Gelen mesajları okuma ve yönetme
- **Şifre Değiştirme** — Admin hesap yönetimi
- **Dark Mode UI** — Premium admin arayüzü

### 🛡️ Güvenlik
- Supabase Authentication (email/şifre)
- Row Level Security (RLS) tüm tablolarda
- Admin email whitelist
- Flash-of-content koruması
- Session expiry otomatik yönlendirme
- Login rate limiting (5 deneme / 5 dakika)
- Content Security Policy (CSP)

---

## 🏗️ Proje Yapısı

```
portfolyo/
├── index.html                     # Ana portföy sayfası
├── supabase_schema.sql            # Veritabanı şeması (SQL)
├── README.md
│
├── assets/
│   ├── css/
│   │   └── styles.css             # Ana stil dosyası
│   ├── img/                       # Statik görseller
│   ├── scss/
│   │   └── styles.scss            # SCSS kaynak
│   └── js/
│       ├── supabase.js            # App namespace (auth, db, storage, utils)
│       ├── portfolio.js           # Dinamik içerik renderer
│       ├── main.js                # UI etkileşimleri + iletişim formu
│       └── swiper-init.js         # Carousel başlatma
│
├── loginpanel/
│   ├── login.html                 # Admin giriş sayfası
│   ├── script.js                  # Login modülü
│   ├── style.css                  # Login stilleri
│   ├── forgot-password.html       # Şifre sıfırlama
│   ├── forgot-password.css
│   └── forgot-password.js
│
└── AdminMYD/
    ├── index.html                 # Admin dashboard
    └── assets/
        ├── css/
        │   └── admin.css          # Admin panel stilleri
        └── js/
            └── admin.js           # CRUD modülü (tüm tablolar)
```

---

## 🧩 Mimari

```
┌─────────────────────────────────────────────────┐
│                  App Namespace                   │
│              (assets/js/supabase.js)             │
│                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ App.auth │ │  App.db  │ │   App.storage    │ │
│  │          │ │          │ │                  │ │
│  │ signIn   │ │ fetchAll │ │ upload           │ │
│  │ signOut  │ │ fetchOne │ │ remove           │ │
│  │ getSession│ │ insert  │ │ getPublicUrl     │ │
│  │ requireAuth│ │ update │ │ pathFromUrl      │ │
│  │ isAdmin  │ │ remove   │ │                  │ │
│  └──────────┘ └──────────┘ └──────────────────┘ │
│  ┌──────────────┐ ┌───────────────────────────┐ │
│  │  App.utils   │ │    App.rateLimiter        │ │
│  │ escapeHtml   │ │ canAttempt / recordAttempt │ │
│  │ getValue     │ │                           │ │
│  │ setValue     │ │                           │ │
│  └──────────────┘ └───────────────────────────┘ │
└─────────────────────────────────────────────────┘
         │                │               │
    ┌────▼────┐     ┌─────▼─────┐   ┌─────▼──────┐
    │LoginPage│     │ Portfolio │   │ AdminPanel │
    │         │     │ Renderer  │   │            │
    │script.js│     │portfolio.js│  │  admin.js  │
    └─────────┘     └───────────┘   └────────────┘
```

---

## 🚀 Kurulum

### Gereksinimler

- [Supabase](https://supabase.com) hesabı (ücretsiz)
- Web tarayıcı
- Bir web sunucusu (VS Code Live Server, http-server, vb.)

### 1. Projeyi Klonlayın

```bash
git clone https://github.com/kullanici-adi/portfolyo.git
cd portfolyo
```

### 2. Supabase Projesini Oluşturun

1. [supabase.com/dashboard](https://supabase.com/dashboard) adresinde yeni proje oluşturun
2. **Settings > API** bölümünden `Project URL` ve `anon public` key'i kopyalayın

### 3. Supabase Bilgilerini Güncelleyin

`assets/js/supabase.js` dosyasındaki CONFIG bölümünü düzenleyin:

```js
const CONFIG = {
    SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
    SUPABASE_ANON_KEY: 'YOUR-ANON-KEY',
    ADMIN_EMAILS: ['your-email@example.com']  // Admin email adresiniz
};
```

### 4. Veritabanını Oluşturun

1. Supabase Dashboard > **SQL Editor** bölümüne gidin
2. `supabase_schema.sql` dosyasının içeriğini yapıştırın
3. **Run** butonuna tıklayın

### 5. Admin Kullanıcısı Oluşturun

1. Supabase Dashboard > **Authentication > Users**
2. **Add User** > Email ve şifre girin
3. ✅ **Auto Confirm User** seçeneğini işaretleyin
4. Email'in `ADMIN_EMAILS` listesiyle eşleştiğinden emin olun

### 6. Projeyi Çalıştırın

VS Code kullanıyorsanız **Live Server** eklentisi ile açın, veya:

```bash
npx -y http-server . -p 8080
```

Tarayıcıda `http://localhost:8080` adresine gidin.

---

## 🗄️ Veritabanı Şeması

| Tablo | Açıklama | Public Read | Admin Write |
|-------|----------|:-----------:|:-----------:|
| `tbl_first` | Hero bölümü içeriği | ✅ | ✅ |
| `tbl_abouts` | Hakkımda metni | ✅ | ✅ |
| `tbl_abouts_cards` | Hakkımda istatistik kartları | ✅ | ✅ |
| `tbl_expertise_cards` | Uzmanlık kategorileri | ✅ | ✅ |
| `tbl_expertise_items` | Uzmanlık detay maddeleri | ✅ | ✅ |
| `tbl_certificates` | Sertifikalar | ✅ | ✅ |
| `tbl_projects` | Proje portföyü | ✅ | ✅ |
| `tbl_messages` | İletişim formu mesajları | ❌ | ✅ |
| `tbl_social_links` | Sosyal medya linkleri | ✅ | ✅ |
| `tbl_contact_info` | İletişim bilgileri | ✅ | ✅ |

> Tüm tablolarda **Row Level Security (RLS)** aktiftir.

---

## 🔐 Güvenlik Detayları

| Katman | Açıklama |
|--------|----------|
| **Supabase Auth** | Email/şifre ile kimlik doğrulama |
| **RLS Policies** | Veritabanı seviyesinde erişim kontrolü |
| **Email Whitelist** | Sadece belirlenen emaillere admin erişimi |
| **Rate Limiting** | 5 dakikada max 5 başarısız giriş denemesi |
| **Session Monitor** | Token süresi dolunca otomatik çıkış |
| **CSP Header** | İzin verilen kaynaklar kısıtlı |
| **Flash Protection** | Auth doğrulanana kadar sayfa gizli |

---

## 🛠️ Teknolojiler

| Teknoloji | Kullanım |
|-----------|----------|
| **HTML5** | Semantic yapı, SEO |
| **CSS3** | Glassmorphism, gradient, animasyonlar |
| **Vanilla JavaScript** | Modüler IIFE pattern, event delegation |
| **Supabase** | Auth, PostgreSQL, Storage, RLS |
| **Font Awesome 6** | İkonlar |
| **Google Fonts** | Inter, Space Grotesk tipografisi |
| **ScrollReveal** | Scroll animasyonları |

---

## 📄 Lisans

Bu proje kişisel portföy amaçlı geliştirilmiştir.

---

<div align="center">

**Muhammed Yuşa Duymaz** tarafından ❤️ ile geliştirildi

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](#)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](#)

</div>
