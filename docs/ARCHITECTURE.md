# ARCHITECTURE.md — Teknik Mimari

> Bu dosya: teknoloji seçimleri, klasör yapısı, mimari desenler ve genel teknik kararları kapsar.
> Bağlam: `README.md` → **`ARCHITECTURE.md`** → `DATABASE.md`

---

## Teknoloji Stack

### Frontend
| Katman | Teknoloji | Gerekçe |
|---|---|---|
| Framework | **Next.js 14** (App Router) | SSR/SSG esnekliği, PWA desteği, iyi Supabase entegrasyonu |
| Dil | **TypeScript** | Tip güvenliği, büyük modül sayısı için zorunlu |
| Stil | **Tailwind CSS** + **CSS Variables** | Hızlı geliştirme, koyu/aydınlık tema yönetimi |
| State | **Zustand** | Hafif, boilerplate'siz global state |
| Veri Çekme | **TanStack Query (React Query)** | Cache, optimistic update, loading/error state yönetimi |
| Grafikler | **Recharts** | React-native, özelleştirilebilir, hafif |
| Form | **React Hook Form** + **Zod** | Tip güvenli validasyon, minimal re-render |
| İkonlar | **Lucide React** | Tutarlı, tree-shakeable |
| Tarih | **date-fns** | Hafif, modüler |

### Backend / Veritabanı
| Katman | Teknoloji | Gerekçe |
|---|---|---|
| BaaS | **Supabase** (Free Tier) | Auth + PostgreSQL + RLS + Realtime tek pakette |
| Auth | Supabase Auth (email + şifre) | Built-in, güvenli, e-posta doğrulama desteği |
| Veritabanı | PostgreSQL (Supabase üzerinde) | Güçlü ilişkisel yapı, JSON desteği |
| Storage | Supabase Storage | **Kullanılmayacak** — kapak görselleri URL olarak saklanır |

### PWA
| Özellik | Teknoloji |
|---|---|
| Manifest | `next-pwa` veya manuel `manifest.json` |
| Service Worker | `next-pwa` (Workbox tabanlı) |
| Offline | Temel sayfalar cache'lenir, veri sayfaları network-first |

### Deploy
| Hedef | Platform |
|---|---|
| Hosting | **Vercel** (Next.js ile en uyumlu, free tier yeterli) |
| Domain | GoDaddy'den alınan domain → Vercel'e yönlendirilir |
| CI/CD | Vercel otomatik deploy (GitHub push ile) |

---

## Klasör Yapısı

```
arsiv/
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── icons/                 # PWA ikonları (72x72 → 512x512)
│   └── favicon.ico
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Auth route grubu (layout paylaşmaz)
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/       # Korumalı route grubu
│   │   │   ├── layout.tsx     # Sidebar + Topbar layout
│   │   │   ├── page.tsx       # Dashboard / Ana sayfa
│   │   │   ├── books/
│   │   │   ├── movies/
│   │   │   ├── series/
│   │   │   ├── anime/
│   │   │   ├── writings/
│   │   │   ├── quotes/
│   │   │   ├── goals/
│   │   │   ├── statistics/
│   │   │   └── timeline/
│   │   ├── api/               # API route'ları (gerekirse)
│   │   ├── globals.css        # CSS variables, base styles
│   │   └── layout.tsx         # Root layout (font, theme provider)
│   │
│   ├── components/
│   │   ├── ui/                # Temel UI bileşenleri (Button, Input, Modal, vb.)
│   │   ├── layout/            # Sidebar, Topbar, MobileNav
│   │   ├── books/             # Kitap kartı, form, filtre paneli
│   │   ├── movies/            # Film kartı, form, filtre paneli
│   │   ├── series/            # Dizi kartı, form, filtre paneli
│   │   ├── anime/             # Anime kartı, form, filtre paneli
│   │   ├── writings/          # Yazı kartı, editor, form
│   │   ├── quotes/            # Alıntı kartı, form
│   │   ├── statistics/        # Grafik bileşenleri
│   │   ├── timeline/          # Zaman çizelgesi bileşenleri
│   │   └── notifications/     # Toast / bildirim sistemi
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts      # Tarayıcı tarafı Supabase client
│   │   │   ├── server.ts      # Sunucu tarafı Supabase client
│   │   │   └── middleware.ts  # Auth middleware
│   │   ├── validations/       # Zod şemaları (modül başına)
│   │   └── utils.ts           # Yardımcı fonksiyonlar
│   │
│   ├── hooks/                 # Custom React hooks
│   │   ├── useBooks.ts
│   │   ├── useMovies.ts
│   │   └── ...
│   │
│   ├── stores/                # Zustand store'ları
│   │   ├── themeStore.ts      # Koyu/aydınlık tema
│   │   └── notificationStore.ts
│   │
│   └── types/                 # TypeScript tip tanımları
│       ├── database.ts        # Supabase'den generate edilen tipler
│       └── app.ts             # Uygulama tipleri
│
├── .env.local                 # Supabase URL + Anon Key
├── middleware.ts              # Next.js route koruması
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Mimari Kararlar

### 1. Görsel Depolama: URL Tabanlı
Kapak görselleri Supabase Storage'a yüklenmez. Kullanıcı bir URL girer (örn. Open Library, TMDB, IMDb poster URL'leri). Bu yaklaşım:
- Free tier storage kotasını korur
- Upload karmaşıklığını ortadan kaldırır
- Hızlı yüklenme sağlar

### 2. Sayfalama: 12 Öğe / Sayfa
Kitap, film, dizi, anime ve yazılar sayfalarında sayfa başına 12 öğe gösterilir. Supabase `range()` ile sunucu tarafı sayfalama yapılır.

### 3. Puanlama Sistemi: 0.5 Adımlı Sayısal
Yıldız sistemi yok. Puanlama `0.0` — `10.0` aralığında, `0.5` adımlı bir `<select>` veya özel dropdown ile yapılır. Değer tipi `numeric(3,1)` olarak veritabanında saklanır.

### 4. Tema Yönetimi: CSS Variables + Zustand
Tema tercihi `localStorage`'da saklanır. `<html>` elementine `data-theme="dark"` veya `data-theme="light"` attribute'u eklenerek CSS değişkenleri değişir. Zustand store tema state'ini tutar.

### 5. Bildirim Sistemi: Merkezi Toast
Her CRUD işlemi ve hata sonrası köşeden çıkan (sağ alt veya sağ üst) toast bildirimleri gösterilir. Tek bir `NotificationProvider` ve `useNotification` hook'u ile tüm uygulama bu sistemi kullanır.

### 6. Route Koruması: Middleware
`middleware.ts` dosyasında Supabase session kontrolü yapılır. Session yoksa `/login`'e yönlendirilir. Auth sayfalarına giriş yapılmışsa `/dashboard`'a yönlendirilir.

### 7. RLS (Row Level Security)
Tüm Supabase tablolarında RLS aktiftir. Her tabloda `user_id` kolonu bulunur ve politikalar yalnızca `auth.uid() = user_id` eşleşmesine izin verir. Kullanıcılar birbirinin verisine erişemez.

---

## Ortam Değişkenleri

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxx...
```

> ⚠️ `NEXT_PUBLIC_` prefix'i bu değişkenleri tarayıcıya açar. Anon key Supabase'in tasarımı gereği client-side kullanım için güvenlidir; RLS politikaları ek güvenlik katmanı sağlar.
