# Geliştirme Planı

Hazırlayan: Eren Ersoy — 2023123050

## Projenin kapsamı

Hastalık Teşhis Sistemi, doktorun hasta ve muayene kayıtlarını yönetmesi için geliştiriliyor. Her hasta başvurusu ayrı bir muayene olarak tutulacak.

Semptomlara göre kural tabanlı değerlendirme yapılacak. Sistem değerlendirmesi ile doktorun yazdığı teşhis ayrı saklanacak. Tedavi ve ilaç bilgileri ilgili muayeneye bağlanacak.

İlk sürüm Windows 11 üzerinde yerel çalışacak. Yalnız doktor hesabı bulunacak. Hesaplar kurulum komutuyla oluşturulacak.

## Teknolojiler

| Bölüm | Kullanılan teknolojiler |
| --- | --- |
| Frontend | React, JavaScript, Vite, React Router, CSS |
| Backend | Python, FastAPI, Pydantic |
| Veritabanı | PostgreSQL, SQLAlchemy, Alembic |
| Kontroller | Pytest, Playwright, frontend derlemesi |
| Sürümleme | Git ve GitHub |

Arayüz, veritabanına doğrudan bağlanmaz. İstekler React üzerinden FastAPI'ye gönderilir; veritabanı işlemlerini backend yapar.

## Mevcut klasörler

- `frontend/src/app`: Sayfa yönlendirmeleri
- `frontend/src/components`: Ortak arayüz bileşenleri
- `frontend/src/features`: Giriş, hasta ve muayene ekranları
- `frontend/src/services`: API bağlantıları
- `frontend/src/hooks`: Ortak React hook dosyaları
- `frontend/src/utils`: Yardımcı fonksiyonlar
- `frontend/src/styles`: Görünüm dosyaları
- `backend/app/api`: API adresleri
- `backend/app/core`: Ayarlar, oturum ve veritabanı bağlantısı
- `backend/app/models`: Veritabanı modelleri
- `backend/app/schemas`: İstek ve yanıt alanları
- `backend/app/services`: Kayıt ve sorgulama işlemleri
- `backend/alembic`: Veritabanı güncellemeleri
- `backend/tests`: Backend testleri
- `frontend/tests`: Tarayıcı testleri
- `docs`: Proje belgeleri

Uzman sistem geliştirildiğinde `backend/app/expert_system` klasörü eklenecek. Semptom, değerlendirme ve tedavi ekranları ilgili frontend bölümlerinde hazırlanacak.

## Geliştirme aşamaları

| Aşama | İş | Durum |
| --- | --- | --- |
| 1 | Veritabanı bağlantısı, doktor hesabı ve oturum | Eklendi |
| 2 | Hasta ekleme, arama, listeleme, düzenleme ve silme | Eklendi |
| 3 | Muayene oluşturma, geçmiş ve detay ekranları | Eklendi; ek otomatik testler yapılacak |
| 4 | Semptom seçimi ve kayıt işlemleri | Planlandı |
| 5 | Kural tabanlı uzman sistem | Planlandı |
| 6 | Doktor teşhisi, tedavi ve ilaç kayıtları | Planlandı |
| 7 | Tam uygulama testleri ve düzeltmeler | Geliştirme boyunca sürdürülecek |
| 8 | Yedekleme, geri yükleme ve teslim hazırlığı | Planlandı |

Ayrıntılı test sonuçları ve güncel durum `ILERLEME.md` dosyasında tutulacak.

## Gereksinim ve fonksiyonlar

| Kod | Fonksiyon | Görev |
| --- | --- | --- |
| FG-01 | loginUser / logoutUser | Giriş ve çıkış |
| FG-02 | createPatient | Hasta oluşturma |
| FG-03 | listPatients | Hasta arama ve listeleme |
| FG-04 | updatePatient | Hasta bilgilerini düzenleme |
| FG-05 | deletePatient | Uygun hasta kaydını onayla silme |
| FG-06 | createExamination | Hastaya yeni muayene açma |
| FG-07 | getPatientHistory | Muayene geçmişini görüntüleme |
| FG-08 | saveSymptoms | Seçilen semptomları kaydetme |
| FG-09 | evaluateSymptoms | Uzman sistem değerlendirmesi |
| FG-10 | saveDiagnosis | Doktor teşhisini kaydetme |
| FG-11 | saveTreatment | Tedaviyi kaydetme |
| FG-12 | saveTreatmentMedication | Tedaviye ait ilaçları kaydetme |

