# FEATURES.md — Özellik Tanımları

> Bu dosya: her modülün alanları, durumları, filtreleme/sıralama seçenekleri ve iş kurallarını kapsar.
> Bağlam: `ARCHITECTURE.md` → **`FEATURES.md`** ← `DATABASE.md`

---

## Genel Kurallar (Tüm Modüller)

- **Sayfalama:** Kitaplar, filmler, diziler, animeler ve yazılar sayfalarında sayfa başına **12 öğe** gösterilir.
- **Puanlama:** `0.0` — `10.0` aralığında, `0.5` adımlı dropdown. Kullanıcı manuel değer giremez.
- **Görsel:** Kapak görseli URL olarak girilir; boş bırakılırsa varsayılan placeholder gösterilir.
- **Bildirim:** Her ekleme, düzenleme, silme ve hata sonrası toast bildirimi tetiklenir.
- **Onay:** Silme işlemlerinde onay modal'ı çıkar.

---

## 1. Kimlik Doğrulama

### Kayıt (Register)
| Alan | Kural |
|---|---|
| E-posta | Geçerli format, benzersiz |
| Şifre | Min. 8 karakter, en az 1 büyük harf, 1 rakam |
| Şifre tekrar | Eşleşme kontrolü |

- Kayıt sonrası e-posta doğrulama Supabase üzerinden gönderilir.
- Doğrulanmamış hesaplar giriş yapamaz.

### Giriş (Login)
- E-posta + şifre ile giriş.
- Yanlış bilgide genel hata mesajı (güvenlik: hangi alanın yanlış olduğu belirtilmez).
- "Beni hatırla" seçeneği (session kalıcılığı).

---

## 2. Dashboard

Giriş yapan kullanıcıyı karşılayan özet ekranı.

**Gösterilecekler:**
- Bu yıl eklenen toplam: kitap / film / dizi / anime / yazı sayıları
- Aktif okumalar (şu an okunuyor / izleniyor)
- Son eklenen 5 içerik (tüm kategorilerden, tarih sıralı)
- Yıllık hedeflere genel bakış (ilerlemeler, yüzdeler)
- Haftalık aktivite özeti (son 7 gün)

---

## 3. Kitaplar

### Alanlar
| Alan | Tür | Zorunlu |
|---|---|---|
| Kitap Adı | Metin | ✅ |
| Yazar Adı | Metin | ✅ |
| Kapak Görseli URL | URL | ❌ |
| Tür | Çoklu seçim (listeden) | ❌ |
| Sayfa Sayısı | Tam sayı | ❌ |
| Puan | 0.0–10.0 (0.5 adımlı) | ❌ |
| Başlangıç Tarihi | Tarih | ❌ |
| Bitiş Tarihi | Tarih | ❌ |
| Durum | Enum | ✅ |
| Mevcut Sayfa | Tam sayı | ❌ |
| Notlar | Uzun metin | ❌ |

### Durum Seçenekleri
- `sırada` — Henüz okunmaya başlanmamış
- `okunuyor` — Aktif olarak okunuyor
- `okundu` — Tamamlandı

### İlerleme Takibi (Okunuyor Durumu)
- Kullanıcı "mevcut sayfa" alanını güncelleyebilir.
- Kart veya detay ekranında: `[mevcut sayfa] / [toplam sayfa]` ve yüzde progress bar gösterilir.
- Kalan sayfa sayısı hesaplanıp gösterilir.

### Tür Listesi (Kitap)
Roman, Bilim Kurgu, Fantezi, Tarih, Biyografi, Kişisel Gelişim, Felsefe, Psikoloji, Polisiye, Korku, Distopya, Klasik Edebiyat, Şiir, Deneme, Bilim, Ekonomi, Seyahat, Diğer

### Filtreleme (Sol Panel)
- Yazara göre (metin arama)
- Türe göre (çoklu checkbox)
- Duruma göre
- Puan aralığına göre (min–max slider)
- Tarihe göre (yıl seçimi)

### Sıralama (Üst Bar)
Başlığa göre A–Z / Z–A, Puana göre, Eklenme tarihine göre, Başlangıç tarihine göre, Sayfa sayısına göre

---

## 4. Filmler

