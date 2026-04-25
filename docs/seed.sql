-- =============================================
-- Arkiv — Örnek Veri (Seed Data)
-- =============================================
-- Supabase SQL Editor'da çalıştırın.
-- Service role olarak çalışır, RLS bypass edilir.
-- Önce Arkiv uygulamasına kayıt olmuş olmanız gerekir.
-- =============================================

DO $$
DECLARE
  v_user_id        UUID;

  -- Kitap ID'leri (alıntılar için)
  v_book_suc       UUID;
  v_book_1984      UUID;
  v_book_dune      UUID;
  v_book_seker     UUID;
  v_book_siddartha UUID;
  v_book_fareler   UUID;
  v_book_prens     UUID;

  -- Film ID'leri
  v_movie_inception    UUID;
  v_movie_interstellar UUID;
  v_movie_parasite     UUID;
  v_movie_her          UUID;

  -- Dizi ID'leri
  v_series_bb     UUID;
  v_series_dark   UUID;

  -- Anime ID'leri
  v_anime_fmab    UUID;

BEGIN

  -- =============================================
  -- 0. Kullanıcı ID'sini al
  -- =============================================
  SELECT id INTO v_user_id FROM auth.users ORDER BY created_at LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Kullanıcı bulunamadı. Önce uygulamaya kayıt olun.';
  END IF;

  RAISE NOTICE 'Kullanıcı: %', v_user_id;

  -- =============================================
  -- 1. KİTAPLAR
  -- =============================================

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Suç ve Ceza', 'Fyodor Dostoyevski', ARRAY['Roman', 'Psikoloji', 'Klasik Edebiyat'], 671, 671, 9.5, 'okundu', '2026-01-05', '2026-01-28', 'Raskolnikov''un iç dünyası başlı başına bir şaheser. Psikolojik derinliği eşsiz.')
  RETURNING id INTO v_book_suc;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, '1984', 'George Orwell', ARRAY['Distopya', 'Bilim Kurgu', 'Klasik Edebiyat'], 352, 352, 9.0, 'okundu', '2026-02-01', '2026-02-14', 'Büyük Birader sizi izliyor. Orwell''ın öngörüleri bugün hâlâ ürkütücü.')
  RETURNING id INTO v_book_1984;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Dune', 'Frank Herbert', ARRAY['Bilim Kurgu', 'Fantezi'], 688, 320, NULL, 'okunuyor', '2026-03-10', NULL, 'Arrakis''in kum solucanları ve baharat siyaseti. Yavaş başlıyor ama sürüklüyor.')
  RETURNING id INTO v_book_dune;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Şeker Portakalı', 'José Mauro de Vasconcelos', ARRAY['Roman', 'Klasik Edebiyat'], 199, 199, 9.0, 'okundu', '2025-11-20', '2025-11-24', 'Zeze''nin masumiyeti ve hayatın acımasızlığı. Ağlatıcı bir başyapıt.')
  RETURNING id INTO v_book_seker;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at)
  VALUES (v_user_id, 'Siddhartha', 'Hermann Hesse', ARRAY['Roman', 'Felsefe'], 176, 0, NULL, 'sirda', NULL, NULL)
  RETURNING id INTO v_book_siddartha;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Fareler ve İnsanlar', 'John Steinbeck', ARRAY['Roman', 'Klasik Edebiyat'], 112, 112, 8.5, 'okundu', '2025-12-05', '2025-12-07', 'George ve Lennie''nin umudu ve sonu. Kısa ama çok ağır.')
  RETURNING id INTO v_book_fareler;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Küçük Prens', 'Antoine de Saint-Exupéry', ARRAY['Roman', 'Fantezi', 'Felsefe'], 96, 96, 9.0, 'okundu', '2025-10-15', '2025-10-15', 'Çocuklar için yazılmış gibi görünüp yetişkinlere hitap eden nadir eserlerden.')
  RETURNING id INTO v_book_prens;

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at)
  VALUES (v_user_id, 'Beyaz Geceler', 'Fyodor Dostoyevski', ARRAY['Roman', 'Klasik Edebiyat'], 128, 0, NULL, 'sirda', NULL, NULL);

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Simyacı', 'Paulo Coelho', ARRAY['Roman', 'Felsefe'], 177, 177, 7.5, 'okundu', '2025-09-01', '2025-09-03', 'Kişisel efsane kavramı güzel ama biraz tekrar ediyor.');

  INSERT INTO books (user_id, title, author, genres, page_count, current_page, rating, status, started_at, finished_at)
  VALUES (v_user_id, 'Olasılıksız', 'Adam Fawer', ARRAY['Polisiye', 'Gerilim', 'Bilim Kurgu'], 384, 0, NULL, 'sirda', NULL, NULL);

  -- =============================================
  -- 2. FİLMLER
  -- =============================================

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Inception', 'Christopher Nolan', ARRAY['Bilim Kurgu', 'Aksiyon', 'Gerilim'], 2010, 148, '2026-01-15', 9.0, 'izlendi', 'Rüya içinde rüya konsepti muhteşem. Zimmer''ın müziği o sahneyle birleşince...')
  RETURNING id INTO v_movie_inception;

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Interstellar', 'Christopher Nolan', ARRAY['Bilim Kurgu', 'Dram'], 2014, 169, '2026-02-20', 9.5, 'izlendi', 'Beşinci boyut sahnesi ve Hans Zimmer. Uzay sahneleri nefes kesici.')
  RETURNING id INTO v_movie_interstellar;

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Parasite', 'Bong Joon-ho', ARRAY['Gerilim', 'Dram', 'Komedi', 'Suç'], 2019, 132, '2026-03-05', 9.5, 'izlendi', 'Sınıf çatışmasını bu kadar sinematik anlatan az film var. Finalden sonra uzun süre kendime gelemedim.')
  RETURNING id INTO v_movie_parasite;

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Her', 'Spike Jonze', ARRAY['Romantik', 'Bilim Kurgu', 'Dram'], 2013, 126, '2025-12-28', 8.5, 'izlendi', 'Joaquin Phoenix o kadar inandırıcı ki yapay zeka ile aşk inanılır geliyor. Melankoli dolu.')
  RETURNING id INTO v_movie_her;

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Spirited Away', 'Hayao Miyazaki', ARRAY['Animasyon', 'Fantezi', 'Macera'], 2001, 125, '2025-11-10', 9.5, 'izlendi', 'Miyazaki''nin en büyük başyapıtı. Her sahnede görülecek yeni bir şey var.');

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'The Godfather', 'Francis Ford Coppola', ARRAY['Suç', 'Dram'], 1972, 175, '2025-10-22', 10.0, 'izlendi', 'Teklif reddedilemez. Sinema tarihinin en büyük filmi.');

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status)
  VALUES (v_user_id, '2001: A Space Odyssey', 'Stanley Kubrick', ARRAY['Bilim Kurgu'], 1968, 149, NULL, NULL, 'sirda');

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Whiplash', 'Damien Chazelle', ARRAY['Müzikal', 'Dram'], 2014, 107, '2026-03-18', 9.0, 'izlendi', 'Fletcher''ın o davul sahnesi. Mükemmeliyetçilik ve bedeli üzerine.');

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status)
  VALUES (v_user_id, 'Mulholland Drive', 'David Lynch', ARRAY['Gerilim', 'Dram', 'Gizem'], 2001, 147, NULL, NULL, 'sirda');

  INSERT INTO movies (user_id, title, director, genres, release_year, duration_min, watched_at, rating, status, notes)
  VALUES (v_user_id, 'Oldboy', 'Park Chan-wook', ARRAY['Gerilim', 'Suç', 'Dram'], 2003, 120, '2026-01-30', 9.0, 'izlendi', 'Koridor dövüş sahnesi ve o final tiwsti. Kore sinemasının zirvesi.');

  -- =============================================
  -- 3. DİZİLER
  -- =============================================

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Breaking Bad', 'Vince Gilligan', ARRAY['Suç', 'Gerilim', 'Dram'], 2008, 5, 5, 16, 10.0, 'izlendi', '2025-10-01', '2025-11-15', 'Walter White''ın dönüşümü televizyon tarihinin en iyi karakter gelişimi. Mükemmel finale sahip.')
  RETURNING id INTO v_series_bb;

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Dark', 'Baran bo Odar', ARRAY['Bilim Kurgu', 'Gerilim', 'Gizem'], 2017, 3, 3, 8, 9.5, 'izlendi', '2025-12-01', '2026-01-10', 'Zaman döngüsünü bu kadar iyi anlatan ikinci bir şey yok. Alman yapımı kalitesi.')
  RETURNING id INTO v_series_dark;

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Chernobyl', 'Johan Renck', ARRAY['Dram', 'Tarih', 'Gerilim'], 2019, 1, 1, 5, 9.5, 'izlendi', '2026-02-05', '2026-02-08', 'HBO''nun şimdiye kadar çektiği en iyi mini dizi. Her sahnesi belgesel gerçekliğinde.');

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, notes)
  VALUES (v_user_id, 'Twin Peaks', 'David Lynch', ARRAY['Gerilim', 'Gizem', 'Fantezi'], 1990, 3, 2, 4, NULL, 'izleniyor', '2026-03-20', 'Kim öldürdü Laura Palmer? Lynch dünyasına ilk adımı attım.');

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, notes)
  VALUES (v_user_id, 'Severance', 'Ben Stiller', ARRAY['Bilim Kurgu', 'Gerilim', 'Dram'], 2022, 2, 1, 7, NULL, 'izleniyor', '2026-04-01', 'İş hayatı ve kimlik üzerine en yaratıcı dizi konsepti. Gerilim had safhada.');

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'The Wire', 'David Simon', ARRAY['Suç', 'Dram'], 2002, 5, 5, 10, 9.5, 'izlendi', '2025-08-01', '2025-09-30', 'Amerikan sisteminin en kapsamlı eleştirisi. Breaking Bad ile kıyaslanabilir tek dizi.');

  INSERT INTO series (user_id, title, creator, genres, release_year, total_seasons, current_season, current_episode, rating, status)
  VALUES (v_user_id, 'Succession', 'Jesse Armstrong', ARRAY['Dram', 'Komedi', 'Suç'], 2018, 4, 1, 1, NULL, 'sirda');

  -- =============================================
  -- 4. ANİMELER
  -- =============================================

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Fullmetal Alchemist: Brotherhood', 'Bones', ARRAY['Aksiyon', 'Fantezi', 'Dram'], 2009, 1, 1, 64, 9.5, 'izlendi', '2025-09-01', '2025-10-15', 'Simya kuralları ve kardeş bağı. Anime tarihinin en iyi anlatılarından biri. Her bölümde bir şeyler öğreniyorsunuz.')
  RETURNING id INTO v_anime_fmab;

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Vinland Saga', 'WIT Studio / MAPPA', ARRAY['Tarih', 'Aksiyon', 'Dram'], 2019, 2, 2, 24, 9.0, 'izlendi', '2025-11-01', '2026-01-05', 'Viking tarihi ve intikamın boşluğu. Thorfinn''in karakteri inanılmaz gelişiyor.');

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Attack on Titan', 'WIT Studio / MAPPA', ARRAY['Aksiyon', 'Fantezi', 'Psikolojik'], 2013, 4, 4, 87, 9.5, 'izlendi', '2025-06-01', '2025-08-20', 'Son sezon tartışmalı ama bütünüyle bakıldığında bir şaheser. Eren Yeager tartışmasız en kompleks anime karakteri.');

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Violet Evergarden', 'Kyoto Animation', ARRAY['Dram', 'Romantik', 'Slice of Life'], 2018, 1, 1, 13, 9.0, 'izlendi', '2026-02-14', '2026-02-20', 'Her bölüm bir mektup, her mektup bir gözyaşı. KyoAni''nin animasyon kalitesi eşsiz.');

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, notes)
  VALUES (v_user_id, 'Berserk (1997)', 'OLM', ARRAY['Aksiyon', 'Fantezi', 'Psikolojik'], 1997, 1, 1, 12, NULL, 'izleniyor', '2026-04-05', 'Guts''ın yolculuğu. Karanlık ve sert ama anlatı gücü tartışmasız.');

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status)
  VALUES (v_user_id, 'Mushishi', 'Artland', ARRAY['Fantezi', 'Slice of Life', 'Gizem'], 2005, 2, 1, 1, NULL, 'sirda');

  INSERT INTO anime (user_id, title, studio, genres, release_year, total_seasons, current_season, current_episode, rating, status, started_at, finished_at, notes)
  VALUES (v_user_id, 'Neon Genesis Evangelion', 'Gainax', ARRAY['Mecha', 'Psikolojik', 'Bilim Kurgu'], 1995, 1, 1, 26, 9.0, 'izlendi', '2025-07-01', '2025-07-20', 'Shinji''nin iç sesi çıldırtıcı ama psikolojik derinliği çok nadir. End of Evangelion bir başka şey.');

  -- =============================================
  -- 5. YAZILAR
  -- =============================================

  INSERT INTO writings (user_id, title, category, content, status)
  VALUES (
    v_user_id,
    'Suç ve Ceza Üzerine: Bir Vicdan Muhasebesi',
    'Kitap',
    E'## Bir Cinayet, Bir Fikir, Bir Çöküş\n\nDostoyevski''nin 1866''da kaleme aldığı bu roman, yalnızca bir cinayet hikâyesi değildir. Raskolnikov''un tasarladığı ve uygulamaya koyduğu komplo, aslında onun "olağanüstü insan" teorisinin bir sınavıdır.\n\n### Üstün İnsan Paradoksu\n\nRaskolnikov''a göre tarih iki tür insan yaratmıştır: Sıradan olanlar ve toplumu yeniden şekillendirebilecek olağanüstü olanlar. Napolyon bu ikinci grubun prototipidir; binlerce insanın kanı üzerinde yürümüş, ama tarihin efendisi olmuştur.\n\nPeki Raskolnikov bu teorisini test etmek için iki yaşlı kadını öldürür; ama hemen ardından sistemin çöküşünü yaşar. Cinayeti gerçekleştirmek, teorinin pratikteki geçersizliğini kanıtlar: O, olağanüstü biri değildir.\n\n### Porfiry''nin Dehası\n\nRomandaki sorgu sahneleri, dedektif kurgunun zirvesidir. Porfiry, Raskolnikov''u hiçbir fiziksel kanıt olmaksızın, yalnızca psikolojik baskıyla köşeye sıkıştırır. Suçlunun suçunu içten içe itiraf etme isteği, vicdan kavramının merkeze alınmasıyla bütünleşir.\n\n### Sonuç\n\nDostoyevski bize şunu söyler: Suç, insan ruhunda kalıcı bir yara açar ve o yara ancak itirafla, Sonya''nın temsil ettiği şefkat ve imanla iyileşebilir. Roman, ahlâkın evrenselliğinin ve vicdanın yenilmezliğinin destanıdır.',
    'yayinda'
  );

  INSERT INTO writings (user_id, title, category, content, status)
  VALUES (
    v_user_id,
    'Nolan Evreni: Zaman, Hafıza ve Kimlik',
    'Film & Dizi',
    E'## Nolan Filmlerinin Ortak Ruhu\n\nChristopher Nolan''ın filmografisine bütünüyle bakıldığında, yönetmenin üç temel obsesyonla sürekli boğuştuğu görülür: zaman, hafıza ve kimlik.\n\n### Memento''dan Inception''a\n\nMemento''da hafıza kaybı, kimliği nasıl parçalara böler? Inception''da rüyalar gerçeği nasıl yeniden yazar? Interstellar''da zamanın göreliliği, aşkın evrenselliğiyle nasıl çatışır?\n\nBu soruların hepsinin cevabı aynı noktada birleşir: İnsan zihni güvenilmez bir anlatıcıdır.\n\n### Inception Analizi\n\nFilmin finali tartışmalıdır: Topaç devrildi mi? Nolan''ın verdiği ipucu şudur — Cobb, toplarda mı takılı kaldı? Son sahnede elleri ne yapıyordu? Yüzük takıyor muydu?\n\nFilm bu soruyu kasıtlı olarak yanıtsız bırakır. Çünkü asıl soru şu değildir: "Gerçek mi rüya mı?" Asıl soru şudur: "Fark eder mi?"',
    'taslak'
  );

  INSERT INTO writings (user_id, title, category, content, status)
  VALUES (
    v_user_id,
    'Dijital Arşivcinin Notları',
    'Kişisel',
    E'## Neden Her Şeyi Arşivliyorum?\n\nBir noktada fark ettim: Yıllar içinde okuduğum kitapların, izlediğim filmlerin büyük çoğunluğunu unutmuştum. Sadece başlık ve genel bir izlenim kalmıştı; sahne detayları, karakterler, beni etkileyen alıntılar — hepsi silinmişti.\n\nBu, beynin normalliğidir. Ama bu normalliği kabullenmek zorunda değiliz.\n\n### Arşiv Neden Önemli?\n\nKişisel bir arşiv tutmak, bir tür bellek protezi oluşturmaktır. Günümüzün dijital gürültüsünde her hafta yeni içerikler tüketiyoruz; ama bunların çoğu iz bırakmadan akıp gidiyor.\n\nArşiv, tüketimden deneyime geçişin aracıdır.',
    'yayinda'
  );

  -- =============================================
  -- 6. ALИНTILAR
  -- =============================================

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_suc, 'Suç ve Ceza',
    'İnsan her şeye alışabilir — bu onun en büyük tanımı.',
    's. 47'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_suc, 'Suç ve Ceza',
    'Acı ve ıstırap her zaman büyük bir zihin ve derin yüreğin kaçınılmaz kısmıdır.',
    NULL
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_1984, '1984',
    'Savaş barıştır. Özgürlük köleliktir. Bilgisizlik kuvvettir.',
    's. 6'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_1984, '1984',
    'Geçmişi kontrol eden, geleceği kontrol eder; şimdiyi kontrol eden, geçmişi kontrol eder.',
    's. 37'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_prens, 'Küçük Prens',
    'İşte sırrım, çok basit: İnsan ancak yüreğiyle iyi görebilir; asıl olan gözlere görünmez.',
    's. 63'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'kitap', v_book_seker, 'Şeker Portakalı',
    'Büyümek isteyen çocuklar... acaba büyüdüklerinde çocuk olmak isteyecekler mi?',
    's. 89'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'film', v_movie_inception, 'Inception',
    'You mustn''t be afraid to dream a little bigger, darling.',
    '01:24:33'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'film', v_movie_interstellar, 'Interstellar',
    'Do not go gentle into that good night; Old age should burn and rave at close of day. Rage, rage against the dying of the light.',
    '00:18:20'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'film', v_movie_her, 'Her',
    'The past is just a story we tell ourselves.',
    '01:12:45'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'dizi', v_series_bb, 'Breaking Bad',
    'I am not in danger, Skyler. I am the danger.',
    'S04E06'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'dizi', v_series_bb, 'Breaking Bad',
    'Say my name.',
    'S05E07'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'anime', v_anime_fmab, 'Fullmetal Alchemist: Brotherhood',
    'A lesson without pain is meaningless. That''s because no one can gain without sacrificing something.',
    'Bölüm 2'
  );

  INSERT INTO quotes (user_id, source_type, source_id, source_title, content, reference)
  VALUES (
    v_user_id, 'anime', v_anime_fmab, 'Fullmetal Alchemist: Brotherhood',
    'Humankind cannot gain anything without first giving something in return. To obtain, something of equal value must be lost.',
    'Bölüm 1'
  );

  -- =============================================
  -- 7. HEDEFLER (2026)
  -- =============================================

  INSERT INTO goals (user_id, year, book_goal, movie_goal, series_goal, anime_goal, writing_goal)
  VALUES (v_user_id, 2026, 24, 52, 12, 8, 12)
  ON CONFLICT (user_id, year) DO UPDATE SET
    book_goal    = EXCLUDED.book_goal,
    movie_goal   = EXCLUDED.movie_goal,
    series_goal  = EXCLUDED.series_goal,
    anime_goal   = EXCLUDED.anime_goal,
    writing_goal = EXCLUDED.writing_goal;

  RAISE NOTICE '✓ Seed data başarıyla eklendi!';
  RAISE NOTICE '  Kitaplar  : 10 kayıt';
  RAISE NOTICE '  Filmler   : 10 kayıt';
  RAISE NOTICE '  Diziler   : 7 kayıt';
  RAISE NOTICE '  Animeler  : 7 kayıt';
  RAISE NOTICE '  Yazılar   : 3 kayıt';
  RAISE NOTICE '  Alıntılar : 13 kayıt';
  RAISE NOTICE '  Hedef     : 2026 yılı';

END $$;