Frontend servislerinde bu fonksiyon adları kullanılacak. Backend fonksiyonları Python adlandırmasına uygun olarak snake_case biçiminde yazılacak.

## Veri ilişkileri

### Mevcut tablolar

- `users`: Doktor hesapları
- `sessions`: Doktor oturumları
- `patients`: Hasta bilgileri
- `examinations`: Hastaya bağlı muayene kayıtları

Bir hastanın birden fazla muayenesi olabilir. Muayenesi bulunan hasta silinemez.

### Planlanan tablolar

- `symptoms`: Semptom listesi
- `examination_symptoms`: Muayenede seçilen semptomlar ve durumları
- `evaluations`: Uzman sistem değerlendirmeleri
- `diagnoses`: Doktorun kaydettiği teşhis
- `treatments`: Muayeneye ait tedaviler
- `treatment_medications`: Tedavide kullanılan ilaç bilgileri

Bir muayeneye en fazla bir güncel doktor teşhisi kaydedilecek. Tedavi ilaç içermeyebilir; ilaç kullanıldığında aynı tedaviye birden fazla ilaç eklenebilecek.

Veritabanı değişiklikleri Alembic güncellemeleriyle uygulanacak.

## Semptomlar ve uzman sistem

Semptomlar hazır listeden seçilecek. Her semptom var, yok veya bilinmiyor olarak kaydedilecek. Bilinmiyor durumu, yok olarak değerlendirilmeyecek. Arama yapılırken önceki seçimler korunacak.

Kurallar, kaynak ve sürüm bilgisiyle JSON dosyalarında tutulacak. Değerlendirme Python ile yapılacak.

Eşleşen olası durumlar ve eşleşme gerekçeleri gösterilecek. Eşleşme bulunmaması ile işlem hatası ayrı mesajlarla belirtilecek. Hastalık olasılığı için yüzdelik değer üretilmeyecek.

Her değerlendirmede tarih, kural sürümü, kullanılan semptomlar ve sonuç kaydedilecek. Önceki değerlendirmeler otomatik olarak yeniden hesaplanmayacak. Semptomlar değiştiğinde önceki sonucun güncel olmadığı belirtilecek.

## Teşhis, tedavi ve ilaçlar

Doktor kendi teşhisini ayrı bir alana yazacak. Uzman sistem bu alanı otomatik değiştirmeyecek.

Tedavi ilgili muayeneye kaydedilecek. İlaç bilgileri doktor tarafından elle girilecek. İlaç adı, doz, kullanım sıklığı ve süre tutulacak. Ayrı ilaç kataloğu veya otomatik ilaç önerisi bulunmayacak.

## Ortak kurallar

- Hasta adı, soyadı ve doğum tarihi zorunlu olacak.
- T.C. numarası isteğe bağlı olacak; girilirse 11 rakam ve tekil olma kontrolü yapılacak.
- Doğum tarihi gelecekte olamayacak.
- Hasta listeleri ve muayene geçmişi sayfalı gösterilecek.
- Hasta, şikâyet ve teşhis bilgileri URL'ye veya uygulama günlüklerine yazılmayacak.
- Hasta bilgileri tarayıcının kalıcı deposunda tutulmayacak.
- Parolalar özetlenerek, oturumlar sunucuda saklanacak.
- Kaydetme sırasında tekrar gönderim engellenecek.
- Hata oluştuğunda form girdileri korunacak.
- Kaydedilmemiş değişikliklerle ayrılmada uyarı gösterilecek.

## Son kontroller ve teslim

Hasta, muayene, semptom, değerlendirme ve tedavi akışları birlikte denenecek. Farklı hastaların kayıtlarının karışmaması ve oturumsuz erişimin engellenmesi kontrol edilecek.

Chrome ve Edge üzerinde kullanım, klavye erişimi ve farklı ekran boyutları test edilecek.

100 hasta ve 500 muayene ile listeleme, arama ve değerlendirme işlemlerinin her biri için en fazla 3 saniye hedefi ölçülecek. Bu değer henüz ölçülmüş bir sonuç değildir.

PostgreSQL yedeği alınacak ve ayrı bir veritabanına geri yüklenerek kontrol edilecek. Kurulum adımları, raporlar ve teslim dosyaları tamamlanacak.

## Kapsam dışında kalanlar

Hasta portalı, randevu ve takvim, kullanıcı yönetim ekranı, muayene silme, ayrı ilaç kataloğu ve dış yapay zekâ servisi bu sürümde bulunmayacak.