### Alanlar
| Alan | Tür | Zorunlu |
|---|---|---|
| Film Adı | Metin | ✅ |
| Yönetmen | Metin | ❌ |
| Kapak Görseli URL | URL | ❌ |
| Tür | Çoklu seçim (listeden) | ❌ |
| Çıkış Yılı | Tam sayı | ❌ |
| Süre (dakika) | Tam sayı | ❌ |
| İzleme Tarihi | Tarih | ❌ |
| Puan | 0.0–10.0 (0.5 adımlı) | ❌ |
| Durum | Enum | ✅ |
| Notlar | Uzun metin | ❌ |

### Durum Seçenekleri
- `sırada` — Henüz izlenmemiş
- `izlendi` — İzlendi

### Tür Listesi (Film)
Aksiyon, Macera, Animasyon, Biyografi, Belgesel, Dram, Fantezi, Gerilim, Komedi, Korku, Müzikal, Polisiye, Romantik, Bilim Kurgu, Spor, Savaş, Western, Suç, Tarih, Aile, Diğer

### Filtreleme
- Yönetmene göre (metin arama)
- Türe göre (çoklu checkbox)
- Duruma göre
- Puan aralığına göre
- Çıkış yılına göre (aralık)
- İzleme tarihine göre (yıl)

### Sıralama
Başlığa göre, Puana göre, Eklenme tarihine göre, İzleme tarihine göre, Çıkış yılına göre, Süreye göre

---

## 5. Diziler

### Alanlar
| Alan | Tür | Zorunlu |
|---|---|---|
| Dizi Adı | Metin | ✅ |
| Senarist / Yönetmen | Metin | ❌ |
| Kapak Görseli URL | URL | ❌ |
| Tür | Çoklu seçim (listeden) | ❌ |
| Çıkış Yılı | Tam sayı | ❌ |
| Toplam Sezon Sayısı | Tam sayı | ❌ |
| Mevcut Sezon | Tam sayı | ❌ |
| Mevcut Bölüm | Tam sayı | ❌ |
| Başlangıç Tarihi | Tarih | ❌ |
| Bitiş Tarihi | Tarih | ❌ |
| Puan | 0.0–10.0 (0.5 adımlı) | ❌ |
| Durum | Enum | ✅ |
| Kapak Görseli URL | URL | ❌ |
| Notlar | Uzun metin | ❌ |

### Durum Seçenekleri
- `sırada`
- `izleniyor`
- `izlendi`

### İlerleme Takibi
Kart/detay ekranında: `S[sezon] B[bölüm]` formatında gösterim (örn. S2 B7).

### Tür Listesi
Aksiyon, Dram, Komedi, Gerilim, Korku, Polisiye, Bilim Kurgu, Fantezi, Romantik, Animasyon, Belgesel, Suç, Tarih, Aile, Gençlik, Diğer

### Filtreleme
Senarist/yönetmene göre, Türe göre, Duruma göre, Puan aralığına göre, Çıkış yılına göre

### Sıralama
Başlığa göre, Puana göre, Eklenme tarihine göre, Çıkış yılına göre, Başlangıç tarihine göre

---

## 6. Animeler

Dizilerle büyük ölçüde aynı yapıyı paylaşır. Farklar:

| Alan | Dizi | Anime |
|---|---|---|
| Yaratıcı | Senarist / Yönetmen | Stüdyo |

### Tür Listesi (Anime)
Shonen, Shojo, Seinen, Josei, Isekai, Mecha, Slice of Life, Aksiyon, Fantezi, Romantik, Korku, Psikolojik, Spor, Müzik, Tarih, Komedi, Bilim Kurgu, Diğer

---

## 7. Yazılar

### Alanlar
| Alan | Tür | Zorunlu |
|---|---|---|
| Başlık | Metin | ✅ |
| Kategori | Listeden seçim | ❌ |
| Kapak Görseli URL | URL | ❌ |
| İçerik | Zengin metin (Markdown destekli) | ✅ |
| Durum | Enum | ✅ |
| Oluşturma Tarihi | Otomatik | — |
| Son Güncelleme | Otomatik | — |

### Durum Seçenekleri
- `taslak` — Yayınlanmamış, düzenleniyor
- `yayında` — Tamamlanmış

### Kategori Listesi
Kişisel, Film & Dizi, Kitap, Müzik, Teknoloji, Felsefe, Seyahat, Gezi, Günlük, Diğer

