# Geliştirme ilerlemesi — 26 Kasım 2026

## Tamamlanan ilk aşama

FG-01–FG-05: doktor hesabı oluşturma, giriş/çıkış, hasta oluşturma, arama/listeleme, düzenleme ve koşullu silme. React ekranları gerçek FastAPI servisine, servis PostgreSQL'e bağlıdır. Sahte API veya localStorage hasta deposu kullanılmaz.

Klasörler frontend/backend olarak ayrıldı. SQLAlchemy modelleri ve Alembic `0001` migration dosyası kullanıcı, oturum, hasta ve temel muayene ilişkisini kurar. Muayeneyi açan uç nokta sonraki aşamada eklenecek; henüz arayüzden muayene oluşturulamaz.

## Gerçekleştirilen kontroller

| Kontrol | Sonuç | Sınır |
| --- | --- | --- |
| Pytest: 15 test | Geçti | Gerçek PostgreSQL 16.2 üzerinde, ayrı test veritabanı |
| Alembic upgrade + şema/model karşılaştırması | Geçti | İlk migration uygulandı; `alembic check` fark bulmadı |
| Ruff biçim ve kod kontrolü | Geçti | Backend Python dosyaları |
| Frontend üretim derlemesi | Geçti | Vite ile build; canlıya alma değildir |
| Tarayıcı uçtan uca akışı | Geçti | Chromium headless; giriş → oluştur → yenile → düzenle → ara → silmeyi iptal et → onayla sil → çıkış → erişimi tekrar dene |
| Üç ekran boyutu + ayrılma uyarısı | Geçti | 1366×768, 768×1024, 390×844; yatay sayfa taşması yok; uzun tablo kendi içinde kayar |
| Windows 11 / gerçek Chrome ve Edge | Bekliyor | Chrome ve Edge ile kabul testleri yapılacak |
| 100 hasta / 500 muayene performansı | Bekliyor | Muayene ve değerlendirme modülleri tamamlanınca ölçülecek |
| PostgreSQL yedek/geri yükleme | Bekliyor | FOG-08 için sonraki aşamada uygulanacak |

API testleri: oturumsuz erişim; yanlış parola; izinli kaynak; HttpOnly çerez ve sunucuda token özeti; çıkıştan sonra eski çerezin reddi; CSRF; süresi geçmiş oturum; hasta ekleme/güncelleme/kalıcılık; T.C. çakışması ve geri alma; boş ad; geçersiz T.C.; gelecekte doğum tarihi; isteğe bağlı T.C.; Türkçe arama; 20'li sayfalama; düz karakter araması; silme onayı; muayeneli hastayı koruma; arama gövdesi ve cache başlıkları; bulunamayan hasta.

Ekran görüntüleri görsel kontrol için incelendi. Bunlar kurgusal dört hasta ve demo doktor içeriyordu; gerçek hasta verisi kullanılmadı. Test görüntüleri Git'e dahil edilmedi.

## Commit düzeni

1. `docs: gereksinimlere bağlı geliştirme planı eklendi`
2. `feat: PostgreSQL ile oturum ve hasta API işlemleri eklendi`
3. `feat: React giriş ve hasta yönetimi ekranları eklendi`
4. `docs: Windows kurulumu API ve aşama kontrolleri belgelendi`


## Sıradaki çalışma

Önce Windows bilgisayarda bu aşamayı çalıştırıp veritabanı, doktor girişi ve hasta kaydını doğrulamak. Ardından FG-06–FG-07: seçilen hastaya yeni muayene açmak, geçmişi listelemek ve hasta–muayene ilişkisinin yanlış URL ile değiştirilememesini sağlamak. Sonra semptom, uzman sistem, ayrı doktor teşhisi ve tedavi/ilaç aşamaları gelir.

Hasta silme dışındaki klinik modüller için henüz başarı iddia edilmez. Bu belge her aşama sonunda güncellenecektir.
