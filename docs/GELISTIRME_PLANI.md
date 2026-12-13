# Geliştirme Planı

**Hazırlayan** Eren Ersoy — 2023123050

## Projenin kapsamı

Hastalık Teşhis Sistemi, doktorun hasta ve muayene kayıtlarını yönetmesine yardımcı olur. Her hasta başvurusu ayrı bir muayene olarak tutulur.

Sistem seçilen semptomları kurallarla değerlendirir. Sistem değerlendirmesi ve doktorun yazdığı teşhis ayrı saklanır. Tedavi muayeneye, ilaç bilgileri ise ilgili tedaviye bağlanır.

İlk sürüm Windows 11 üzerinde yerel kullanım için geliştirilmiştir. Doktor hesapları kurulum komutuyla oluşturulur.

## Teknolojiler

| Bölüm | Kullanılan teknolojiler |
| --- | --- |
| Frontend | React, JavaScript, Vite, React Router, CSS |
| Backend | Python, FastAPI, Pydantic |
| Veritabanı | PostgreSQL, SQLAlchemy, Alembic |
| Kontroller | Pytest, Playwright, frontend derlemesi |
| Sürümleme | Git ve GitHub |

Arayüz istekleri FastAPI'ye gönderir. PostgreSQL işlemlerini backend yürütür.

## Mevcut klasörler

| Klasör | İçerik |
| --- | --- |
| `frontend/src/app` | Sayfa yönlendirmeleri |
| `frontend/src/components` | Ortak arayüz bileşenleri |
| `frontend/src/features` | Giriş, hasta ve muayene ekranları |
| `frontend/src/services` | API bağlantıları |
| `frontend/src/hooks` | Ortak React hook dosyaları |
| `frontend/src/utils` | Yardımcı fonksiyonlar |
| `frontend/src/styles` | Görünüm dosyaları |
| `frontend/tests` | Tarayıcı testleri |
| `backend/app/api` | API adresleri |
| `backend/app/core` | Ayarlar, oturum ve veritabanı bağlantısı |
| `backend/app/data` | Belirti kataloğu |
| `backend/app/expert_system` | Kural dosyası ve değerlendirme motoru |
| `backend/app/models` | Veritabanı modelleri |
| `backend/app/schemas` | İstek ve yanıt alanları |
| `backend/app/services` | Kayıt ve sorgulama işlemleri |
| `backend/alembic` | Veritabanı güncellemeleri |
| `backend/tests` | Backend testleri |
| `docs` | Proje belgeleri |

## Geliştirme aşamaları

| Aşama | İş | Durum |
| --- | --- | --- |
| 1 | Veritabanı bağlantısı, doktor hesabı ve oturum | Eklendi |
| 2 | Hasta ekleme, arama, listeleme, düzenleme ve silme | Eklendi |
| 3 | Muayene oluşturma, geçmiş ve detay ekranları | Eklendi |
| 4 | Semptom seçimi ve kayıt işlemleri | Eklendi |
| 5 | Kural tabanlı uzman sistem | Eklendi |
| 6 | Doktor teşhisi, tedavi ve ilaç kayıtları | Eklendi |
| 7 | Uygulama testleri ve düzeltmeler | Linux Chromium ve PostgreSQL kontrolleri yapıldı. Windows tarayıcı kontrolleri bekliyor. |
| 8 | Veritabanı dışa aktarımı, geri yükleme ve teslim hazırlığı | Kurgusal SQL dışa aktarımı ve geri yükleme doğrulandı. |

Ayrıntılı test sonuçları ve güncel durum [geliştirme ilerlemesi](ILERLEME.md) belgesinde yer alır.

## Gereksinim ve fonksiyonlar

| Kod | Fonksiyon | Görev |
| --- | --- | --- |
| FG-01 | `loginUser` / `logoutUser` | Giriş ve çıkış |
| FG-02 | `createPatient` | Hasta oluşturma |
| FG-03 | `listPatients` | Hasta arama ve listeleme |
| FG-04 | `updatePatient` | Hasta bilgilerini düzenleme |
| FG-05 | `deletePatient` | Uygun hasta kaydını onayla silme |
| FG-06 | `createExamination` | Hastaya yeni muayene açma |
| FG-07 | `getPatientHistory` | Muayene geçmişini görüntüleme |
| FG-08 | `saveSymptoms` | Seçilen semptomları kaydetme |
| FG-09 | `evaluateSymptoms` | Uzman sistem değerlendirmesi |
| FG-10 | `saveDiagnosis` | Doktor teşhisini kaydetme |
| FG-11 | `saveTreatment` | Tedaviyi kaydetme |
| FG-12 | `saveTreatmentMedication` | Tedaviye ait ilaçları kaydetme |