### Özellikler
- Markdown editörü (önizleme modu ile)
- Taslak olarak kaydet butonu
- Yayında durumdaki yazılar için tahmini okuma süresi gösterimi (`kelime sayısı / 200` dk)

### Filtreleme
- Kategoriye göre
- Duruma göre
- Tarihe göre (yıl/ay)

### Sıralama
Başlığa göre, Oluşturma tarihine göre, Güncelleme tarihine göre, Okuma süresine göre

---

## 8. Alıntılar

### Alanlar
| Alan | Tür | Zorunlu |
|---|---|---|
| Kaynak Türü | kitap / film / dizi / anime | ✅ |
| Kaynak | Arşivdeki içeriklerden seçim | ✅ |
| Alıntı Metni | Uzun metin | ✅ |
| Sayfa / Zaman | Metin (opsiyonel referans) | ❌ |
| Eklenme Tarihi | Otomatik | — |

### İş Kuralları
- Kaynak, kullanıcının kendi arşivindeki kayıtlardan seçilir (serbest metin değil).
- Kaynak türü seçildikten sonra ilgili tablo filtrelenerek dropdown dolar.
- Alıntı kartlarında kaynak adı ve türü gösterilir.

### Filtreleme
- Kaynak türüne göre (kitap/film/dizi/anime)
- Kaynağa göre (arama)

---

## 9. Hedefler

Her yıl için ayrı hedef seti oluşturulabilir.

### Hedef Türleri
| Hedef | Ölçüm Birimi |
|---|---|
| Yıllık okuma hedefi | Kitap sayısı |
| Yıllık film izleme hedefi | Film sayısı |
| Yıllık dizi izleme hedefi | Dizi sayısı |
| Yıllık anime izleme hedefi | Anime sayısı |
| Yıllık yazı yazma hedefi | Yazı sayısı |

### İş Kuralları
- Her yıl için tek bir hedef seti vardır.
- İlerleme otomatik hesaplanır (o yıl tamamlanan kayıtlar sayılır).
- Hedef sayfası ve İstatistikler sayfasında gösterilir.
- Hedef `0` bırakılırsa o kategori gösterilmez.

---

## 10. İstatistikler

### Grafikler
| Grafik | Tür |
|---|---|
| Aylık aktivite dağılımı (kitap/film/dizi/anime/yazı) | Çubuk grafik (yığılmış) |
| Kitap türü dağılımı | Pasta / Halka grafik |
| Film türü dağılımı | Pasta / Halka grafik |
| Dizi türü dağılımı | Pasta / Halka grafik |
| Anime türü dağılımı | Pasta / Halka grafik |
| Puan dağılımı (kitap/film/dizi/anime için ayrı) | Histogram |
| Yıllara göre toplam içerik (2026'dan itibaren) | Çizgi grafik |
| Yıllık hedef ilerlemeleri | Radial / Progress bar |
| En aktif aylar | Isı haritası veya çubuk grafik |

### Yıl Seçimi
Sayfanın üstünde yıl seçici bulunur (2026'dan güncel yıla kadar). Seçilen yıla göre tüm grafikler güncellenir.

---

## 11. Zaman Çizelgesi

- Yıl ve ay bazında filtreleme yapılabilir.
- Seçilen yıldaki her ay için o ay eklenen/tamamlanan içerikler gösterilir.
- Her giriş: küçük kart (kapak görseli + ad + kategori ikonu) olarak görüntülenir.
- Aylık başlıklar altında kronolojik sıra.

---

## 12. Bildirim Sistemi

| Durum | Mesaj Örneği | Renk |
|---|---|---|
| Başarılı ekleme | "Kitap başarıyla eklendi." | Yeşil / Amber |
| Başarılı düzenleme | "Değişiklikler kaydedildi." | Yeşil / Amber |
| Başarılı silme | "Kayıt silindi." | Nötr |
| Hata | "Bir hata oluştu. Lütfen tekrar deneyin." | Kırmızı |
| Doğrulama hatası | "Lütfen zorunlu alanları doldurun." | Sarı |

- Bildirimler sağ üst köşeden çıkar.
- Otomatik 4 saniye sonra kaybolur.
- Birden fazla bildirim yığılabilir.
- Kullanıcı manuel kapatabilir.
