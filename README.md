# Hastalık Teşhis Sistemi

İnternet Programlama dersi kapsamında geliştirilen web uygulaması.

**Hazırlayan:** Eren Ersoy — 2023123050

Uygulama, doktorun hasta bilgilerini ve hastaların her başvurusuna ait muayene kayıtlarını yönetmesini sağlar. Projenin geliştirilmesi devam etmektedir.

## Tamamlanan özellikler

- Doktor girişi ve çıkışı
- Hasta ekleme, arama ve listeleme
- Hasta bilgilerini düzenleme
- Muayene geçmişi olmayan hastaları onayla silme
- Hastaya yeni muayene açma
- Muayene tarihi, başvuru şikâyeti ve doktor notunu kaydetme
- Muayene geçmişini ve muayene detayını görüntüleme

Her başvuru ayrı bir muayene olarak saklanır. Yeni muayene açıldığında önceki kayıtlar değişmez. Muayene geçmişi bulunan hasta silinemez.

## Eklenecek özellikler

- Semptomların var, yok veya bilinmiyor olarak kaydedilmesi
- Kural tabanlı uzman sistem ile değerlendirme yapılması
- Doktor teşhisinin ayrıca kaydedilmesi
- Muayeneye ait tedavi ve ilaç bilgilerinin tutulması

## Teknolojiler

| Bölüm | Teknolojiler |
| --- | --- |
| Frontend | React, JavaScript, Vite, CSS |
| Backend | Python, FastAPI |
| Veritabanı | PostgreSQL, SQLAlchemy, Alembic |

## Klasörler

- `frontend/`: Arayüz kodları
- `backend/`: API, veritabanı işlemleri ve backend testleri
- `docs/`: Proje belgeleri

## Yerel kurulum

Python 3.12 veya üzeri, Node.js 22.12 veya üzeri, PostgreSQL ve Git gereklidir. Komutlar Windows PowerShell içindir.

### Projeyi indirme

```powershell
git clone https://github.com/erenersy/hastalik-teshis-sistemi.git
cd hastalik-teshis-sistemi
```

### Veritabanı

PostgreSQL üzerinde `klinik` kullanıcısı ve bu kullanıcıya ait `hastalik_teshis` veritabanı oluşturulur.

### Backend

İlk kurulumda proje kökünde:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.lock.txt
Copy-Item backend\.env.example backend\.env
```

`backend/.env` dosyasındaki `DATABASE_URL`, PostgreSQL kullanıcı adı, parola ve veritabanı bilgileriyle düzenlenir. Paroladaki özel karakterler bağlantı adresinde URL kodlamasıyla yazılmalıdır.

Ardından:

```powershell
cd backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m app.cli create-doctor --username eren --name "Eren Ersoy"
..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Doktor hesabı oluşturulurken parola terminalden girilir. Hesap zaten varsa oluşturma komutu tekrar çalıştırılmaz.

### Frontend

Backend çalışırken proje kökünde ikinci bir terminal açılır:

```powershell
cd frontend
npm ci
npm run dev
```

Uygulama: http://localhost:5173

API dokümantasyonu: http://127.0.0.1:8000/docs

## Kontroller

Frontend derlemesi `frontend/` klasöründe çalıştırılır:

```powershell
npm run build
```

Backend otomatik testleri, adı `_test` ile biten ayrı bir PostgreSQL veritabanı ve `TEST_DATABASE_URL` ayarı gerektirir. Testler kayıtları temizlediği için uygulama veritabanı kullanılmamalıdır.

## Proje belgeleri

- [Geliştirme planı](docs/GELISTIRME_PLANI.md)
- [API dokümantasyonu](docs/API.md)
- [Geliştirme ilerlemesi](docs/ILERLEME.md)

Proje eğitim amaçlıdır. Denemelerde kurgusal hasta bilgileri kullanılır. Parolaların bulunduğu `.env` dosyaları Git'e eklenmez.
