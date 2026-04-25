# ROADMAP.md — Geliştirme Yol Haritası

> Bu dosya: geliştirme fazlarını, öncelik sırasını ve tamamlanma kriterlerini kapsar.
> Bağlam: `CLAUDE.md` → **`ROADMAP.md`** (diğer tüm dosyalar bu planı destekler)

---

## Genel Prensipler

- Her faz, bir öncekini tamamlanmış varsayar.
- Her modül: **veri katmanı → bileşenler → sayfa → test** sırası izlenir.
- Responsive tasarım ve koyu/aydınlık tema her modülde **birlikte** geliştirilir, sonraya bırakılmaz.
- Toast bildirimleri Faz 1'de kurulur; diğer modüller bunu kullanır.

---

## FAZ 0 — Proje Kurulumu

**Amaç:** Geliştirme ortamını, temel konfigürasyonu ve ortak altyapıyı hazırlamak.

### Görevler
- [x] Next.js 14 projesi oluştur (TypeScript, App Router, Tailwind CSS)
- [x] `ARCHITECTURE.md`'de belirtilen klasör yapısını oluştur
- [x] Supabase projesi kur; `.env.local` ayarla
- [x] `UI-DESIGN.md` renk paletini `globals.css`'e CSS değişkenleri olarak ekle
- [x] Font'ları (`Playfair Display`, `Lora`, `JetBrains Mono`) kur
- [x] Tailwind'i CSS değişkenleriyle entegre et
- [x] Tema sistemi: `data-theme` attribute + Zustand store + `localStorage` kalıcılığı
- [x] `DATABASE.md`'deki tüm SQL'i Supabase'e uygula (tablolar, enum'lar, trigger'lar, RLS)
- [x] Supabase CLI ile TypeScript tip dosyası üret
- [x] `next-pwa` kur; `manifest.json` ve ikonları oluştur
- [x] Merkezi bildirim (Toast) sistemi kur: `NotificationProvider` + `useNotification` hook
- [x] Merkezi hata yönetimi: `try/catch` wrapper utility

**Tamamlanma Kriteri:** Boş bir Next.js sayfası Supabase'e bağlanıyor, tema değişiyor, toast tetiklenebiliyor.

---

## FAZ 1 — Kimlik Doğrulama

**Amaç:** Kullanıcı kayıt, giriş ve oturum yönetimini tamamlamak.

### Görevler
- [x] `/register` sayfası: form, Zod validasyonu, Supabase Auth entegrasyonu
- [x] `/login` sayfası: form, hata yönetimi, "beni hatırla"
- [x] Şifre gücü göstergesi (register)
- [x] E-posta doğrulama akışı
- [x] `middleware.ts` route koruması: oturumu olmayan → `/login`
- [x] Auth sayfaları layout'u (Literary Noir temalı, logo/slogan)
- [x] `profiles` tablosuna otomatik kayıt (Supabase trigger)
- [x] Çıkış yapma (logout)

**Tamamlanma Kriteri:** Kullanıcı kayıt olabiliyor, giriş yapabiliyor, korumalı sayfalara erişim çalışıyor.

---

## FAZ 2 — Dashboard ve Ana Layout

**Amaç:** Giriş yapan kullanıcıyı karşılayan iskelet ve özet ekranı.

