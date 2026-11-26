# Hastalık Teşhis Sistemi — geliştirme planı

Hazırlayan: Eren Ersoy · 2023123050 · Grup 999

## Esas alınan kapsam

Gereksinim Analizi (22.10.2026), Frontend / Client-Side Geliştirme (02.11.2026) ve Kullanıcı Arayüzü ve Kullanılabilirlik (05.11.2026) belgeleri esas alınır. İlk sürüm Windows 11 üzerinde yerel çalışır. Yalnız doktor hesabı bulunur ve hesap kurulum komutuyla açılır. İlk veri girişi kurgusal kayıtlarla yapılır.

## Teknoloji kararları

| Alan | Seçim | Görevi |
| --- | --- | --- |
| Frontend | React, JavaScript, Vite, React Router | Türkçe ekranlar ve yönlendirme |
| Görünüm | CSS, yerel Inter yazı tipi | Açık zemin, mavi işlemler, responsive düzen |
| İstemci durumu | AuthContext, bileşen state'i, ortak fetch istemcisi | Oturum ve geçici form verisi |
| Backend | Python 3.12+, FastAPI, Pydantic | JSON API, sunucu doğrulaması |
| Kalıcı kayıt | PostgreSQL, SQLAlchemy, Alembic | İlişkiler, sorgular ve sürümlü şema değişiklikleri |
| Oturum | Sunucuda saklanan oturum + HttpOnly çerez | Süreli oturum, çıkışta iptal |
| İstek koruması | Oturuma bağlı CSRF anahtarı + Origin kontrolü | Veri değiştiren istekleri doğrulama |
| Parola | Argon2id | Açık parola saklamama |
| Kontrol | Pytest, gerçek PostgreSQL, Playwright | API kuralları ve temel ekran akışları |
| Sürümleme | Git ve GitHub | Çalışan aşamalar sonunda anlamlı commit |

Veritabanı kendimize ait PostgreSQL'dir; Supabase veya başka bir veritabanı servisi kullanılmaz. Docker Compose yalnız PostgreSQL'i yerelde kolay başlatmak için seçenek olarak sunulur. PostgreSQL doğrudan Windows'a da kurulabilir. İlk sürüm için canlıya alma zorunlu değildir.

## Klasörlerin sorumlulukları

- `frontend/`: React uygulaması. `src/app`, `components`, `features`, `services`, `hooks`, `utils`, `styles`.
- `backend/`: FastAPI uygulaması. `app/api`, `core`, `models`, `schemas`, `services`, `expert_system`; `alembic/` ve `tests/`.
- `docs/`: geliştirme planı, API sözleşmesi, gereksinim izleme ve aşama notları.
- `scripts/`: yerel çalıştırma/yedekleme yardımcıları.
- `.github/workflows/`: otomatik kontrol adımları.

Frontend veritabanına bağlanmaz. Akış: React → FastAPI → PostgreSQL. React geliştirme sunucusu `/api` isteklerini FastAPI'ye iletir; böylece tarayıcı tek origin ve tek hostname kullanır.

## Aşamalar ve kabul ölçütleri

| Aşama | İş | Kontrol | Commit konusu |
| --- | --- | --- | --- |
| 0 | Belgeleri ve kapsamı doğrula; planı yaz | FG-01–FG-12 izlenebilirliği | docs: geliştirme planı ve kapsam |
| 1 | Ayrı frontend/backend; veritabanı, migration, doktor hesabı, giriş/çıkış | Korunan API, yanlış parola, süreli oturum, CSRF | feat: backend oturum ve hasta yönetimi |
| 2 | Hasta listesi, arama, oluşturma/düzenleme, silme ve hasta ayrıntısı | 20'li sayfalama; tekil T.C.; muayeneli hastayı silmeme | feat: React giriş ve hasta ekranları |
| 3 | Yeni muayene ve geçmiş; her ziyaret ayrı kayıt | İki ziyaretin bağımsız kalması; URL'deki hasta-muayene ilişkisinin doğrulanması | feat: muayene ve geçmiş |
| 4 | Hazır semptom listesi; mevcut/yok/bilinmiyor; aramada seçimleri koruma | Bilinmiyor ≠ yok; semptomun tekrarlanmaması | feat: üç durumlu semptom kaydı |
| 5 | Kaynaklı/sürümlü sınırlı kurallar ve saf Python değerlendirme motoru | Çoklu eşleşme, eşleşmeme, tarih/sürüm/snapshot; eski sonucun güncelliği | feat: açıklanabilir uzman sistem |
| 6 | Ayrı doktor teşhisi; tedavi; elle ilaç adı/doz/sıklık/süre | Sistem doktor teşhisini değiştirmez; ilaçsız tedavi; ilaç ekle/düzenle/onayla kaldır | feat: teşhis tedavi ve ilaçlar |
| 7 | Tam akış, klavye, Chrome/Edge, üç ekran boyutu, performans | 100 hasta/500 muayene; liste/arama/değerlendirme ayrı ayrı ≤3 saniye hedefi | test: kabul senaryoları ve düzeltmeler |
| 8 | PostgreSQL yedek/geri yükleme; temiz Windows kurulumu; raporlar | Geri yüklenen kayıtların doğruluğu; kurulumun tekrarlanabilirliği | docs: kurulum test ve teslim |

