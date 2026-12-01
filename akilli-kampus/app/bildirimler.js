import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { bildirimleriGetir } from '../utils/storage';

const KATEGORILER = [
  'Tümü',
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];

function durumRengiGetir(durum) {
  if (durum === 'Çözüldü') return { bg: '#DCFCE7', text: '#15803D' };
  if (durum === 'İşlemde') return { bg: '#DBEAFE', text: '#1D4ED8' };
  return { bg: '#FEF3C7', text: '#B45309' };
}

export default function Bildirimler() {
  const router = useRouter();
  const [bildirimler, setBildirimler] = useState([]);
  const [filtre, setFiltre] = useState('Tümü');
  const [arama, setArama] = useState('');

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

  const filtreliListe = bildirimler.filter((item) => {
    const kategoriUygun = filtre === 'Tümü' || item.kategori === filtre;
    const aranan = arama.trim().toLocaleLowerCase('tr-TR');
    const metinUygun =
      item.baslik.toLocaleLowerCase('tr-TR').includes(aranan) ||
      item.aciklama.toLocaleLowerCase('tr-TR').includes(aranan);
    return kategoriUygun && metinUygun;
  });

  function kartOlustur({ item }) {
    const renk = durumRengiGetir(item.durum);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.kart,
          pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
        ]}
        onPress={() =>
          router.push({
            pathname: '/bildirim/[id]',
            params: { id: item.id },
          })
        }
      >
        <View style={styles.resimKapsayici}>
          <Image source={{ uri: item.fotograf }} style={styles.fotograf} />
          <View style={styles.kategoriRozet}>
            <Text style={styles.kategoriRozetYazi}>{item.kategori}</Text>
          </View>
        </View>

        <View style={styles.kartIcerik}>
          <View style={styles.ustSatir}>
            <Text style={styles.baslik} numberOfLines={1}>
              {item.baslik}
            </Text>
            <View style={[styles.durumRozet, { backgroundColor: renk.bg }]}>
              <Text style={[styles.durumRozetYazi, { color: renk.text }]}>
                {item.durum}
              </Text>
            </View>
          </View>

          <Text style={styles.aciklama} numberOfLines={2}>
            {item.aciklama}
          </Text>

          <View style={styles.altSatir}>
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.tarih}>
              {new Date(item.tarih).toLocaleString('tr-TR')}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.aramaKutu}>
        <Ionicons name="search" size={18} color="#64748B" />
        <TextInput
          style={styles.arama}
          value={arama}
          onChangeText={setArama}
          placeholder="Başlık veya açıklama ara..."
          placeholderTextColor="#94A3B8"
        />
        {arama.length > 0 && (
          <Pressable onPress={() => setArama('')}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </Pressable>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtreler}
        >
          {KATEGORILER.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFiltre(item)}
              style={[styles.filtre, filtre === item && styles.secili]}
            >
              <Text
                style={{
                  color: filtre === item ? '#FFFFFF' : '#334155',
                  fontWeight: '600',
                  fontSize: 13,
                }}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.sonuc}>
        {filtreliListe.length} bildirim listeleniyor
      </Text>

      <FlatList
        data={filtreliListe}
        renderItem={kartOlustur}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={styles.bos}>
            <Ionicons name="folder-open-outline" size={52} color="#94A3B8" />
            <Text style={styles.bosBaslik}>Kayıt bulunamadı</Text>
            <Text style={styles.bosAlt}>
              Farklı bir kategori seçebilir veya yeni bildirim oluşturabilirsiniz.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  aramaKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 14,
    height: 48,
    gap: 8,
  },
  arama: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
  },
  filtreler: {
    gap: 8,
  },
  filtre: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#E2E8F0',
    borderRadius: 20,
  },
  secili: {
    backgroundColor: '#145C50',
  },
  sonuc: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  resimKapsayici: {
    position: 'relative',
  },
  fotograf: {
    width: '100%',
    height: 175,
  },
  kategoriRozet: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  kategoriRozetYazi: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  kartIcerik: {
    padding: 15,
    gap: 8,
  },
  ustSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  baslik: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  durumRozet: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  durumRozetYazi: {
    fontSize: 12,
    fontWeight: '700',
  },
  aciklama: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
  },
  altSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  tarih: {
    fontSize: 12,
    color: '#64748B',
  },
  bos: {
    alignItems: 'center',
    paddingTop: 70,
    paddingHorizontal: 24,
    gap: 8,
  },
  bosBaslik: {
    fontSize: 17,
    fontWeight: '700',
    color: '#334155',
  },
  bosAlt: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
});