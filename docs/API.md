# API Dokümantasyonu

API adresleri `/api` ile başlar. Aşağıdaki ilk tabloda bu ortak başlangıç ayrıca yazılmamıştır.

## Kullanılabilir adresler

| Yöntem | Adres | İşlem |
| --- | --- | --- |
| POST | `/auth/login` | Doktor girişi |
| GET | `/auth/session` | Mevcut oturumu kontrol etme |
| POST | `/auth/logout` | Çıkış yapma |
| POST | `/patients/search` | Hasta arama ve listeleme |
| POST | `/patients` | Hasta oluşturma |
| GET | `/patients/{patient_id}` | Hasta detayını getirme |
| PUT | `/patients/{patient_id}` | Hasta bilgilerini güncelleme |
| DELETE | `/patients/{patient_id}` | Hasta kaydını silme |
| POST | `/patients/{patient_id}/examinations` | Muayene oluşturma |
| GET | `/patients/{patient_id}/examinations` | Hastanın muayene geçmişini getirme |
| GET | `/patients/{patient_id}/examinations/{examination_id}` | Muayene detayını getirme |
| GET | `/health` | Veritabanı bağlantısını kontrol etme |

## Doktor girişi

Giriş isteğinde `username` ve `password` alanları gönderilir. Başarılı girişte oturum çerezi oluşturulur ve CSRF anahtarı döndürülür.

Oturum kontrolü mevcut doktor bilgisini ve CSRF anahtarını getirir. Çıkış işlemi sunucudaki oturumu kapatır.

## Hasta bilgileri

| Alan | Açıklama | Zorunlu |
| --- | --- | --- |
| `first_name` | Ad | Evet |
| `last_name` | Soyad | Evet |
| `birth_date` | Doğum tarihi | Evet |
| `national_id` | T.C. kimlik numarası | Hayır |
| `contact` | İletişim bilgisi | Hayır |

Doğum tarihi gelecekte olamaz. T.C. kimlik numarası girilirse 11 rakamdan oluşmalı ve başka bir hastada kayıtlı olmamalıdır.

Yanıtta ayrıca `id`, `patient_number`, `created_at` ve `examination_count` alanları bulunur.

### Hasta arama

`/patients/search` adresine `query` ve `page` alanları gönderilir. Arama metni boşsa hasta listesi getirilir.

Yanıt `items`, `total`, `page` ve `page_size` alanlarını içerir. Sayfa başına 20 hasta gösterilir. Arama metni istek gövdesinde gönderilir.

### Hasta silme

Silme isteğinin gövdesinde `confirmed: true` gönderilmelidir. Sistem, yalnızca muayene geçmişi bulunmayan hastaların silinmesine izin verir.

## Muayene bilgileri

| Alan | Açıklama | Zorunlu |
| --- | --- | --- |
| `examined_at` | Saat dilimi bilgisi içeren muayene tarihi ve saati | Evet |
| `complaint` | Başvuru şikâyeti, en fazla 5000 karakter | Hayır |
| `notes` | Doktor notu, en fazla 10000 karakter | Hayır |

Hasta, adresteki `patient_id` üzerinden belirlenir. Muayene oluşturulduğunda yanıtta `id` ve `patient_id` bilgileri de döner. Her oluşturma isteği yeni bir muayene kaydı açar.

### Muayene geçmişi

Sayfa numarası `?page=1` biçiminde gönderilebilir. Varsayılan sayfa 1'dir.

Yanıt `items`, `total`, `page` ve `page_size` alanlarını içerir. Her sayfada en fazla 20 muayene bulunur. Kayıtlar muayene tarihine göre en yeniden eskiye sıralanır.

### Muayene detayı

Muayenenin adreste belirtilen hastaya ait olması gerekir. Muayene bulunamazsa veya başka bir hastaya aitse 404 yanıtı döner.

## Muayeneye bağlı klinik kayıtlar

Aşağıdaki yollar `/api/patients/{patient_id}/examinations/{examination_id}` adresine eklenir.

| Yöntem | Yol | İşlem ve istek gövdesi |
| --- | --- | --- |
| GET | `/symptoms` | Belirti kataloğunu ve kayıtlı seçimleri getirir. |
| PUT | `/symptoms` | Belirtileri kaydeder. `selections` ve `previous_selections` gönderilir. |
| GET | `/evaluation` | Son değerlendirmeyi getirir. Kayıt yoksa `null` döner. |
| POST | `/evaluation` | Kayıtlı belirtileri değerlendirip sonucu kaydeder. `selections` gönderilir. |
| GET | `/diagnosis` | Doktor teşhisinin `description` alanını getirir. Kayıt yoksa alan `null` döner. |
| PUT | `/diagnosis` | Teşhisi kaydeder veya günceller. `description` ve `previous_description` gönderilir. İlk kayıtta önceki değer `null` olur. |
| GET | `/treatments` | Muayenenin tedavilerini listeler. |
| POST | `/treatments` | Tedavi oluşturur. `description` gönderilir. |
| PUT | `/treatments/{treatment_id}` | Tedaviyi günceller. `description` ve `previous_description` gönderilir. |
| GET | `/treatments/{treatment_id}/medications` | Tedaviye ait ilaçları listeler. |
| POST | `/treatments/{treatment_id}/medications` | İlaç ekler. `name`, `dose`, `frequency` ve `duration` gönderilir. |
| PUT | `/treatments/{treatment_id}/medications/{medication_id}` | İlacı günceller. Dört alan gövdede, önceki kayıt `previous` alanında gönderilir. |
| DELETE | `/treatments/{treatment_id}/medications/{medication_id}` | İlacı kaldırır. Mevcut ilaç kaydı doğrudan gövdede gönderilir. Başarıda 204 döner. |

Belirti seçimleri kodlarıyla gönderilir. Durum alanları `mevcut`, `yok` veya `bilinmiyor` değerini alır. Sayısal bulgular katalogdaki sınırlar içinde tamsayı olarak gönderilir. Değerlendirme sonucu gerekçeler, tarih, kural sürümü ve güncellik bilgisiyle döner.

Tedavi ve ilaç oluşturma yanıtlarında yeni kaydın `id` alanı bulunur. İlaç adı, doz, kullanım sıklığı ve süre alanları metindir ve en fazla 120 karakter alır. İlaçsız tedavi kaydedilebilir.

## Oturum ve istek kontrolü

Hasta ve muayene işlemleri doktor oturumu gerektirir. Oturum çerezi HttpOnly olarak tutulur.

Veri değiştiren korunan isteklerde `X-CSRF-Token` başlığı gönderilir. Bu isteklerde ve giriş işleminde Origin kontrolü de yapılır.

## Hata yanıtları

Hata yanıtlarında `message`, alan doğrulama hatalarında ayrıca `fields` bulunur.

| Durum kodu | Açıklama |
| --- | --- |
| 400 | İşlem onayının eksik olması |
| 401 | Girişin başarısız olması veya geçerli oturum bulunmaması |
| 403 | Origin veya CSRF kontrolünün başarısız olması |
| 404 | İstenen kaydın bulunamaması |
| 409 | T.C. numarası çakışması, bağlı muayene nedeniyle silinememe veya önceki kayıtla çakışma |
| 422 | Alanların eksik ya da geçersiz olması |
| 503 | Veritabanı işleminde hata oluşması |