# Akıllı Kampüs — Fotoğraflı ve Konum Tabanlı Sorun Bildirim Uygulaması

Bu uygulama, kampüs içerisinde karşılaşılan altyapı, elektrik, internet, temizlik, donanım ve diğer sorunların fotoğraflanarak konum bilgisiyle birlikte cihazda yerel olarak kaydedilmesini sağlayan bir React Native (Expo) mobil uygulamasıdır.

## Kullanılan Teknolojiler
- **React Native & Expo**
- **Expo Router** (Dosya tabanlı sayfa geçişleri)
- **expo-image-picker** (Kamera ve galeri erişimi)
- **expo-location** (GPS koordinatları ve ters coğrafi kodlama / reverse geocoding)
- **expo-file-system** (Fotoğraf dosyalarının kalıcı klasörde saklanması)
- **@react-native-async-storage/async-storage** (Bildirim verilerinin JSON formatında kalıcı saklanması)
- **react-native-maps & Linking** (Harita üzerinde konum gösterimi ve harici harita uygulaması ile açma)
- **expo-haptics** (Kayıt sonrasında dokunsal geri bildirim)

## Özellikler
- Ana sayfada toplam ve bekleyen bildirim sayılarının anlık görüntülenmesi (`useFocusEffect`)
- Kamera veya galeriden fotoğraf ekleme ve izin kontrolü
- GPS ile enlem/boylam alma ve adres bilgisi oluşturma
- Bildirimleri yerel depolamada (`AsyncStorage` + `FileSystem`) kalıcı olarak saklama ve silme
- Kategoriye göre filtreleme, arama ve detay sayfası görüntüleme
- **Ek Özellik 1:** Bildirim durumunu güncelleme (`Beklemede`, `İşlemde`, `Çözüldü`)
- **Ek Özellik 2:** Bildirimi `Share` API ile başlık, kategori, açıklama, tarih ve Google Maps bağlantısı üzerinden paylaşma

## Kurulum ve Çalıştırma
```bash
git clone [https://github.com/](https://github.com/)[KULLANICI_ADI]/akilli-kampus.git
cd akilli-kampus
npm install
npx expo start --go --clear