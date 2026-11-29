# Geliştirme İlerlemesi

Son güncelleme: 29 Kasım 2026

## Tamamlanan işler

- Doktor hesabı oluşturma, giriş ve çıkış
- Hasta ekleme, arama, listeleme ve düzenleme
- Muayene geçmişi olmayan hastaları onayla silme
- Hastaya yeni muayene açma
- Muayene tarihi, başvuru şikâyeti ve doktor notunu kaydetme
- Hastanın muayene geçmişini listeleme
- Muayene detayını görüntüleme

FG-01–FG-07 kapsamındaki işlevler uygulamaya eklendi.

Frontend React ile, backend Python ve FastAPI ile geliştirildi. Veriler PostgreSQL'de saklanıyor. Veritabanı değişiklikleri Alembic ile uygulanıyor.

## Son kontroller

29 Kasım tarihinde yerel uygulamada yapılan denemeler:

| Kontrol | Sonuç |
| --- | --- |
| Yeni muayene oluşturma ve detayını açma | Başarılı |
| Sayfa yenilendiğinde muayene bilgilerinin korunması | Başarılı |
| Aynı hastaya iki ayrı muayene ekleme | Başarılı |
| İkinci muayene açıldığında ilk kaydın değişmemesi | Başarılı |
| Muayene geçmişini listeleme | Başarılı |
| Muayenesi bulunan hastanın silinememesi | Başarılı |
| Frontend derlemesi: npm run build | Başarılı |

## İlk aşamadaki otomatik kontroller

26 Kasım tarihinde ayrı PostgreSQL 16.2 test veritabanında 15 backend testi başarılı oldu. İlk aşamanın Alembic şema karşılaştırması, Ruff kontrolü ve frontend derlemesi de başarılıydı.

Hasta yönetimi akışları Chromium üzerinden denendi. İlk ekranlar 1366×768, 768×1024 ve 390×844 boyutlarında kontrol edildi.

Bu sonuçlar ilk aşamaya aittir. Son muayene değişikliklerinden sonra backend otomatik testleri yeniden çalıştırılmadı.

## Kalan işler

- Semptomları var, yok veya bilinmiyor olarak kaydetme
- Kural tabanlı uzman sistem ile değerlendirme
- Doktor teşhisini sistem değerlendirmesinden ayrı kaydetme
- Tedavi ve ilaç bilgilerini kaydetme
- Muayene API'leri için ek otomatik testler
- Hatalı hasta ve muayene adresleriyle erişim kontrolleri
- Chrome ve Edge üzerinde kapsamlı kullanım testleri
- 100 hasta ve 500 muayene ile performans ölçümü
- PostgreSQL yedekleme ve geri yükleme denemesi

## Sürümleme

Tamamlanan değişiklikler Git ile kaydedilip GitHub'a gönderiliyor. Ana sürüm main dalında, geliştirme çalışmaları gelistirme/ilk-asama dalında tutuluyor.
