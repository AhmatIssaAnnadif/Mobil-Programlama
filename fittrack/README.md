# FitTrack – Mobil Fiziksel Aktivite Takip Uygulaması

FitTrack; **React Native**, **Expo Router**, **Firebase Authentication** ve **Cloud Firestore** kullanılarak geliştirilmiş çok platformlu bir mobil fiziksel aktivite takip uygulamasıdır. Kullanıcıların günlük adım hedeflerini belirlemelerine, yürüyüş, koşu ve bisiklet aktivitelerini GPS, kronometre ve hareket sensörleriyle kaydetmelerine, başarı rozetleri kazanmalarına ve yerel bildirim hatırlatıcıları almalarına olanak tanır.

---

## İçindekiler

1. [Kullanılan Teknolojiler ve Mimari](#kullanılan-teknolojiler-ve-mimari)
2. [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
3. [Firebase Yapılandırması ve Güvenlik Kuralları](#firebase-yapılandırması-ve-güvenlik-kuralları)
4. [Geliştirilen Ek Özellikler (Adım 42)](#geliştirilen-ek-özellikler-adım-42)
5. [Yapay Zekâ Kullanım Raporu (Adım 43)](#yapay-zekâ-kullanım-raporu-adım-43)
6. [Değerlendirme Soruları ve Cevapları (Adım 44)](#değerlendirme-soruları-ve-cevapları-adım-44)

---

## Kullanılan Teknolojiler ve Mimari

- **Çerçeve & Yönlendirme:** React Native, Expo, Expo Router (JavaScript / JSX)
- **Bulut Hizmetleri:** Firebase Authentication (E-posta/Şifre), Cloud Firestore (Gerçek zamanlı `onSnapshot` dinleyicileri ve Transaction)
- **Donanım & Sensörler:** `expo-location` (GPS & Haversine mesafe hesabı), `expo-sensors` (Pedometer, Accelerometer, Gyroscope), `expo-haptics`
- **Bildirimler & Yerel Depolama:** `expo-notifications`, `@react-native-async-storage/async-storage`
- **Arayüz & Görselleştirme:** `react-native-maps`, `react-native-svg`, `@expo/vector-icons`, `Marck Script` & `Andika` fontları

---

## Kurulum ve Çalıştırma

1. Proje dizinine geçiniz ve bağımlılıkları yükleyiniz:
   ```bash
   npm install
   npx expo-doctor
   ```
2. `config/firebase.js` dosyasına kendi Firebase proje yapılandırma bilgilerinizi (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) ekleyiniz.
3. Uygulamayı Expo Go ile başlatınız:
   ```bash
   npx expo start --go --clear
   ```

---

## Firebase Yapılandırması ve Güvenlik Kuralları

- **Authentication:** Firebase Console üzerinden **Sign-in method** bölümünde _Email/Password_ sağlayıcısı etkinleştirilmelidir.
- **Firestore Veri Yapısı:**
  - `users/{uid}`: Kullanıcı profili, günlük adım hedefi (`dailyGoal`) ve bildirim ayarları (`reminderEnabled`, `reminderHour`, `reminderMinute`).
  - `users/{uid}/activities/{activityId}`: Aktivite kayıtları (`type`, `steps`, `stepSource`, `duration`, `distance`, `distanceSource`, `calories`, `speed`, `date`, `goalAtSave`, `route`, `createdAt`).
  - `users/{uid}/achievements/{badgeId}`: Kazanılan tekil rozetler.

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }
    match /users/{uid} {
      allow read, create, update: if isOwner(uid);
      match /activities/{activityId} {
        allow read, create, update, delete: if isOwner(uid);
      }
      match /achievements/{badgeId} {
        allow read, create: if isOwner(uid);
      }
    }
  }
}
```

---

## Geliştirilen Ek Özellikler (Adım 42)

1. **Aktivite Paylaşma (Görev 2):** `app/(main)/gecmis.js` ekranında React Native `Share` API kullanılarak aktivite özetinin paylaşılması sağlandı. Kullanıcının açık onayı olmadan GPS koordinatları paylaşım metnine dahil edilmemektedir.
2. **Kişisel Rekorlar (Görev 3):** `app/(main)/istatistik.js` ekranına eklenen `kisiselRekorlar()` hesaplamasıyla en uzun süreli aktivite, en uzun mesafe, en yüksek günlük adım sayısı ve en uzun ardışık aktif gün serisi gösterilmektedir.

---

## Yapay Zekâ Kullanım Raporu (Adım 43)

### Ek Özellik 1: Aktivite Paylaşma

| Başlık                               | Öğrenci Açıklaması                                                                                                                                   |
| :----------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Geliştirilen özellik**             | Aktivite paylaşma (React Native Share API ile özet ve isteğe bağlı GPS paylaşımı)                                                                    |
| **Kullanılan yapay zekâ aracı**      | Gemini                                                                                                                                               |
| **Kullanılan prompt**                | Laboratuvar föyü Adım 42.1'deki standart mimari koruma promptu ("Aktivite paylaşma" özelliği için)                                                   |
| **Eklenen kütüphaneler**             | Ek paket kurulmadı (`react-native` içindeki yerleşik `Share` API kullanıldı)                                                                         |
| **Değiştirilen dosyalar**            | `app/(main)/gecmis.js`                                                                                                                               |
| **Eklenen fonksiyonların görevi**    | `metinPaylas(item, includeGps)` paylaşım metnini oluşturur; `paylas(item)` rota varsa kullanıcıya GPS koordinatlarının eklenip eklenmeyeceğini sorar |
| **Karşılaşılan sorunlar**            | Bisiklet aktivitelerinde 0 adım bilgisinin paylaşım metninde gereksiz görünmesi                                                                      |
| **Uygulanan çözümler**               | `item.type !== 'Bisiklet'` koşuluyla adım satırı yalnızca yürüyüş ve koşu aktivitelerine eklendi                                                     |
| **Öğrencinin yaptığı değişiklikler** | Buton rengi (`COLORS.peach`) ve uyarı seçenekleri (`Sadece Özet` / `GPS Dahil Et`) arayüz diline uyarlandı                                           |
| **Gerçek cihaz test sonuçları**      | Expo Go üzerinde hem GPS'li hem GPS'siz kayıtlarda sistem paylaşım penceresi sorunsuz açıldı                                                         |
| **Öğrenilen kavramlar**              | React Native `Share` API kullanımı ve konum verisi gizliliği (kullanıcı onayı olmadan GPS paylaşmama)                                                |

### Ek Özellik 2: Kişisel Rekorlar

| Başlık                               | Öğrenci Açıklaması                                                                                                                      |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Geliştirilen özellik**             | Kişisel rekorlar kartı (en uzun süre, en uzun mesafe, en yüksek günlük adım, en uzun aktif gün serisi)                                  |
| **Kullanılan yapay zekâ aracı**      | Gemini                                                                                                                                  |
| **Kullanılan prompt**                | Laboratuvar föyü Adım 42.1'deki standart mimari koruma promptu ("Kişisel rekorlar" özelliği için)                                       |
| **Eklenen kütüphaneler**             | Ek paket kurulmadı (mevcut `useActivities` ve `utils/calculations.js` kullanıldı)                                                       |
| **Değiştirilen dosyalar**            | `app/(main)/istatistik.js`                                                                                                              |
| **Eklenen fonksiyonların görevi**    | `kisiselRekorlar(activities)` tüm aktivite geçmişi üzerinden maksimum süre, mesafe, günlük toplam adım ve ardışık gün serisini hesaplar |
| **Karşılaşılan sorunlar**            | Aynı gün içinde birden fazla aktivite kaydedildiğinde günlük adım rekorunun tekil aktivite adımıyla karıştırılması                      |
| **Uygulanan çözümler**               | Aktiviteler `date` alanına göre gruplanarak (`stepsByDay`) günlük toplam adım üzerinden maksimum değer hesaplandı                       |
| **Öğrencinin yaptığı değişiklikler** | Mevcut pastel lavanta kart tasarımı ve `sureFormatla` / `sayiFormatla` yardımcıları entegre edildi                                      |
| **Gerçek cihaz test sonuçları**      | Yeni aktivite eklendiğinde veya silindiğinde rekor değerlerinin gerçek zamanlı güncellendiği doğrulandı                                 |
| **Öğrenilen kavramlar**              | Tarih bazlı gruplama (`reduce`), ardışık gün serisi algoritması ve türetilmiş durum (derived state) hesaplaması                         |

---

## Değerlendirme Soruları ve Cevapları (Adım 44)

### 1. Firebase nedir? BaaS yaklaşımının amacı nedir?

Firebase, Google tarafından sunulan bulut tabanlı bir mobil ve web uygulama geliştirme platformudur. **BaaS** (_Backend as a Service_) yaklaşımının amacı; sunucu kurulumu, kimlik doğrulama, veritabanı yönetimi ve güvenlik altyapısı gibi arka uç işlemlerini hazır servisler olarak sunarak geliştiricinin doğrudan uygulama mantığına ve kullanıcı arayüzüne odaklanmasını sağlamaktır.

### 2. Firebase Authentication ve Cloud Firestore arasındaki fark nedir?

**Firebase Authentication** kullanıcıların kimlik doğrulama işlemlerini (kayıt olma, giriş yapma, şifre sıfırlama, oturum yönetimi ve benzersiz `UID` üretimi) yürütür. **Cloud Firestore** ise uygulama verilerinin (kullanıcı profilleri, aktiviteler, rozetler) bulutta doküman ve koleksiyon yapısında saklandığı NoSQL veritabanıdır.

### 3. Authentication ve Authorization kavramları arasındaki fark nedir?

_Authentication_ (Kimlik Doğrulama), kullanıcının kim olduğunu doğrulama sürecidir (ör. e-posta ve şifre ile giriş). _Authorization_ (Yetkilendirme) ise kimliği doğrulanmış bu kullanıcının hangi verilere veya işlemlere erişim izni olduğunu belirler (ör. Firestore Security Rules ile yalnızca kendi verilerini okuyabilmesi).

### 4. UID hangi amaçla kullanılmaktadır?

`UID` (_User Identifier_), Firebase Authentication tarafından her kullanıcıya atanan benzersiz kimliktir. FitTrack uygulamasında her kullanıcının profil dokümanını (`users/{uid}`), aktivitelerini ve kazanılan rozetlerini diğer kullanıcılardan izole etmek ve güvenlik kurallarında sahiplik kontrolü (`request.auth.uid == uid`) yapmak için kullanılır.

### 5. Firestore Security Rules neden gereklidir?

İstemci tarafındaki arayüz kontrolleri tek başına yeterli güvenlik sağlamaz; kötü niyetli kişiler API istekleriyle doğrudan veritabanına erişmeye çalışabilir. Firestore Security Rules, sunucu tarafında çalışarak kimliği doğrulanmamış erişimleri ve bir kullanıcının başka bir kullanıcının verilerini okumasını, değiştirmesini veya silmesini engeller.

### 6. NoSQL veritabanlarında koleksiyon ve doküman nedir?

_Doküman_ (`document`), JSON benzeri anahtar-değer çiftlerinden oluşan temel veri birimidir (ör. tek bir aktivite kaydı). _Koleksiyon_ (`collection`) ise benzer yapıdaki dokümanları bir arada tutan kapsayıcıdır (ör. `activities` koleksiyonu).

### 7. `getDocs()` ve `onSnapshot()` arasındaki fark nedir?

`getDocs()` veritabanından veriyi yalnızca çağrıldığı anda bir kez okur (tek seferlik sorgu). `onSnapshot()` ise veritabanı üzerinde gerçek zamanlı bir dinleyici başlatır; veride ekleme, güncelleme veya silme olduğunda arayüzü otomatik olarak tetikler.

### 8. CRUD işlemleri nelerdir?

Veritabanı yönetimindeki dört temel işlemdir:

- **C**reate (Oluşturma – `addDoc`, `setDoc`)
- **R**ead (Okuma – `getDoc`, `getDocs`, `onSnapshot`)
- **U**pdate (Güncelleme – `updateDoc`)
- **D**elete (Silme – `deleteDoc`)

### 9. `useWorkout()` Hook'unun görevi nedir?

`useWorkout()` özel Hook'u; aktivite durum makinesini (`ready`, `running`, `paused`, `finished`, `manual`), kronometre sayacını, GPS konum dinleyicisini, Haversine mesafe birikimini, rota segmentasyonunu, Pedometer adım sayacını ve uygulama arka plana geçtiğinde otomatik duraklatma mantığını tek merkezde yönetir.

### 10. `useFitTrack.js` dosyası hangi amaçla oluşturulmuştur?

`useFitTrack.js`, Cloud Firestore üzerindeki `activities`, `profile` ve `achievements` verilerini gerçek zamanlı olarak dinleyen `useActivities()`, `useProfile()` ve `useBadges()` Hook'larını barındırır. Her ekranın ayrı ayrı abonelik ve yükleme/hata (`data`, `loading`, `error`) yönetimi yazmasını önler.

### 11. Pedometer, Accelerometer ve Gyroscope arasındaki fark nedir?

- **Pedometer:** Kullanıcının attığı adım sayısını algılar.
- **Accelerometer (İvmeölçer):** Cihazın X, Y, Z eksenlerindeki doğrusal ivmesini ve yerçekimi bileşenlerini ($g$ biriminde) ölçer.
- **Gyroscope (Jiroskop):** Cihazın eksenleri etrafındaki açısal dönüş hızını ($\text{rad/s}$ biriminde) ölçer.

### 12. `getCurrentPositionAsync()` ve `watchPositionAsync()` arasındaki fark nedir?

`getCurrentPositionAsync()` cihazın o anki konumunu yalnızca tek seferlik olarak alır. `watchPositionAsync()` ise belirlenen zaman veya mesafe aralığına göre kullanıcının hareketini sürekli izler ve her yeni konum güncellemesinde geri çağırım (_callback_) fonksiyonunu çalıştırır.

### 13. Haversine formülü hangi amaçla kullanılmaktadır?

Dünya'nın küresel geometrisini dikkate alarak iki enlem ve boylam koordinatı arasındaki en kısa yüzey mesafesini metre cinsinden hesaplamak için kullanılır.

### 14. GPS doğruluk değeri neden kontrol edilmektedir?

Kapalı alanlarda veya zayıf uydu sinyalinde GPS koordinatları gerçek konumdan onlarca metre sapabilir. `accuracy > 25` metre olan düşük doğruluklu ölçümler filtrelenerek mesafe hesabının ve harita rotasının hatalı sıçramalarla bozulması önlenir.

### 15. Aktivite rotasında `segment` alanının görevi nedir?

Kullanıcı aktiviteyi duraklatıp farklı bir konumda devam ettirdiğinde `segment` numarası artırılır. Böylece haritada her segment ayrı bir `Polyline` olarak çizilir ve duraklatma sırasındaki yer değiştirme aktif rotaya düz bir çizgi olarak eklenmez.

### 16. `stepSource` ve `distanceSource` neden ayrı saklanmaktadır?

Adım verisi sensörden (`sensor`), manuel girişten (`manual`) veya uygulanamaz (`none` – bisiklet) kaynağından gelebilirken; mesafe GPS (`gps`), manuel (`manual`) veya adım tahmininden (`step_estimate`) elde edilebilir. Ayrı saklanmaları veri şeffaflığını sağlar ve düzenleme ekranında GPS mesafesinin yanlışlıkla adım tahminiyle ezilmesini önler.

### 17. Sensör dinleyicileri neden kapatılmalıdır?

GPS, ivmeölçer, jiroskop ve adım sayar dinleyicileri açık bırakıldığında yüksek pil tüketimine, bellek sızıntılarına (_memory leak_) ve sekme değiştirildiğinde gereksiz arka plan işlemlerine yol açar. Bu nedenle `useEffect` temizleme fonksiyonlarında ve `useFocusEffect` çıkışlarında `.remove()` ile kapatılmalıdır.

### 18. `goalAtSave` alanı hangi amaçla kullanılmaktadır?

Kullanıcı ilerleyen günlerde günlük adım hedefini değiştirdiğinde geçmiş günlerdeki başarısının bozulmaması için, aktivitenin kaydedildiği andaki geçerli günlük hedef değerini sabit olarak saklamak amacıyla kullanılır.

### 19. Rozet sisteminde Firestore Transaction neden kullanılmaktadır?

Aynı anda birden fazla kayıt veya hızlı tetikleme gerçekleştiğinde rozet dokümanının varlığını kontrol etmek ve oluşturmak (`transaction.get` + `transaction.set`) atomik bir işlem olarak yürütülür; böylece aynı rozetin iki kez oluşturulması engellenir.

### 20. Local Notification ve Push Notification arasındaki fark nedir?

- **Local Notification (Yerel Bildirim):** İnternet veya uzak bildirim sunucusuna ihtiyaç duymadan doğrudan cihaz üzerindeki uygulama tarafından planlanır ve tetiklenir (ör. FitTrack günlük hatırlatıcısı).
- **Push Notification (Anlık Bildirim):** Uzak bir sunucu (ör. Firebase Cloud Messaging) üzerinden internet aracılığıyla cihaza gönderilir.

### 21. Bildirim ayarları neden hem Firestore hem cihaz tarafında yönetilmektedir?

Yerel bildirimler yalnızca planlandıkları cihazın işletim sisteminde çalışır. Ayarların Firestore'da saklanması kullanıcının farklı bir cihazdan giriş yaptığında tercihlerinin (`AuthContext.js` aracılığıyla) otomatik olarak geri yüklenmesini ve yeni cihazda yeniden planlanmasını sağlar.

### 22. GPS ölçümleri neden aktivite sonunda toplu olarak Firestore'a kaydedilmektedir?

Aktivite sırasında her 2 saniyede bir Firestore'a yazma işlemi yapmak hem ağ trafiğini ve maliyetini artırır hem de bağlantı kesintilerinde veri kaybına neden olur. Noktaları bellekte (`useRef`) biriktirip aktivite bitiminde tek bir doküman olarak kaydetmek daha hızlı, güvenli ve verimlidir.

### 23. İnternet bağlantısı kesildiğinde hangi özellikler çalışmaya devam edebilir?

Cihaz donanımına bağlı olan kronometre, GPS konum takibi, Pedometer adım sayımı, Accelerometer ve Gyroscope sensör grafikleri ile daha önce planlanmış yerel bildirimler internet bağlantısı olmadan çalışmaya devam edebilir.

### 24. Renk kontrastının mobil uygulama erişilebilirliği açısından önemi nedir?

Metin ile arka plan arasındaki yeterli kontrast oranı (WCAG standartları), görme keskinliği düşük kullanıcıların ve dış mekânda güneş ışığı altında telefon kullanan kişilerin ekranı rahatça okuyabilmesini sağlar.

### 25. Yapay zekâ tarafından üretilen kodları nasıl doğruladınız?

Üretilen kodlar önce mevcut dosya yapısı, isimlendirme kuralları (JavaScript/JSX, Türkçe değişken/bileşen adları) ve Firestore veri modeliyle karşılaştırılarak incelenmiştir. Ardından `npx expo-doctor` ile bağımlılık kontrolü yapılmış ve gerçek cihaz üzerinde Expo Go ile tüm senaryolar (kayıt, GPS duraklatma/devam, düzenleme, bildirim ve izolasyon testleri) adım adım çalıştırılarak doğrulanmıştır.
