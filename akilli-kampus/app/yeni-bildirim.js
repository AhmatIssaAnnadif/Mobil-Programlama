import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Buton from '../components/Buton';
import { fotografKaydet, bildirimKaydet } from '../utils/storage';

const KATEGORILER = [
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];

export default function YeniBildirim() {
  const router = useRouter();
  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategori, setKategori] = useState('Altyapı');
  const [fotograf, setFotograf] = useState(null);
  const [konum, setKonum] = useState(null);
  const [adres, setAdres] = useState('');
  const [konumYukleniyor, setKonumYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  async function fotografCek() {
    try {
      const izin = await ImagePicker.requestCameraPermissionsAsync();
      if (!izin.granted) {
        Alert.alert('İzin gerekli', 'Kamera erişimine izin vermelisiniz.');
        return;
      }
      const sonuc = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });
      if (!sonuc.canceled) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (hata) {
      Alert.alert('Hata', 'Kamera açılamadı.');
    }
  }

  async function galeridenSec() {
    try {
      const sonuc = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });
      if (!sonuc.canceled) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (hata) {
      Alert.alert('Hata', 'Galeri açılamadı.');
    }
  }

  async function konumAl() {
    setKonumYukleniyor(true);
    try {
      const izin = await Location.requestForegroundPermissionsAsync();
      if (!izin.granted) {
        Alert.alert('İzin gerekli', 'Konum erişimine izin vermelisiniz.');
        return;
      }
      const servisAcik = await Location.hasServicesEnabledAsync();
      if (!servisAcik) {
        Alert.alert('Konum kapalı', 'Cihazın konum servisini açınız.');
        return;
      }
      const sonuc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const koordinatlar = {
        latitude: sonuc.coords.latitude,
        longitude: sonuc.coords.longitude,
      };
      setKonum(koordinatlar);
      setAdres('');

      try {
        const adresler = await Location.reverseGeocodeAsync(koordinatlar);
        if (adresler.length > 0) {
          const a = adresler[0];
          const adresMetni = [
            a.street,
            a.district,
            a.city || a.subregion,
            a.region,
            a.country,
          ]
            .filter(Boolean)
            .join(', ');
          setAdres(adresMetni);
        }
      } catch (hata) {
        setAdres('Adres bilgisi alınamadı.');
      }
    } catch (hata) {
      Alert.alert('Hata', 'Konum alınamadı.');
    } finally {
      setKonumYukleniyor(false);
    }
  }

  async function kaydet() {
    if (kaydediliyor) return;
    if (!baslik.trim() || !aciklama.trim()) {
      Alert.alert('Eksik bilgi', 'Başlık ve açıklama giriniz.');
      return;
    }
    if (!fotograf) {
      Alert.alert('Eksik bilgi', 'Fotoğraf ekleyiniz.');
      return;
    }
    if (!konum) {
      Alert.alert('Eksik bilgi', 'Konum bilgisi alınız.');
      return;
    }

    setKaydediliyor(true);
    try {
      const id = Date.now().toString();
      const kaliciFotograf = await fotografKaydet(fotograf, id);
      const yeniBildirim = {
        id,
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori,
        fotograf: kaliciFotograf,
        konum,
        adres,
        tarih: new Date().toISOString(),
        durum: 'Beklemede',
      };
      await bildirimKaydet(yeniBildirim);

      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (hata) {
        console.log('Haptics kullanılamadı.');
      }

      Alert.alert('Başarılı', 'Bildiriminiz kaydedildi.', [
        {
          text: 'Tamam',
          onPress: () => router.replace('/bildirimler'),
        },
      ]);
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim kaydedilemedi.');
    } finally {
      setKaydediliyor(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Carte Photo */}
      <View style={styles.bolumKart}>
        <Text style={styles.etiket}>Sorunun fotoğrafı</Text>
        {fotograf ? (
          <Image source={{ uri: fotograf }} style={styles.fotograf} />
        ) : (
          <View style={styles.fotografBos}>
            <Ionicons name="image-outline" size={44} color="#64748B" />
            <Text style={styles.bosYazi}>Henüz fotoğraf eklenmedi</Text>
          </View>
        )}

        <View style={styles.satir}>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="Kamera"
              ikon="camera-outline"
              onPress={fotografCek}
              disabled={kaydediliyor}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="Galeri"
              ikon="images-outline"
              renk="#475569"
              onPress={galeridenSec}
              disabled={kaydediliyor}
            />
          </View>
        </View>
      </View>

      {/* Carte Détails */}
      <View style={styles.bolumKart}>
        <Text style={styles.etiket}>Sorun başlığı</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: Kaldırım arızası"
          placeholderTextColor="#94A3B8"
          value={baslik}
          onChangeText={setBaslik}
        />

        <Text style={styles.etiket}>Sorun kategorisi</Text>
        <View style={styles.kategoriler}>
          {KATEGORILER.map((item) => (
            <Pressable
              key={item}
              onPress={() => setKategori(item)}
              style={[
                styles.kategori,
                kategori === item && styles.seciliKategori,
              ]}
            >
              <Text
                style={{
                  color: kategori === item ? '#FFFFFF' : '#334155',
                  fontWeight: '600',
                  fontSize: 13,
                }}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.etiket}>Açıklama</Text>
        <TextInput
          style={[styles.input, styles.aciklama]}
          placeholder="Sorunu ayrıntılı olarak açıklayınız."
          placeholderTextColor="#94A3B8"
          value={aciklama}
          onChangeText={setAciklama}
          multiline
        />
      </View>

      {/* Carte Localisation */}
      <View style={styles.bolumKart}>
        <Text style={styles.etiket}>Konum bilgisi</Text>
        <Buton
          baslik={konumYukleniyor ? 'Konum alınıyor...' : 'Mevcut Konumumu Al'}
          ikon="location-outline"
          renk="#0F766E"
          onPress={konumAl}
          disabled={konumYukleniyor || kaydediliyor}
        />

        {konumYukleniyor && (
          <ActivityIndicator size="large" color="#145C50" />
        )}

        {konum && (
          <View style={styles.konumKart}>
            <View style={styles.konumBaslikSatir}>
              <Ionicons name="checkmark-circle" size={18} color="#145C50" />
              <Text style={styles.konumBaslik}>Konum başarıyla alındı</Text>
            </View>
            <Text style={styles.konumMetin}>
              Enlem: {konum.latitude.toFixed(6)} | Boylam:{' '}
              {konum.longitude.toFixed(6)}
            </Text>
            <Text style={styles.konumMetin}>
              Adres: {adres || 'Adres bulunamadı.'}
            </Text>
          </View>
        )}
      </View>

      <Buton
        baslik={kaydediliyor ? 'Kaydediliyor...' : 'Bildirimi Kaydet'}
        ikon="checkmark-done-outline"
        onPress={kaydet}
        disabled={kaydediliyor || konumYukleniyor}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
    paddingBottom: 40,
  },
  bolumKart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  etiket: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  fotograf: {
    width: '100%',
    height: 210,
    borderRadius: 12,
  },
  fotografBos: {
    height: 170,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  bosYazi: {
    color: '#64748B',
    fontSize: 14,
  },
  satir: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 13,
    fontSize: 15,
    color: '#0F172A',
  },
  aciklama: {
    minHeight: 95,
    textAlignVertical: 'top',
  },
  kategoriler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kategori: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  seciliKategori: {
    backgroundColor: '#145C50',
    borderColor: '#145C50',
  },
  konumKart: {
    padding: 14,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 4,
  },
  konumBaslikSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  konumBaslik: {
    fontWeight: '700',
    color: '#145C50',
    fontSize: 14,
  },
  konumMetin: {
    fontSize: 13,
    color: '#065F46',
  },
});