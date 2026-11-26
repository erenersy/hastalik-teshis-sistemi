# İlk aşama API sözleşmesi

Taban: `/api`. JSON alanları `snake_case`; frontend fonksiyonları belgelerdeki `camelCase` adlarıyla tutulur.

| Yöntem | Adres | İçerik | Gereksinim |
| --- | --- | --- | --- |
| POST | `/auth/login` | `username`, `password` → doktor, CSRF ve HttpOnly çerez | FG-01 |
| GET | `/auth/session` | Mevcut doktor ve CSRF anahtarı | FG-01 |
| POST | `/auth/logout` | Sunucu oturumunu iptal eder; 204 | FG-01 |
| POST | `/patients/search` | `query`, `page` → `items`, `total`, `page`, `page_size=20` | FG-03 |
| POST | `/patients` | Hasta alanları → yeni hasta; 201 | FG-02 |
| GET | `/patients/{id}` | Hasta ayrıntısı ve muayene sayısı | FG-03 |
| PUT | `/patients/{id}` | Hasta alanları → güncel hasta | FG-04 |
| DELETE | `/patients/{id}` | `confirmed: true` → 204; muayene varsa 409 | FG-05 |
| GET | `/health` | PostgreSQL bağlantısının durumu; hasta verisi içermez | Altyapı |

Hasta alanları: `first_name`, `last_name`, `birth_date` zorunlu; `national_id`, `contact` isteğe bağlı. Yanıtta ayrıca `id`, `patient_number`, `created_at`, `examination_count` vardır. Hasta numarası değişmez veritabanı kimliğinden üretilir: `HST-000001`.

Arama POST gövdesinde gönderilir; T.C. veya arama metni URL'ye yazılmaz. Ad/soyad araması Türkçe I/İ ayrımını dikkate alır; `%` ve `_` joker olarak çalışmaz.

## Oturum ve hatalar

Oturumlar sunucuda saklanır. Çerezde rastgele anahtar, veritabanında onun SHA-256 özeti vardır. CSRF anahtarı istemci belleğinde tutulur ve `X-CSRF-Token` başlığında gönderilir. CSRF anahtarı oturum çerezinin yerine geçmez. GET dışındaki korunan uçlar CSRF ve tam `Origin` eşleşmesi ister. Login JSON ve izinli `Origin` ister. İlk sürüm tek origin proxy ile çalışır; CORS açmaz.

Çerez `HttpOnly`, `SameSite=Lax`, `Path=/api`; HTTPS kurulursa `COOKIE_SECURE=true` gerekir. Varsayılan oturum 480 dakikadır; GET ile uzatılmaz. Parola Argon2id ile özetlenir. Çıkış sunucu kaydını siler. API yanıtları `Cache-Control: no-store` taşır. Kaynak kontrolü nedeniyle başlıksız CLI login istekleri reddedilir.

Hata yanıtı `message` ve doğrulama hatasında `fields` içerir. Başlıca durumlar: 401 oturum/giriş, 403 kaynak/CSRF, 404 kayıt yok, 409 T.C. çakışması veya bağlı muayene, 422 alan doğrulaması, 503 veritabanı erişimi. SQL ayrıntıları ve gönderilen hasta bilgileri hata yanıtına yazılmaz.

Muayene, semptom, değerlendirme, doktor teşhisi, tedavi ve ilaç API'leri sonraki aşamalarda eklenecektir. Hasta → muayene → tedavi ilişkileri sunucuda doğrulanacaktır.