### Görevler
- [x] `(dashboard)/layout.tsx`: Sidebar + içerik alanı
- [x] Sidebar: logo, navigasyon linkleri, tema toggle, kullanıcı bilgisi, çıkış
- [x] Mobil navigasyon: bottom nav bar
- [x] Dashboard sayfası: özet kartları (toplam kitap/film/dizi/anime/yazı)
- [x] Dashboard: son eklenen 5 içerik listesi
- [x] Dashboard: aktif okumalar/izlemeler
- [x] Dashboard: yıllık hedef önizlemesi (hedefler kurulmadıysa davet banner'ı)
- [x] Sayfa başlığı bileşeni (Playfair Display, dekoratif çizgi)

**Tamamlanma Kriteri:** Giriş sonrası dashboard görünüyor, sidebar navigasyon çalışıyor.

---

## FAZ 3 — Kitaplar Modülü

**Amaç:** Kitap CRUD, ilerleme takibi ve filtreleme/sıralama.

### Görevler
- [x] `useBooks` hook: TanStack Query ile veri çekme, mutation'lar
- [x] Kitap listesi sayfası: grid görünümü, pagination (12/sayfa)
- [x] Kitap kartı bileşeni: kapak, başlık, yazar, durum, puan, progress bar
- [x] Filtreleme paneli (sol): tür, durum, puan aralığı, yazar
- [x] Sıralama bar'ı (üst)
- [x] Kitap ekleme modal/sayfası: form, tüm alanlar, Zod validasyonu
- [x] Kitap düzenleme modal/sayfası
- [x] Kitap silme: onay modal'ı
- [x] Mevcut sayfa güncelleme: hızlı düzenleme (kart üzerinde)
- [x] İlerleme takibi: kalan sayfa, yüzde progress bar
- [x] Boş durum (empty state): hiç kitap yokken gösterilen özel tasarım

**Tamamlanma Kriteri:** Kitap eklenebiliyor, listelenebiliyor, düzenlenebiliyor, silinebiliyor; filtreler çalışıyor.

---

## FAZ 4 — Filmler ve Diziler Modülü

**Amaç:** Film ve dizi CRUD, filtreleme/sıralama.

### Görevler

**Filmler:**
- [x] `useMovies` hook
- [x] Film listesi, kart, filtreleme, sıralama
- [x] Film ekleme/düzenleme/silme

**Diziler:**
- [x] `useSeries` hook
- [x] Dizi listesi, kart (S[x] B[y] göstergesi dahil), filtreleme, sıralama
- [x] Dizi ekleme/düzenleme/silme

**Tamamlanma Kriteri:** Film ve dizi modülleri kitap modülüyle eşdeğer işlevsellikte.

---

## FAZ 5 — Animeler Modülü

**Amaç:** Anime CRUD — dizi modülünü temel alır, stüdyo alanı farkıyla.

### Görevler
- [x] `useAnime` hook
- [x] Anime listesi, kart, filtreleme, sıralama
- [x] Anime ekleme/düzenleme/silme

**Tamamlanma Kriteri:** Anime modülü tamamlandı.

---

## FAZ 6 — Yazılar Modülü

**Amaç:** Blog yazısı oluşturma, Markdown desteği, taslak/yayında yönetimi.

### Görevler
- [x] `useWritings` hook
- [x] Yazı listesi sayfası: grid (2 sütun), filtreleme, sıralama
- [x] Yazı kartı: kapak, başlık, kategori, durum, okuma süresi
- [x] Markdown editörü: yazma + önizleme sekmeleri
- [x] Yazı ekleme/düzenleme/silme
- [x] Taslak kaydetme (otomatik veya manuel)
- [x] Tahmini okuma süresi hesaplama
- [x] Yazı okuma görünümü (yayında durumu için)

**Tamamlanma Kriteri:** Yazı oluşturulabiliyor, Markdown render ediliyor, taslak/yayında durumu çalışıyor.

---

## FAZ 7 — Alıntılar Modülü

**Amaç:** Arşivdeki içeriklerden alıntı kaydetme ve görüntüleme.

### Görevler
- [x] `useQuotes` hook
- [x] Alıntı listesi sayfası
- [x] Alıntı kartı tasarımı (tırnak işareti, kaynak adı, tür ikonu)
- [x] Alıntı ekleme: kaynak türü seç → kaynak seç (dropdown) → alıntıyı gir
- [x] Alıntı düzenleme/silme
- [x] Filtreleme: kaynak türüne, kaynağa göre

**Tamamlanma Kriteri:** Alıntı eklenebiliyor, kaynak arşivden seçilebiliyor, listelenebiliyor.

---

## FAZ 8 — Hedefler Modülü

**Amaç:** Yıllık hedef belirleme ve ilerleme takibi.

### Görevler
- [x] `useGoals` hook
- [x] Hedefler sayfası: yıl seçimi, 5 kategori için hedef girişi
- [x] Her kategori için ilerleme hesaplama (o yıl tamamlanan kayıt sayısı)
- [x] Görsel ilerleme göstergeleri (progress bar, yüzde, kalan)
- [x] Hedef oluşturma / güncelleme formu
- [x] Dashboard entegrasyonu

**Tamamlanma Kriteri:** Hedefler belirlenebiliyor, ilerleme otomatik hesaplanıyor.

---

## FAZ 9 — İstatistikler Modülü

**Amaç:** Veri görselleştirme ve yıllık özet.

### Görevler
- [x] Yıl seçici bileşeni (2025'ten güncel yıla)
- [x] Aylık aktivite çubuk grafiği (Recharts — yığılmış)
- [x] Kitap/film/dizi/anime tür dağılımı pasta grafikleri
- [x] Puan dağılımı histogramları
- [x] Yıllara göre toplam içerik çizgi grafiği
- [x] Yıllık hedef progress grafikleri
- [x] Özet kartları (toplam tamamlanan, ort. puanlar, en aktif ay, en popüler tür)
- [x] Supabase sorgu optimizasyonu (staleTime cache)

**Tamamlanma Kriteri:** Tüm grafikler seçilen yıla göre güncelleniyor.

---

## FAZ 10 — Zaman Çizelgesi

**Amaç:** Kronolojik içerik görünümü.

### Görevler
- [x] Yıl/ay filtreleme
- [x] Aylık gruplama mantığı
- [x] Zaman çizelgesi kartları (küçük, kapak + ad + kategori ikonu)
- [x] Görsel ayırıcılar (ay başlıkları + dikey çizgi)
- [x] Tüm kategorileri birlikte gösterme

**Tamamlanma Kriteri:** Seçilen yıl/ay için içerikler kronolojik olarak listeleniyor.

---

## FAZ 10.5 — Koleksiyonlar Modülü

**Amaç:** Kullanıcının kendi içeriklerini isimlendirilmiş koleksiyonlara gruplandırması.

### Görevler
- [x] Supabase migrasyonu: `collections` + `collection_items` tabloları, RLS politikaları, index'ler
- [x] `useCollections` hook: koleksiyon CRUD + öğe yönetimi (9 fonksiyon)
- [x] `CollectionCard` bileşeni: mozaik kapak grid'i (1–6 görsel), tür bazlı sayaçlar
- [x] `CollectionFormModal`: oluşturma / düzenleme modal'ı
- [x] `AddToCollectionModal`: sekmeli öğe seçici, çoklu seçim, arama, "eklendi" durumu
- [x] `CollectionItemCard`: öğe kartı, tür rozeti, kaldırma butonu
- [x] `/collections` listesi sayfası: grid düzeni, boş durum, yükleme skeleton
- [x] `/collections/[id]` detay sayfası: filtre sekmeleri, öğe yönetimi, silme onayı
- [x] Sidebar ve MobileNav entegrasyonu
- [x] Tüm metinler Türkçe

**Tamamlanma Kriteri:** Koleksiyon oluşturulabiliyor, içerik eklenebiliyor/çıkarılabiliyor, mobil uyumlu.

---

## FAZ 11 — Cilalama ve Yayına Hazırlık

**Amaç:** Kalite, performans ve deploy.

### Görevler
- [x] Tüm sayfalar için responsive kontrol (mobil/tablet/masaüstü)
- [x] PWA altyapısı: SVG ikonlar oluşturuldu, `manifest.json` düzeltildi, `sw.js` service worker + `ServiceWorkerRegister` bileşeni eklendi
- [x] PWA son testi: "Ana Ekrana Ekle" akışı, offline davranış, Lighthouse PWA skoru
- [x] Lighthouse performans denetimi (hedef: 90+)
- [x] Yükleme skeleton'ları (loading states)
- [x] Error boundary'ler (error.tsx, global-error.tsx, not-found.tsx)
- [x] Empty state'lerin gözden geçirilmesi
- [x] Erişilebilirlik: `aria-label`, klavye navigasyonu, renk kontrastı
- [x] SEO: `meta` etiketleri (root + modül başı layout metadata, OpenGraph, Twitter)
- [x] Vercel'e deploy — https://kisisel-arsiv.vercel.app
- [ ] ~~GoDaddy domain → Vercel DNS yönlendirmesi~~ (iptal — domain alınmadı)
- [x] Üretim ortamında smoke test — giriş + kitap ekleme doğrulandı

**Tamamlanma Kriteri:** Uygulama canlıda, PWA çalışıyor, domain aktif.

---

## Özet Tablo

| Faz | Konu | Öncelik |
|---|---|---|
| 0 | Proje kurulumu | 🔴 Kritik |
| 1 | Kimlik doğrulama | 🔴 Kritik |
| 2 | Dashboard + Layout | 🔴 Kritik |
| 3 | Kitaplar | 🟠 Yüksek |
| 4 | Filmler + Diziler | 🟠 Yüksek |
| 5 | Animeler | 🟡 Orta |
| 6 | Yazılar | 🟡 Orta |
| 7 | Alıntılar | 🟡 Orta |
| 8 | Hedefler | 🟡 Orta |
| 9 | İstatistikler | 🟢 Normal |
| 10 | Zaman Çizelgesi | 🟢 Normal |
| 10.5 | Koleksiyonlar | 🟡 Orta |
| 11 | Cilalama + Deploy | 🔴 Kritik (son) |
