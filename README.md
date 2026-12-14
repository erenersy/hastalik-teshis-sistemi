# Hastalık Teşhis Sistemi

İnternet Programlama dersi kapsamında geliştirilen web uygulaması.

**Hazırlayan:** Eren Ersoy — 2023123050

Uygulama, doktorun hasta bilgilerini ve her başvuruya ait muayene kayıtlarını yönetmesini sağlar. Doktor seçtiği belirtileri kural tabanlı uzman sistemle değerlendirebilir ve kendi teşhisini, tedaviyi ve ilaç bilgilerini kaydedebilir.

## Canlı uygulama

[Hastalık Teşhis Sistemi'ni aç](https://hastalik-teshis-sistemi.onrender.com)

Uygulama Render üzerinde Docker ile çalışır ve Render PostgreSQL'e bağlanır.
Demo doktor hesabının kullanıcı adı `demo`'dur. Parola teslimde ayrıca paylaşılır.

## Tamamlanan özellikler

- Doktor girişi ve çıkışı
- Hasta ekleme, arama, listeleme ve düzenleme
- Muayene geçmişi olmayan hastaları onayla silme
- Yeni muayene açma, başvuru şikâyetini ve doktor notunu kaydetme
- Muayene geçmişini ve muayene detayını görüntüleme
- Belirtileri mevcut, yok veya bilinmiyor olarak kaydetme
- Uzman sistem sonuçlarını gerekçeleri, kaynakları ve kural sürümüyle görüntüleme
- Doktor teşhisini ayrı kaydetme ve düzenleme
- Muayeneye tedavi ekleme ve tedavi açıklamasını düzenleme
- Tedaviye ilaç ekleme, ilaç bilgilerini düzenleme ve onayla kaldırma

Her başvuru ayrı bir muayene olarak saklanır. Yeni muayene açıldığında önceki kayıtlar değişmez. Muayene geçmişi bulunan hasta silinemez.

## Teknolojiler

| Bölüm | Teknolojiler |
| --- | --- |
| Frontend | React, JavaScript, Vite, CSS |
| Backend | Python, FastAPI |
| Veritabanı | PostgreSQL, SQLAlchemy, Alembic |

## Klasörler

- `frontend/` — Arayüz kodları
- `backend/` — API, veritabanı işlemleri ve backend testleri
- `docs/` — Proje belgeleri

## Yerel kurulum

Python 3.12 veya üzeri, Node.js 22.12 veya üzeri, PostgreSQL ve Git gereklidir. Komutlar Windows PowerShell içindir.

### Projeyi indirme

```powershell
git clone https://github.com/erenersy/hastalik-teshis-sistemi.git
cd hastalik-teshis-sistemi
```

### Veritabanı

PostgreSQL üzerinde `klinik` kullanıcısı ve bu kullanıcıya ait `hastalik_teshis` veritabanını oluşturun.

### Backend

İlk kurulumda proje kökünde şu komutları çalıştırın.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.lock.txt
Copy-Item backend\.env.example backend\.env
```

`backend/.env` dosyasındaki `DATABASE_URL` değerini kendi PostgreSQL kullanıcı adı, parola ve veritabanı bilgilerinizle düzenleyin. Paroladaki özel karakterleri URL kodlamasıyla yazın.

```powershell
cd backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m app.cli create-doctor --username eren --name "Eren Ersoy"
..\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Doktor hesabı oluşturulurken parolayı terminalden girin. Hesap oluşturma komutu ilk kurulum içindir.

### Frontend

Backend çalışırken proje kökünde ikinci bir terminal açıp şu komutları çalıştırın.

```powershell
cd frontend
npm ci
npm run dev
```

- [Yerel uygulama](http://127.0.0.1:5173)
- [API dokümantasyonu](http://127.0.0.1:8000/docs)

## Kontroller

Frontend derlemesini `frontend/` klasöründe çalıştırın.

```powershell
npm run build
```

Backend otomatik testleri için adı `_test` ile biten ayrı bir PostgreSQL veritabanı oluşturup `TEST_DATABASE_URL` ayarını yapın. Testler kayıtları temizlediği için uygulama veritabanını kullanmayın.

## Proje belgeleri

- [Geliştirme planı](docs/GELISTIRME_PLANI.md)
- [API dokümantasyonu](docs/API.md)
- [Geliştirme ilerlemesi](docs/ILERLEME.md)

Proje eğitim amaçlıdır. Denemelerde kurgusal hasta bilgileri kullanılır. Parolaların bulunduğu `.env` dosyaları Git'e eklenmez.