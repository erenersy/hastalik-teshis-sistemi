# Hastalık Teşhis Sistemi

İnternet Programlama · Eren Ersoy · 2023123050 · Grup 999

## Mevcut aşama

**İlk çalışan aşama: FG-01–FG-05, doktor oturumu ve hasta yönetimi.**

- Doktor hesabını kurulum komutuyla oluşturma; giriş/çıkış ve sunucuda süreli oturum.
- Hasta ekleme, arama, 20'li listeleme, ayrıntı, düzenleme ve onayla silme.
- T.C. tekilliği, alan doğrulamaları ve muayenesi bulunan hastanın silinmesini engelleme.
- PostgreSQL'de kalıcı kayıt; Alembic migration; Türkçe ve responsive React ekranları.

**Henüz eklenmedi:** muayene açma/geçmiş (FG-06–07), semptom (FG-08), uzman sistem (FG-09), doktor teşhisi (FG-10), tedavi/ilaç (FG-11–12). İlk migration ilişkiyi kurmak için temel `examinations` tablosunu içerir, fakat muayene oluşturma API'si ve ekranı henüz yoktur.

[Detaylı geliştirme planı](docs/GELISTIRME_PLANI.md) · [API sözleşmesi](docs/API.md) · [İlerleme ve kontroller](docs/ILERLEME.md)

## Klasörler

| Dizin | İçerik |
| --- | --- |
| `frontend/` | React, JavaScript, Vite, React Router; yerel Inter ve CSS |
| `backend/` | Python, FastAPI, SQLAlchemy, Alembic, Psycopg ve testler |
| `docs/` | Plan, API, gereksinim izlenebilirliği, ilerleme |
| `compose.yaml` | İstenirse yalnız yerel PostgreSQL'i başlatır |
| `.github/workflows/` | Backend testleri ve frontend derlemesi |

İlk sürüm yerelde çalışır. Supabase, hasta portalı, takvim/randevu, ayrı ilaç kataloğu ve dış yapay zekâ servisi kullanılmaz. Kurgusal verilerle geliştirilir.

## Windows 11 kurulumu

Gerekenler: **Python 3.12+, Node.js 22.12+ (24 LTS uygun), Git ve PostgreSQL 16/17**. Python/Node PATH'te bulunmalıdır. Komutlar PowerShell içindir.

### 1. Projeyi açın


```powershell
git clone https://github.com/erenersy/hastalik-teshis-sistemi.git
cd hastalik-teshis-sistemi
git switch gelistirme/ilk-asama
```


### 2. PostgreSQL

**Doğrudan kurulum:** pgAdmin Query Tool içinde uygun yetkili hesapla, her komutu ayrı çalıştırın. Örnek parolayı kendiniz belirleyin:

```sql
CREATE USER klinik WITH PASSWORD 'BURAYA_KENDI_YEREL_PAROLANIZ';
```

```sql
CREATE DATABASE hastalik_teshis OWNER klinik;
```

**Alternatif, Docker Desktop:** proje kökünde aşağıdaki komutları kullanın. `.env` içindeki `POSTGRES_PASSWORD` değerini değiştirin:

```powershell
Copy-Item .env.example .env
notepad .env
docker compose up -d db
```

Docker seçeneğinde veritabanı `hastalik_teshis`, kullanıcı `klinik`, port `5432`. Aynı portta başka PostgreSQL çalışıyorsa çakışmayı çözün. Normal durdurma: `docker compose stop`. `docker compose down -v` verileri siler.

### 3. Backend

Proje kökünde:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.lock.txt
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

`backend/.env` içindeki `DATABASE_URL` alanını kendi PostgreSQL kullanıcı/parolanızla eşleştirin. Docker kullanıyorsanız iki `.env` dosyasındaki parola aynı olmalıdır. Özel karakter içeren parolalar bağlantı URL'sinde kodlanmalıdır. Ardından:

```powershell
cd backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m app.cli create-doctor --username eren --name "Dr. Eren Ersoy"
..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Doktor oluşturma komutu en az 12 karakterlik parolayı gizli olarak iki kez ister. Hazır/ortak parola yoktur. Hesap varsa yeniden oluşturmayın. API açıklaması: http://localhost:8000/docs ; veritabanı bağlantısı: http://localhost:8000/api/health .

### 4. Frontend

Backend açık kalsın. Proje kökünde **ikinci terminal** açın:

```powershell
cd frontend
npm ci
npm run dev
```

Tarayıcıda **http://localhost:5173** açın ve oluşturduğunuz hesapla giriş yapın. Frontend `/api` isteklerini backend'e proxy eder. Çerezler hostname'e bağlıdır; bir kullanım sırasında `localhost` ve `127.0.0.1` arasında geçiş yapmayın. Başka origin kullanacaksanız `backend/.env` içindeki `ALLOWED_ORIGINS` listesini güncelleyin. Veritabanı parolasını `VITE_*` içine koymayın.

## Kontroller

Frontend derlemesi, `frontend/` içinde: `npm run build`.

Backend testleri **ayrı**, adı `_test` ile biten boş PostgreSQL veritabanı ister. Testler bu veritabanındaki proje tablolarını temizler. Uygulama veritabanını kullanmayın. Örneğin pgAdmin ile `hastalik_teshis_test` oluşturup sahibi `klinik` yapın. Ayrı terminalde `backend/` içinde:

```powershell
$env:TEST_DATABASE_URL="postgresql+psycopg://klinik:TEST_PAROLANIZ@localhost:5432/hastalik_teshis_test"
$env:DATABASE_URL=$env:TEST_DATABASE_URL
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m pytest -q
..\.venv\Scripts\python.exe -m alembic check
```

Tarayıcı kontrolü için test veritabanına bağlı uygulama ve test doktor hesabı açık olmalıdır. Test kurgusal hasta ekler/siler; kişisel verilerin bulunduğu ortamda çalıştırmayın. `frontend/` içinde:

```powershell
npx playwright install chromium
$env:E2E_USERNAME="TEST_DOKTOR_KULLANICI_ADI"
$env:E2E_PASSWORD="TEST_DOKTOR_PAROLASI"
npm run test:e2e
```

Bu otomasyon Chromium kullanır. Windows'ta gerçek Chrome/Edge kontrolleri ve sonraki modüllerin kabul testleri ayrıca yapılacaktır.

## Git ile devam


```powershell
git status
git log --oneline -5
git push -u origin gelistirme/ilk-asama
```

Sonraki aşamalarda ilgili kontroller geçince anlamlı commit oluşturulur. `.env`, `.venv`, `node_modules`, yerel veritabanı ve gerçek hasta verileri commit'e dahil edilmez.
