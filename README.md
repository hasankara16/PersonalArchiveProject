<div align="center">
  <h1><img src="arsiv/public/icons/icon-192.png" width="45" align="center" style="margin-right: 20px;" /> Kişisel Kültür Arşivi</h1>
  
  <p><i>"Bir antika kitaplığın huzurunu dijital ortama taşıyoruz."</i></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/Zustand-State-orange" alt="Zustand" />
  </p>
</div>

---

## 📖 Hakkında

**Kişisel Kültür Arşivi**, okuduğunuz kitapları, izlediğiniz film/dizi/animeleri, yazdığınız yazıları, favori alıntılarınızı ve yıllık kültürel hedeflerinizi tek çatı altında toplayan gelişmiş bir **kişisel arşiv ve yönetim uygulamasıdır.**

Bu proje tamamen kişisel kullanım odağıyla tasarlanmıştır; sosyal medya bileşeni barındırmaz ve tamamen sizin kültürel tüketimlerinize odaklanır. Row Level Security (RLS) sayesinde her kullanıcı sadece kendi verisine güvenli bir şekilde erişebilir.

🌐 **Uygulama Bağlantısı:** [kisisel-arsiv.vercel.app](https://kisisel-arsiv.vercel.app)

---

## 📸 Ekran Görüntüleri

<details>
<summary>🖥️ Kullanıcı Arayüzü</summary>

### Login Sayfası
![Login Sayfası](screenshots/login.png)

### Dashboard (Özet)
![Özet](screenshots/ozet.png)

### Kitaplar
![Kitaplar](screenshots/kitaplar.png)

### Kitap Ekleme Formu
![Kitap Ekleme Formu](screenshots/kitap-ekleme.png)

### Filmler
![Filmler](screenshots/filmler.png)

### Alıntılar
![Alıntılar](screenshots/alintilar.png)

### Koleksiyonlar
![Koleksiyonlar](screenshots/koleksiyonlar.png)

### Hedefler
![Hedefler](screenshots/hedefler.png)

### İstatistikler
![İstatistikler](screenshots/istatistikler.png)

### Zaman Çizelgesi
![Zaman Çizelgesi](screenshots/zaman-cizelgesi.png)

</details>

---

## ✨ Özellikler

### 👤 Koleksiyon ve İçerik Yönetimi
*   📚 **Kitaplar:** Ekleme, düzenleme, silme, sayfa ilerleme takibi ve 10 üzerinden puanlama.
*   🎬 **Filmler:** İzleme durumu takibi, puanlama ve koleksiyona ekleme.
*   📺 **Diziler & 🌸 Animeler:** Sezon/bölüm takibi, güncel durum (izleniyor, bitti vb.) ve stüdyo bilgisi.
*   📁 **Koleksiyonlar:** İçeriklerinizi "Başyapıtlarım", "Yazın Okunacaklar" gibi özel listelerde gruplama.

### ✍️ Yazı ve Alıntı Sistemi
*   📝 **Yazılar:** Gelişmiş Markdown editörü desteği, taslak/yayında durumları ve otomatik okuma süresi hesaplama.
*   💬 **Alıntılar:** Kitaplardan veya filmlerden unutulmaz sözleri arşivleme ve etiketleme.

### 🎯 Takip ve Analiz
*   🎯 **Yıllık Hedefler:** Yıl bazında "50 kitap oku", "100 film izle" gibi hedefler belirleyip ilerlemeyi görselleştirme.
*   📊 **Detaylı İstatistikler:** Recharts entegrasyonu ile tür dağılımları, puan histogramları ve aylık okuma/izleme grafikleri.
*   🗓️ **Zaman Çizelgesi (Timeline):** İçerikleri tüketim tarihinize göre yıl ve ay bazında kronolojik olarak inceleme.

### 🎨 Deneyim
*   🌙 **Koyu / Aydınlık Tema:** Edebi "Literary Noir" tasarım diliyle hazırlanmış, localStorage ile kalıcı tema desteği.
*   📱 **Tam Mobil Uyumluluk:** PWA (Progressive Web App) desteği sayesinde "Ana Ekrana Ekle" özelliği.
*   🔒 **Güvenlik:** Supabase Auth ve RLS politikaları ile üst düzey veri yalıtımı.

---

## 🛠️ Teknoloji Yığını

### Frontend
*   **Framework:** Next.js 14 (App Router)
*   **Dil:** TypeScript
*   **Stil & Tasarım:** Tailwind CSS 3, CSS Değişkenleri (Custom Literary Noir Tema), Lucide React (İkonlar)
*   **Durum Yönetimi (State):** Zustand
*   **Veri Yönetimi (Fetching):** TanStack Query v5
*   **Form & Validasyon:** React Hook Form + Zod
*   **Grafikler:** Recharts

### Backend & Veritabanı (BaaS)
*   **Platform:** Supabase
*   **Veritabanı:** PostgreSQL (RLS - Row Level Security, Trigger'lar, Fonksiyonlar)
*   **Kimlik Doğrulama:** Supabase Auth + `@supabase/ssr`

### Deploy & Hosting
*   **Platform:** Vercel

---

## 🚀 Kurulum

Projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki adımları takip edebilirsiniz.

### Gereksinimler
*   Node.js 18+ sürümü
*   `npm` veya `yarn`
*   Bir [Supabase](https://supabase.com/) hesabı

### Adımlar

1. **Projeyi Klonlayın:**
   ```bash
   git clone https://github.com/hasankara16/PersonalArchiveProject.git
   cd PersonalArchiveProject/arsiv
   ```

2. **Bağımlılıkları Yükleyin:**
   ```bash
   npm install
   ```

3. **Ortam Değişkenlerini Ayarlayın:**
   `arsiv/` dizininde `.env.local` adında bir dosya oluşturun ve Supabase bilgilerinizi (Project Settings -> API kısmından alarak) girin:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<proje-id>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
   ```

4. **Veritabanını Hazırlayın:**
   Supabase Dashboard üzerinden **SQL Editor** bölümüne gidin ve proje içerisindeki `arsiv/src/lib/migrations/schema.sql` dosyasının içeriğini yapıştırıp çalıştırın.
   > *Not: Bu dosya gerekli tüm tabloları, RLS politikalarını ve trigger'ları otomatik oluşturacaktır.*

5. **Auth Redirect URL'lerini Ekleyin:**
   Supabase Dashboard → **Authentication → URL Configuration** kısmına geliştirme ortamı için `http://localhost:3000/**` ekleyin.

6. **Uygulamayı Başlatın:**
   ```bash
   npm run dev
   ```
   Uygulama `http://localhost:3000` adresinde çalışmaya başlayacaktır.

---

## 📂 Proje Yapısı

```plaintext
arsiv/
├── public/                 # Statik dosyalar, ikonlar, manifest ve Service Worker
├── src/
│   ├── app/                # Next.js App Router (Sayfalar, layoutlar, API rotaları)
│   │   ├── (auth)/         # Kimlik doğrulama sayfaları (Giriş/Kayıt)
│   │   └── (dashboard)/    # Korumalı uygulama ana sayfaları
│   ├── components/         # Tekrar kullanılabilir React bileşenleri
│   │   ├── layout/         # Sidebar, Navbar vb. yapısal bileşenler
│   │   ├── ui/             # Temel UI elemanları (Butonlar, Inputlar)
│   │   └── [modules]/      # books, movies vb. modüllere özel bileşenler
│   ├── hooks/              # Custom React ve TanStack Query hook'ları
│   ├── lib/                # Yardımcı fonksiyonlar, Supabase client ve Şema
│   ├── stores/             # Zustand global state dosyaları
│   └── types/              # Global TypeScript arayüz ve tipleri
└── tailwind.config.ts      # Tailwind konfigürasyonu
```

---

## 🗄️ Veritabanı Şeması

Proje veritabanı Supabase (PostgreSQL) üzerinde koşmaktadır ve aşağıdaki temel tablolara sahiptir. Tüm tablolarda `user_id` alanı üzerinden RLS (Row Level Security) aktiftir.

| Tablo Adı | Açıklama |
| :--- | :--- |
| `profiles` | Kullanıcı hesap bilgileri. (Auth signup işlemiyle trigger üzerinden otomatik oluşur) |
| `books` | Kitap okuma kayıtları, ilerleme ve puanlar. |
| `movies` | Film izleme kayıtları. |
| `series` | Dizi takip kayıtları (Sezon/Bölüm). |
| `anime` | Anime izleme kayıtları. |
| `writings` | Blog/Not tarzı içerikler (Markdown destekli). |
| `quotes` | Kitap veya filmlerden alınan sözler/alıntılar. |
| `collections` | İçerikleri gruplamak için oluşturulan listeler. |
| `collection_items` | Hangi içeriğin hangi koleksiyonda olduğunu tutan ilişki tablosu. |
| `goals` | Yıllık okuma/izleme hedefleri. |

---

**Geliştirici:** [hasankara16](https://github.com/hasankara16)
