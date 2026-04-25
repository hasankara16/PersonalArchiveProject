# UI-DESIGN.md — Tasarım Sistemi

> Bu dosya: renk paleti, tipografi, bileşen kuralları, tema sistemi ve tasarım felsefesini kapsar.
> Bağlam: Tüm sayfa ve bileşenler bu dosyayı referans alır.

---

## Tasarım Felsefesi: Literary Noir

Arkiv'in görsel dili **"Literary Noir"** olarak tanımlanmıştır. Bu dil şu ilkelere dayanır:

- **Sıcaklık:** Soğuk teknoloji estetiğinden uzak; mürekkep, kağıt, deri dokuları
- **Kasıt:** Her piksel bir nedene sahip; dekoratif öğeler minimum
- **Karakter:** Her sayfa uygulamaya özgü bir his taşır; şablon görünümü yoktur
- **Okunabilirlik:** Tipografi öne çıkar; içerik en önemli varlıktır

### Kesinlikle Kaçınılacaklar
- Inter, Roboto, Arial, Helvetica (aşındırılmış sistem fontları)
- Mor, mavi veya pembe degradeler
- Köşeli, yoğun gölgeli beyaz kartlar
- Her yerde aynı görünen kart grid'leri
- Fazla dolgu ve boşlukla şişirilmiş "modern" tasarım klişeleri

---

## Renk Paleti

### Koyu Tema (Varsayılan)

```css
:root[data-theme="dark"] {
  /* Arkaplanlar */
  --bg-base:        #0F0E0C;   /* Mürekkep siyahı — ana arkaplan */
  --bg-surface:     #1A1814;   /* Hafif sıcak koyu — kart/panel arkaplanı */
  --bg-elevated:    #242018;   /* Yükseltilmiş yüzey — modal, dropdown */
  --bg-subtle:      #2E2A24;   /* Hover state, ayırıcı */

  /* Metin */
  --text-primary:   #F0EBE1;   /* Kağıt beyazı — ana metin */
  --text-secondary: #A89880;   /* Soluk kahve — ikincil metin */
  --text-muted:     #6B5F52;   /* Çok soluk — placeholder, meta */
  --text-inverse:   #0F0E0C;   /* Koyu arkaplan üzerine */

  /* Vurgu */
  --accent-primary: #C8922A;   /* Antika altın / amber */
  --accent-hover:   #E0A832;   /* Hover için daha parlak amber */
  --accent-subtle:  #2A200A;   /* Amber'in çok soluk arkaplan versiyonu */

  /* Sınır */
  --border-default: #2E2A24;
  --border-subtle:  #1F1C17;
  --border-accent:  #C8922A;

  /* Durum */
  --status-success: #6B8F5E;   /* Eski yeşil */
  --status-error:   #8F4A3A;   /* Koyu kırmızı */
  --status-warning: #8F7A2A;   /* Hardal sarısı */
  --status-info:    #3A5A8F;   /* Koyu mavi */
}
```

### Aydınlık Tema

```css
:root[data-theme="light"] {
  /* Arkaplanlar */
  --bg-base:        #F5F0E8;   /* Antik kağıt */
  --bg-surface:     #EEEADF;   /* Hafif krem — kart/panel */
  --bg-elevated:    #E8E2D6;   /* Yükseltilmiş yüzey */
  --bg-subtle:      #DDD8CC;   /* Hover state */

  /* Metin */
  --text-primary:   #1A1510;   /* Koyu mürekkep */
  --text-secondary: #5A4A38;   /* Kahve — ikincil metin */
  --text-muted:     #8A7A68;   /* Çok soluk */
  --text-inverse:   #F5F0E8;

  /* Vurgu */
  --accent-primary: #A06E18;   /* Koyu amber */
  --accent-hover:   #8A5C10;
  --accent-subtle:  #F0E4C8;

  /* Sınır */
  --border-default: #CCC5B5;
  --border-subtle:  #DDD8CC;
  --border-accent:  #A06E18;

  /* Durum */
  --status-success: #3D6B30;
  --status-error:   #8B2E20;
  --status-warning: #7A6010;
  --status-info:    #1A3A6B;
}
```

---

## Tipografi

### Font Seçimi

```css
/* Başlık fontu — Slab Serif, editorial his */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');

/* Gövde fontu — Okunabilir, biraz karakterli */
@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap');

/* Mono — Kod, tarih, meta bilgiler */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap');
```

```css
:root {
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body:    'Lora', 'Times New Roman', serif;
  --font-mono:    'JetBrains Mono', 'Courier New', monospace;
}
```

### Tipografik Hiyerarşi

