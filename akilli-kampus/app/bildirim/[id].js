import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Linking,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import Buton from '../../components/Buton';
import {
  bildirimGetir,
  bildirimSil,
  bildirimDurumGuncelle,
} from '../../utils/storage';

const DURUMLAR = ['Beklemede', 'İşlemde', 'Çözüldü'];

export default function BildirimDetay() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [durumGuncelleniyor, setDurumGuncelleniyor] = useState(false);

  useEffect(() => {
    let aktif = true;
    async function veriGetir() {
      try {
        const sonuc = await bildirimGetir(id);
        if (aktif) setBildirim(sonuc);
      } catch (hata) {
        if (aktif) Alert.alert('Hata', 'Bildirim okunamadı.');
      } finally {
        if (aktif) setYukleniyor(false);
      }
    }
    veriGetir();
    return () => {
      aktif = false;
    };
  }, [id]);

  function googleMapsLinkiOlustur() {
    const { latitude, longitude } = bildirim.konum;
    return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  }

  async function haritadaAc() {
    const url = googleMapsLinkiOlustur();
    try {
      await Linking.openURL(url);
    } catch (hata) {
      Alert.alert('Hata', 'Harita açılamadı.');
    }
  }

  async function durumDegistir(yeniDurum) {
    if (!bildirim || bildirim.durum === yeniDurum || durumGuncelleniyor) {
      return;
    }
    setDurumGuncelleniyor(true);
    try {
      const guncellenen = await bildirimDurumGuncelle(id, yeniDurum);
      if (guncellenen) {
        setBildirim(guncellenen);
        Alert.alert('Güncellendi', `Bildirim durumu: ${yeniDurum}`);
      }
    } catch (hata) {
      Alert.alert('Hata', 'Durum güncellenemedi.');
    } finally {
      setDurumGuncelleniyor(false);
    }
  }

  async function paylas() {
    if (!bildirim) return;
    const haritaUrl = googleMapsLinkiOlustur();
    const tarihMetni = new Date(bildirim.tarih).toLocaleString('tr-TR');
    const mesaj = [
      `Kampüs Bildirimi: ${bildirim.baslik}`,
      `Kategori: ${bildirim.kategori}`,
      `Durum: ${bildirim.durum}`,
      `Tarih: ${tarihMetni}`,
      `Açıklama: ${bildirim.aciklama}`,
      bildirim.adres ? `Adres: ${bildirim.adres}` : null,
      `Konum: ${haritaUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await Share.share({
        title: bildirim.baslik,
        message: mesaj,
      });
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim paylaşılamadı.');
    }
  }

  function sil() {
    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinize emin misiniz?',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await bildirimSil(id);
              router.back();
            } catch (hata) {
              Alert.alert('Hata', 'Bildirim silinemedi.');
            }
          },
        },
      ]
    );
  }

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator size="large" color="#145C50" />
      </View>
    );
  }

  if (!bildirim) {
    return (
      <View style={styles.orta}>
        <Text>Bildirim bulunamadı.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={{ uri: bildirim.fotograf }} style={styles.fotograf} />

      <View style={styles.kart}>
        <View style={styles.kategoriRozet}>
          <Text style={styles.kategoriRozetYazi}>{bildirim.kategori}</Text>
        </View>
        <Text style={styles.baslik}>{bildirim.baslik}</Text>
        <Text style={styles.aciklama}>{bildirim.aciklama}</Text>

        <View style={styles.tarihSatir}>
          <Ionicons name="calendar-outline" size={16} color="#64748B" />
          <Text style={styles.tarihMetin}>
            {new Date(bildirim.tarih).toLocaleString('tr-TR')}
          </Text>
        </View>

        <Text style={styles.altBaslik}>Durumu Güncelle</Text>
        <View style={styles.durumSatiri}>
          {DURUMLAR.map((secenek) => {
            const aktifSecili = bildirim.durum === secenek;
            return (
              <Pressable
                key={secenek}
                disabled={durumGuncelleniyor}
                onPress={() => durumDegistir(secenek)}
                style={[
                  styles.durumButon,
                  aktifSecili && styles.aktifDurumButon,
                ]}
              >
                <Text
                  style={[
                    styles.durumButonYazi,
                    aktifSecili && styles.aktifDurumButonYazi,
                  ]}
                >
                  {secenek}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.kart}>
        <View style={styles.konumBaslikSatir}>
          <Ionicons name="location" size={18} color="#145C50" />
          <Text style={styles.altBaslik}>Konum bilgisi</Text>
        </View>
        <Text style={styles.adresMetin}>
          {bildirim.adres || 'Adres bulunamadı.'}
        </Text>
        <Text style={styles.koordinatMetin}>
          Enlem: {bildirim.konum.latitude.toFixed(6)} • Boylam:{' '}
          {bildirim.konum.longitude.toFixed(6)}
        </Text>
      </View>

      <View style={styles.haritaKapsayici}>
        <MapView
          style={styles.harita}
          initialRegion={{
            latitude: bildirim.konum.latitude,
            longitude: bildirim.konum.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
        >
          <Marker
            coordinate={bildirim.konum}
            title={bildirim.baslik}
            description={bildirim.kategori}
          />
        </MapView>
      </View>

      <Buton
        baslik="Haritada Aç"
        ikon="navigate-outline"
        onPress={haritadaAc}
      />
      <Buton
        baslik="Bildirimi Paylaş"
        ikon="share-social-outline"
        renk="#0284C7"
        onPress={paylas}
      />
      <Buton
        baslik="Bildirimi Sil"
        ikon="trash-outline"
        renk="#DC2626"
        onPress={sil}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fotograf: {
    width: '100%',
    height: 235,
    borderRadius: 16,
  },
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kategoriRozet: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  kategoriRozetYazi: {
    color: '#145C50',
    fontWeight: '700',
    fontSize: 12,
  },
  baslik: {
    fontSize: 23,
    fontWeight: '800',
    color: '#0F172A',
  },
  altBaslik: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  aciklama: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  tarihSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tarihMetin: {
    color: '#64748B',
    fontSize: 13,
  },
  durumSatiri: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  durumButon: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aktifDurumButon: {
    backgroundColor: '#145C50',
    borderColor: '#145C50',
  },
  durumButonYazi: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 13,
  },
  aktifDurumButonYazi: {
    color: '#FFFFFF',
  },
  konumBaslikSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  adresMetin: {
    color: '#1E293B',
    fontSize: 14,
  },
  koordinatMetin: {
    color: '#64748B',
    fontSize: 13,
  },
  haritaKapsayici: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  harita: {
    width: '100%',
    height: 220,
  },
});