Frontend servislerinde tablodaki fonksiyon adları kullanılır. Backend karşılıkları Python adlandırmasına uygun olarak `snake_case` biçimindedir.

## Veri ilişkileri

| Tablo | İçerik |
| --- | --- |
| `users` | Doktor hesapları |
| `sessions` | Doktor oturumları |
| `patients` | Hasta bilgileri |
| `examinations` | Hastaya bağlı muayene kayıtları |
| `symptoms` | Semptom listesi |
| `examination_symptoms` | Muayenede seçilen semptomlar ve durumları |
| `evaluations` | Uzman sistem değerlendirmeleri |
| `diagnoses` | Doktorun kaydettiği teşhis |
| `treatments` | Muayeneye ait tedaviler |
| `treatment_medications` | Tedavide kullanılan ilaç bilgileri |

Bir hastanın birden fazla muayenesi olabilir. Silme işlemi yalnızca muayene geçmişi olmayan hastalarda yapılabilir. Bir muayeneye en fazla bir güncel doktor teşhisi kaydedilir. Tedavi ilaç içermeyebilir ve aynı tedaviye birden fazla ilaç eklenebilir. Veritabanı değişiklikleri Alembic ile uygulanır.

## Semptomlar ve uzman sistem

Semptomlar hazır listeden seçilir. Durum alanları mevcut, yok veya bilinmiyor olarak kaydedilir. Boş alanlar bilinmiyor kabul edilir. Arama sırasında önceki seçimler korunur.

Kurallar, kaynak ve sürüm bilgisiyle JSON dosyasında tutulur. Değerlendirme Python ile yapılır. Eşleşen olası durumlar ve gerekçeleri gösterilir. Eşleşme bulunmaması ve işlem hatası için ayrı mesajlar vardır. Sonuç eğitim amaçlı karar desteği olarak gösterilir.

Her değerlendirmede tarih, kural sürümü, kullanılan semptomlar ve sonuç kaydedilir. Geçmiş açıldığında mevcut sonuç okunur. Semptomlar değiştiğinde arayüz yeniden değerlendirme uyarısı gösterir.

## Teşhis, tedavi ve ilaçlar

Doktor kendi teşhisini ayrı bir alana yazar ve gerektiğinde düzenler.

Tedavi ilgili muayeneye kaydedilir. Doktor ilaç adı, doz, kullanım sıklığı ve süreyi elle girer. İlaç kayıtları ilgili tedavinin altında listelenir.

## Ortak kurallar

- Hasta adı, soyadı ve doğum tarihi zorunludur.
- T.C. kimlik numarası isteğe bağlıdır. Girilirse 11 rakam ve tekillik kontrolü yapılır.
- Doğum tarihi gelecekte olamaz.
- Hasta listesi ve muayene geçmişi sayfalı gösterilir.
- Hasta, şikâyet ve teşhis bilgileri URL'ye veya uygulama günlüklerine yazılmaz.
- Hasta bilgileri tarayıcının kalıcı deposunda tutulmaz.
- Parolalar özetlenerek, oturumlar sunucuda saklanır.
- Kaydetme sırasında tekrar gönderim engellenir.
- Hata oluştuğunda form girdileri korunur.
- Kaydedilmemiş değişikliklerle ayrılmada uyarı gösterilir.

## Son kontroller ve teslim

Hasta, muayene, semptom, değerlendirme ve tedavi akışları PostgreSQL ve Chromium ile denendi. Oturumsuz erişim ile hasta, muayene ve tedavi ilişkileri de kontrol edildi.

Chrome ve Edge üzerinde kullanım, klavye erişimi ve farklı ekran boyutları test edilecektir.

100 hasta ve 500 muayene ile listeleme, arama ve değerlendirme işlemleri Linux Chromium ortamında ölçüldü. Üçü de en fazla 3 saniye hedefini karşıladı. Ölçümler [geliştirme ilerlemesi](ILERLEME.md) belgesinde yer alır.

Kurgusal kayıtlar PostgreSQL şemasıyla birlikte SQL dosyasına aktarıldı ve ayrı bir veritabanında geri yükleme kontrolü yapıldı. Kurulum adımları, raporlar ve teslim dosyaları teslim paketinde toplanacaktır.

## Kapsam dışında kalanlar

Hasta portalı, randevu ve takvim, kullanıcı yönetim ekranı, muayene silme, ayrı ilaç kataloğu ve dış yapay zekâ servisi bu sürümün kapsamı dışındadır.