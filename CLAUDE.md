# Kişisel Arşiv Uygulaması

> *"Bir antika kitaplığın huzurunu dijital ortama taşıyan, koyu ve sıcak bir editorial his."*

## Proje Özeti

**Kişisel Arşiv Uygulaması**, kullanıcıların okudukları kitapları, izledikleri film/dizi/animeleri, yazdıkları blog yazılarını, favori alıntılarını ve yıllık hedeflerini tek bir kişisel arşivde toplayabildikleri, tamamen bireysel kullanıma yönelik bir web uygulamasıdır. Sosyal medya bileşeni yoktur; her kullanıcı yalnızca kendi verisini görür ve yönetir.

Uygulama, masaüstü tarayıcıların yanı sıra mobil cihazlarda **"Ana Ekrana Ekle"** özelliğiyle (PWA) yerel bir uygulama gibi çalışır.

---

## Temel Özellikler

| Modül | İşlevler |
|---|---|
| 📚 Kitaplar | Ekleme, düzenleme, silme, ilerleme takibi, puanlama |
| 🎬 Filmler | Ekleme, düzenleme, silme, durum takibi, puanlama |
| 📺 Diziler | Sezon/bölüm takibi, durum takibi, puanlama |
| 🌸 Animeler | Sezon/bölüm takibi, stüdyo bilgisi, puanlama |
| ✍️ Yazılar | Blog yazısı oluşturma, taslak/yayında durumu |
| 💬 Alıntılar | Arşivdeki içeriklerden alıntı kaydetme |
| 🎯 Hedefler | Yıllık okuma, izleme ve yazma hedefleri |
| 📊 İstatistikler | Grafikler, tür dağılımları, yıl özeti |
| 🗓️ Zaman Çizelgesi | Aylık bazda aktivite geçmişi |
| 🏠 Dashboard | Arşiv özeti ve son aktiviteler |

---

## Dokümantasyon Yapısı

```
docs/
├── README.md              ← Bu dosya — Genel bakış ve yönlendirme
├── ARCHITECTURE.md        ← Teknik stack, klasör yapısı, mimari kararlar
├── FEATURES.md            ← Tüm modüllerin detaylı özellik tanımları
├── DATABASE.md            ← Supabase şeması, tablolar, ilişkiler, RLS politikaları
├── UI-DESIGN.md           ← Tasarım sistemi, renk paleti, tipografi, bileşen kuralları
└── ROADMAP.md             ← Geliştirme fazları ve öncelik sırası
```

Her dosya bağımsız okunabilir ancak birbirini tamamlar:
- Geliştirmeye başlamadan önce → `ARCHITECTURE.md`
- Bir modülü kodlarken → `FEATURES.md` + `DATABASE.md`
- Bileşen/sayfa tasarlarken → `UI-DESIGN.md`
- Sprint planlaması için → `ROADMAP.md`

---

## Estetik Yön: Literary Noir

Uygulamanın görsel dili **"Literary Noir"** olarak tanımlanmıştır:

- **Değil:** Steril teknoloji, mor degradeler, köşeli beyaz kartlar, AI klişeleri
- **Evet:** Koyu ve sıcak editorial his, karakteri olan her detay, kasıtlı seçilmiş tipografi
- **Font felsefesi:** Inter/Roboto/Arial kesinlikle yok; serif + slab serif kombinasyonu
- **Renk felsefesi:** Mürekkep siyahı, kağıt bejleri, antika deri kahveleri, amber vurguları

---

## Hızlı Başlangıç (Claude Code için)

Bu dokümanları kullanmadan önce şu skill ve MCP'leri yükle:

```bash
npx claude-code-templates@latest --skill creative-design/frontend-design
npx claude-code-templates@latest --skill development/senior-frontend
npx claude-code-templates@latest --mcp database/supabase
npx claude-code-templates@latest --mcp devtools/context7
```

Ardından sırayla oku:
1. `ARCHITECTURE.md` → Teknik kararlar ve klasör yapısı
2. `DATABASE.md` → Supabase şemasını kur
3. `UI-DESIGN.md` → Tasarım tokenlarını oluştur
4. `FEATURES.md` → Modülleri kodla
5. `ROADMAP.md` → Fazlara göre ilerle
