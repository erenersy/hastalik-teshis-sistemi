# Hastalık Teşhis Sistemi

İnternet Programlama dersi kapsamında geliştirilen web uygulaması projesidir. Doktorun hasta bilgilerini ve her başvuruya ait muayene kayıtlarını yönetmesi amaçlanmaktadır.

## Geliştirme durumu

Proje, analiz ve arayüz tasarımı aşamasındadır. Bu depo başlangıç dosyalarını içerir. Uygulama kaynak kodları geliştirme sürecinde eklenecektir; henüz çalıştırılabilir bir uygulama bulunmamaktadır.

## Planlanan işlevler

- Doktor girişi ve çıkışı.
- Hasta ekleme, arama, listeleme ve düzenleme; muayene geçmişi olmayan hatalı kayıtları onayla silme.
- Yeni veya mevcut hasta için ayrı muayene açma ve geçmiş muayeneleri görüntüleme.
- Semptomları mevcut, yok veya bilinmiyor olarak kaydetme.
- Kural tabanlı uzman sistem ile olası durumları ve eşleşme gerekçelerini gösterme.
- Doktorun teşhisini sistem değerlendirmesinden ayrı kaydetme.
- Muayeneye bağlı tedavileri ve tedaviye ait ilaçları ad, doz, kullanım sıklığı ve süre bilgileriyle kaydetme.

Uzman sistem sonuçları kesin tanı olarak sunulmayacak ve otomatik ilaç önerisi yapılmayacaktır. İlaç bilgileri doktor tarafından elle girilecektir. Yeni muayene açılması önceki muayene kayıtlarını değiştirmeyecektir.

## Planlanan teknolojiler

| Katman | Teknoloji |
| --- | --- |
| Arayüz | JavaScript, React, Vite, React Router |
| Sunucu | Python, FastAPI |
| Veritabanı | PostgreSQL |
| Geliştirme ortamı | Windows 11 |

İlk sürüm yerel bilgisayarda çalışacaktır. Kurulum ve çalıştırma adımları kaynak kodlar eklendiğinde bu dosyada açıklanacaktır.

## Kapsam

İlk sürümde yalnız doktor girişi bulunacaktır. Hasta portalı, randevu/takvim, ayrı ilaç kataloğu ve dış yapay zekâ servisleri kapsam dışındadır. Serbest metin şikâyet notu saklanacak, otomatik analiz edilmeyecektir. Eğitim amaçlı uygulamada kurgusal hasta verileri kullanılacaktır.

## Hazırlayan

Eren Ersoy — Sivas Cumhuriyet Üniversitesi, Bilgisayar Mühendisliği
