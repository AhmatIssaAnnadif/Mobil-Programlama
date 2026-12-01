import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { bildirimleriGetir } from '../utils/storage';

export default function AnaSayfa() {
  const router = useRouter();
  const [bildirimler, setBildirimler] = useState([]);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      bildirimleriGetir()
        .then((veri) => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('Hata', 'Kayıtlar okunamadı.');
        });
      return () => {
        aktif = false;
      };
    }, [])
  );

  const bekleyenSayisi = bildirimler.filter(
    (item) => item.durum === 'Beklemede'
  ).length;
  const cozulenSayisi = bildirimler.filter(
    (item) => item.durum === 'Çözüldü'
  ).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* En-tête */}
      <View style={styles.banner}>
        <View style={styles.bannerIkonKutu}>
          <Ionicons name="school" size={28} color="#FFFFFF" />
        </View>
        <Text style={styles.baslik}>Akıllı Kampüs</Text>
        <Text style={styles.altBaslik}>
          Daha güvenli ve düzenli bir kampüs için sorunları anında bildir.
        </Text>
      </View>

      {/* Statistiques */}
      <View style={styles.istatistikler}>
        <View style={styles.kart}>
          <Text style={styles.sayi}>{bildirimler.length}</Text>
          <Text style={styles.kartEtiket}>Toplam</Text>
        </View>
        <View style={styles.kart}>
          <Text style={[styles.sayi, { color: '#D97706' }]}>
            {bekleyenSayisi}
          </Text>
          <Text style={styles.kartEtiket}>Bekleyen</Text>
        </View>
        <View style={styles.kart}>
          <Text style={[styles.sayi, { color: '#16A34A' }]}>
            {cozulenSayisi}
          </Text>
          <Text style={styles.kartEtiket}>Çözülen</Text>
        </View>
      </View>

      {/* Actions principales */}
      <Pressable
        style={({ pressed }) => [
          styles.anaAksiyon,
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
        onPress={() => router.push('/yeni-bildirim')}
      >
        <View style={styles.aksiyonSol}>
          <View style={styles.aksiyonIkonBeyaz}>
            <Ionicons name="camera" size={22} color="#145C50" />
          </View>
          <View>
            <Text style={styles.anaAksiyonBaslik}>Yeni Bildirim</Text>
            <Text style={styles.anaAksiyonAlt}>
              Fotoğraf ve konum ile kayıt oluştur
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.ikincilAksiyon,
          pressed && { opacity: 0.85 },
        ]}
        onPress={() => router.push('/bildirimler')}
      >
        <View style={styles.aksiyonSol}>
          <View style={styles.aksiyonIkonYesil}>
            <Ionicons name="list" size={22} color="#145C50" />
          </View>
          <View>
            <Text style={styles.ikincilAksiyonBaslik}>Bildirimlerim</Text>
            <Text style={styles.ikincilAksiyonAlt}>
              Tüm kayıtları filtrele ve incele
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#64748B" />
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.ikincilAksiyon,
          pressed && { opacity: 0.85 },
        ]}
        onPress={() => router.push('/kampus-haritasi')}
      >
        <View style={styles.aksiyonSol}>
          <View style={styles.aksiyonIkonMavi}>
            <Ionicons name="map" size={22} color="#0284C7" />
          </View>
          <View>
            <Text style={styles.ikincilAksiyonBaslik}>Kampüs Haritası</Text>
            <Text style={styles.ikincilAksiyonAlt}>
              Tüm sorunları harita üzerinde gör
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#64748B" />
      </Pressable>

      {/* Guide rapide */}
      <View style={styles.bilgi}>
        <View style={styles.bilgiBaslikSatir}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color="#145C50"
          />
          <Text style={styles.bilgiBaslik}>Nasıl kullanılır?</Text>
        </View>
        <Text style={styles.bilgiSatir}>1. Kampüsteki sorunu fotoğrafla.</Text>
        <Text style={styles.bilgiSatir}>2. Kategori ve açıklama ekle.</Text>
        <Text style={styles.bilgiSatir}>3. Cihazın GPS konumunu al.</Text>
        <Text style={styles.bilgiSatir}>4. Bildirimini kaydet ve takip et.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 14,
    paddingBottom: 40,
  },
  banner: {
    backgroundColor: '#145C50',
    padding: 22,
    borderRadius: 20,
    shadowColor: '#145C50',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  bannerIkonKutu: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  baslik: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  altBaslik: {
    color: '#D1FAE5',
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  istatistikler: {
    flexDirection: 'row',
    gap: 10,
  },
  kart: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sayi: {
    fontSize: 26,
    fontWeight: '800',
    color: '#145C50',
  },
  kartEtiket: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  anaAksiyon: {
    backgroundColor: '#145C50',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  ikincilAksiyon: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aksiyonSol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  aksiyonIkonBeyaz: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aksiyonIkonYesil: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aksiyonIkonMavi: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  anaAksiyonBaslik: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  anaAksiyonAlt: {
    color: '#D1FAE5',
    fontSize: 12,
    marginTop: 2,
  },
  ikincilAksiyonBaslik: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '700',
  },
  ikincilAksiyonAlt: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  bilgi: {
    padding: 18,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bilgiBaslikSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  bilgiBaslik: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  bilgiSatir: {
    color: '#475569',
    fontSize: 14,
  },
});