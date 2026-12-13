# Geliştirme İlerlemesi

**Son güncelleme 14 Aralık 2026**

## Tamamlanan işler

- Doktor hesabı oluşturma, giriş ve çıkış
- Hasta ekleme, arama, listeleme ve düzenleme
- Muayene geçmişi olmayan hastaları onayla silme
- Hastaya yeni muayene açma
- Muayene tarihi, başvuru şikâyeti ve doktor notunu kaydetme
- Hastanın muayene geçmişini listeleme
- Muayene detayını görüntüleme
- Belirti seçimi, arama ve kayıt
- Kural tabanlı değerlendirme ve gerekçeli sonuç
- Doktor teşhisi oluşturma ve düzenleme
- Tedavi oluşturma, açıklamayı düzenleme ve tedaviye bağlı ilaç kayıtlarını yönetme

FG-01–FG-12 kapsamındaki işlevler uygulamaya eklendi. Frontend React ile, backend Python ve FastAPI ile geliştirildi. Veriler PostgreSQL'de saklanıyor. Veritabanı değişiklikleri Alembic ile uygulanıyor.

## 29 Kasım kontrolleri

| Yerel kontrol | Sonuç |
| --- | --- |
| Yeni muayene oluşturma ve detayını açma | Başarılı |
| Sayfa yenilendiğinde muayene bilgilerinin korunması | Başarılı |
| Aynı hastaya iki ayrı muayene ekleme | Başarılı |
| İkinci muayene açıldığında ilk kaydın korunması | Başarılı |
| Muayene geçmişini listeleme | Başarılı |
| Muayenesi bulunan hastanın silinmesinin engellenmesi | Başarılı |
| Frontend derlemesi | Başarılı |

## İlk aşamadaki otomatik kontroller

26 Kasım tarihinde ayrı PostgreSQL 16.2 test veritabanında 15 backend testi başarılı oldu. İlk aşamanın Alembic şema karşılaştırması, Ruff kontrolü ve frontend derlemesi de başarılıydı.

Hasta yönetimi akışları Chromium üzerinden denendi. İlk ekranlar 1366×768, 768×1024 ve 390×844 boyutlarında kontrol edildi.

## 14 Aralık kontrolleri

`ba66b73` commit’i PostgreSQL ve Linux Chromium ortamında incelendi. 15 backend testi, depodaki 2 tarayıcı testi, frontend derlemesi ve Alembic şema kontrolü geçti. Muayene geçmişi, kayıtlı semptomlar, gerekçeli değerlendirme, doktor teşhisinin korunması ve ilaç ekleme, düzenleme ve kaldırma akışları ayrıca denendi.

Yaş hesabı, 18. doğum gününden bir gün önce ve doğum gününde test edildi. 17 ve 18 yaş için beklenen kural sonuçları alındı. Teşhis ve tedavi açıklaması formlarında doğrulama hatasından sonra imlecin ilgili metin alanına döndüğü doğrulandı.

Ruff ve Prettier, `ba66b73` commit’inde biçim sorunları bildirdi. Biçim düzeltmeleri uygulanan ayrı kopyada iki kontrol, uygulama testleri ve frontend derlemesi başarılı oldu.

### Performans

100 kurgusal hasta ve 500 muayene ile her işlem beş kez ölçüldü. Ölçüm, işlemin başlatılmasından sonucun ekranda görünmesine kadar sürdü.

| İşlem | En uzun süre | Hedef |
| --- | ---: | ---: |
| Hasta listeleme | 181 ms | 3.000 ms |
| Hasta arama | 99 ms | 3.000 ms |
| Kural değerlendirmesi | 72 ms | 3.000 ms |

### Veritabanı geri yükleme

Kurgusal teslim verileri PostgreSQL şemasıyla birlikte `hastalik_teshis_demo.sql` dosyasına aktarıldı. Dosya ayrı ve boş bir veritabanına yüklendi. Bir hasta, iki muayene, bir değerlendirme, bir teşhis, bir tedavi ve iki ilaç kaydı doğrulandı. Geri yükleme sonrasında yeni hasta numarası üretimi de kontrol edildi.

## Kalan işler

- Windows 11 üzerinde Chrome ve Edge kullanım kontrolleri
- Hazırlanan SQL dosyasının teslim paketine eklenmesi
- Gerçekleştirim ve test raporlarının tamamlanması

## Sürümleme

Tamamlanan değişiklikler Git ile kaydedilip GitHub’daki `main` dalında tutuluyor.