Her aşama sonunda önce ilgili kontrol yapılır, ardından commit atılır. Eksik testler yapılmış gibi raporlanmaz. Daha sonraki modüller için boş çalışan ekran izlenimi verilmez; mevcut ilerleme ayrıca kaydedilir.

## Gereksinim — modül eşlemesi

| Kod | Fonksiyon | Yer |
| --- | --- | --- |
| FG-01 | loginUser / logoutUser | auth servisi, giriş ekranı, ortak menü |
| FG-02 | createPatient | patients servisi ve hasta formu |
| FG-03 | listPatients | hasta listesi, POST gövdesinde arama, sayfalama |
| FG-04 | updatePatient | hasta düzenleme formu |
| FG-05 | deletePatient | hasta ayrıntısı, onay, sunucuda ilişki kontrolü |
| FG-06 | createExamination | seçilen hastaya yeni muayene |
| FG-07 | getPatientHistory | hasta ayrıntısı ve muayene ayrıntısı |
| FG-08 | saveSymptoms | muayene içindeki semptom alanı |
| FG-09 | evaluateSymptoms | expert-system modülü ve sonuç alanı |
| FG-10 | saveDiagnosis | muayenede doktor teşhisi |
| FG-11 | saveTreatment | muayenede tedavi bölümü |
| FG-12 | saveTreatmentMedication | tedavinin kendi ilaç satırları |

Backend içinde Python'un `snake_case` adlandırması, frontend servislerinde belgelerdeki `camelCase` adları kullanılır. Bu isim farkı gereksinim davranışını değiştirmez.

## Veri modeli

- `users` → `sessions`: bir doktorun birden fazla oturumu olabilir.
- `patients` → `examinations`: bir hasta, birçok muayene. Muayene bulunan hasta silinemez.
- `examinations` ↔ `symptoms`: durum taşıyan `examination_symptoms` ara tablosu.
- `examinations` → `evaluations`: her çalıştırmada tarihli, sürümlü sonuç snapshot'ı; geçmiş otomatik yeniden hesaplanmaz.
- `examinations` → `diagnoses`: muayeneye en fazla bir güncel doktor teşhisi, sistem sonucundan ayrı.
- `examinations` → `treatments` → `treatment_medications`: ilaçsız tedavi ve bir tedavide birden fazla ilaç mümkün.
- Kurallar sürümlü JSON dosyasındadır; koşullar `present/absent/unknown` ayrımına göre kesin eşleşir. Yüzdelik hastalık ihtimali hesaplanmaz.

İlk migration kullanıcı, oturum, hasta ve temel muayene tablolarını kurar. Diğer tablolar ilgili aşamada ayrı migration ile eklenir; mevcut kayıtlar silinmez.

## Ortak davranış kuralları

Hasta için ad/soyad/doğum tarihi zorunlu; T.C. isteğe bağlı, varsa 11 rakam ve tekil. Doğum tarihi gelecekte olamaz. T.C., arama, teşhis ve notlar URL'ye veya console'a yazılmaz. T.C. doğrulaması kimlik doğrulaması değildir; bu sürümde yalnız biçim ve tekillik kontrol edilir.

Hasta bilgileri tarayıcının kalıcı deposuna yazılmaz. Oturum anahtarı HttpOnly çerezde; CSRF anahtarı yalnız bellekte tutulur. Çıkışta oturum iptal olur ve sayfa ağacı temizlenir. Kaydetme sırasında düğme kapanır; hatada form girdileri korunur. Kaydedilmemiş değişiklikle ayrılmada uyarı verilir.

Hasta portalı, randevu/takvim, ayrı ilaç kataloğu, Gemini/LLM, otomatik ilaç önerisi, muayene silme ve kullanıcı yönetim ekranı kapsam dışıdır.
