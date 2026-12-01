import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { bildirimleriGetir } from '../utils/storage';

const KATEGORI_RENKLERI = {
  Altyapı: '#DC2626',
  Elektrik: '#EAB308',
  İnternet: '#2563EB',
  Temizlik: '#16A34A',
  Donanım: '#9333EA',
  Diğer: '#64748B',
};

export default function KampusHaritasi() {
  const mapRef = useRef(null);
  const [bildirimler, setBildirimler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      setYukleniyor(true);
      bildirimleriGetir()
        .then((veri) => {
          if (!aktif) return;
          const gecerli = veri.filter(
            (item) =>
              item.konum &&
              typeof item.konum.latitude === 'number' &&
              typeof item.konum.longitude === 'number'
          );
          setBildirimler(gecerli);
        })
        .catch(() => {
          if (aktif) Alert.alert('Hata', 'Konum kayıtları yüklenemedi.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });

      return () => {
        aktif = false;
      };
    }, [])
  );

  function haritayiAyarla() {
    if (!mapRef.current || bildirimler.length === 0) return;
    if (bildirimler.length === 1) {
      mapRef.current.animateToRegion({
        latitude: bildirimler[0].konum.latitude,
        longitude: bildirimler[0].konum.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
      return;
    }
    const koordinatlar = bildirimler.map((item) => item.konum);
    mapRef.current.fitToCoordinates(koordinatlar, {
      edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
      animated: true,
    });
  }

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator size="large" color="#145C50" />
      </View>
    );
  }

  if (bildirimler.length === 0) {
    return (
      <View style={styles.orta}>
        <Text style={styles.bosMetin}>
          Haritada gösterilecek kayıtlı bildirim bulunamadı.
        </Text>
      </View>
    );
  }

  const ilkKonum = bildirimler[0].konum;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.harita}
        onMapReady={haritayiAyarla}
        initialRegion={{
          latitude: ilkKonum.latitude,
          longitude: ilkKonum.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {bildirimler.map((item) => (
          <Marker
            key={item.id}
            coordinate={item.konum}
            title={item.baslik}
            description={`${item.kategori} • ${item.durum}`}
            pinColor={KATEGORI_RENKLERI[item.kategori] || '#145C50'}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  harita: {
    flex: 1,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  bosMetin: {
    fontSize: 16,
    color: '#334155',
    textAlign: 'center',
  },
});