```css
/* Sayfa başlıkları */
h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 700; }
h2 { font-family: var(--font-display); font-size: 1.5rem; font-weight: 600; }
h3 { font-family: var(--font-display); font-size: 1.25rem; font-weight: 600; }

/* Gövde */
body { font-family: var(--font-body); font-size: 1rem; line-height: 1.7; }

/* Meta, etiket */
.meta { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.08em; }
```

---

## Layout

### Kenar Çubuğu (Sidebar)
- Masaüstünde kalıcı sol kenar çubuğu, genişlik: `240px`
- Mobilde: alt navigasyon çubuğu (bottom nav) veya hamburger menü
- Navigasyon öğeleri: ikon + etiket, aktif öğe amber vurgusuyla

### İçerik Alanı
- Maks. genişlik: `1280px`, ortalanmış
- Kenar boşlukları: `24px` (mobil), `40px` (masaüstü)

### Kart Grid
- Kitap, film, dizi, anime: `3 sütun` (masaüstü) / `2 sütun` (tablet) / `1 sütun` (mobil)
- Yazılar: `2 sütun` (masaüstü) / `1 sütun` (mobil)
- Alıntılar: masonry veya tek sütun

---

## Bileşen Kuralları

### Kartlar
- Hafif koyu sınır (`--border-default`), `border-radius: 4px` (az yuvarlak, köşeli his)
- Hover'da `--bg-subtle` arkaplan + amber sol sınır çizgisi (`border-left: 2px solid var(--accent-primary)`)
- Gölge minimal — `box-shadow: 0 2px 8px rgba(0,0,0,0.3)` (koyu tema)
- Kapak görseli `aspect-ratio: 2/3` (kitap/film/dizi/anime için)

### Butonlar

```
Birincil (Primary):   --accent-primary arkaplan, --text-inverse metin
İkincil (Secondary):  şeffaf arkaplan, --border-default sınır, --text-primary metin
Tehlike (Danger):     --status-error arkaplan
Ghost:                sadece metin, hover'da --bg-subtle
```

- `border-radius: 2px` (neredeyse köşeli)
- Büyük harf yok; sentence case

### Form Elemanları
- `border-radius: 2px`
- `--bg-elevated` arkaplan, `--border-default` sınır
- Focus'ta: `--border-accent` sınır, `--accent-subtle` arkaplan
- Hata: `--status-error` sınır + alt mesaj

### Modal / Dialog
- Arkaplan overlay: `rgba(0,0,0,0.7)`
- Modal: `--bg-elevated`, max-genişlik `560px`
- Başlık: `--font-display`
- Kapatma: ESC tuşu + tıklama + X butonu

### Progress Bar (Kitap İlerlemesi)
- İnce çizgi (`height: 4px`), `--bg-subtle` arkaplan, `--accent-primary` dolgu
- Yüzde etiketi sağ hizalı, `--font-mono`

### Toast Bildirimleri
- Konum: sağ üst köşe, `16px` kenar boşluğu
- Genişlik: `320px`
- Animasyon: sağdan süzülme (slide-in) — 300ms ease-out
- Kaybolma: 4 saniye sonra (fade-out) veya manuel kapatma
- Yığılma: birden fazla toast alt alta eklenir

---

## İkonografi

Lucide React ikonları kullanılır. Tutarlılık için modüle özel ikonlar:

| Modül | İkon |
|---|---|
| Kitaplar | `BookOpen` |
| Filmler | `Film` |
| Diziler | `Tv` |
| Animeler | `Sparkles` |
| Yazılar | `PenLine` |
| Alıntılar | `Quote` |
| Hedefler | `Target` |
| İstatistikler | `BarChart3` |
| Zaman Çizelgesi | `CalendarDays` |
| Dashboard | `LayoutDashboard` |

---

## PWA (Progressive Web App)

### `manifest.json`
```json
{
  "name": "Arkiv",
  "short_name": "Arkiv",
  "description": "Kişisel kültürel arşiviniz",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0F0E0C",
  "theme_color": "#C8922A",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Mobil Uyum
- Tüm etkileşim alanları min. `44px × 44px` (dokunma hedefi)
- Alt navigasyon çubuğu: en fazla 5 öğe
- Swipe hareketleri: kartlarda sağa/sola kaydırma ile hızlı aksiyon (opsiyonel)

---

## Animasyon Kuralları

- **Süre:** 150ms (micro), 300ms (geçiş), 500ms (sayfa)
- **Easing:** `ease-out` genel; `ease-in-out` sayfa geçişleri
- **Hiçbir zaman:** Sürekli dönen, atlayan veya dikkat dağıtan animasyonlar
- **Tercih:** `prefers-reduced-motion` medya sorgusuna uyum (`motion-safe:` Tailwind prefix'i)
