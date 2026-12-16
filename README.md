# REAL LIFE RPG

Minimal tasarımlı, çevrimdışı da çalışabilen bir PWA görev takip uygulaması.

## Özellikler
- Main Quest / Side Quest panosu
- XP, coin ve seviye sistemi
- Başarımlar ve görev geçmişi
- Kullanıcı tarafından görev ekleme/silme
- JSON yedekleme ve geri yükleme
- Service Worker ile temel çevrimdışı önbellek

## Çalıştırma
PWA kurulumunun çalışması için uygulamayı HTTPS üzerinden (veya localhost'ta) sunmalısın. Dosyaları bir statik hosting servisine yükleyebilirsin.

Yerel test:
```bash
python -m http.server 8000
```
Ardından `http://localhost:8000` adresini aç.

## Android'e yükleme
1. Siteyi HTTPS üzerinden yayınla.
2. Android Chrome'da siteyi aç.
3. Menüden "Uygulamayı yükle" veya "Ana ekrana ekle" seçeneğini kullan.

## Görevleri ChatGPT ile güncelleme
ChatGPT'den yeni Main ve Side Quest'ler iste. Uygulamadaki "Görev ekle" düğmesiyle görevleri panoya ekle. Bu ilk sürümde uygulama ile ChatGPT arasında otomatik senkronizasyon yoktur.
