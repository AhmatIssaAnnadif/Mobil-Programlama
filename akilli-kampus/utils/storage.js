import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const ANAHTAR = 'kampus_bildirimleri';

export async function bildirimleriGetir() {
  const veri = await AsyncStorage.getItem(ANAHTAR);
  return veri ? JSON.parse(veri) : [];
}

export async function bildirimKaydet(bildirim) {
  const mevcutBildirimler = await bildirimleriGetir();
  const yeniListe = [bildirim, ...mevcutBildirimler];
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));
}

export async function bildirimGetir(id) {
  const liste = await bildirimleriGetir();
  return liste.find((item) => item.id === id);
}

export async function bildirimSil(id) {
  const liste = await bildirimleriGetir();
  const silinecek = liste.find((item) => item.id === id);
  const yeniListe = liste.filter((item) => item.id !== id);
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));

  if (silinecek?.fotograf) {
    try {
      await FileSystem.deleteAsync(silinecek.fotograf, { idempotent: true });
    } catch (hata) {
      console.log('Fotoğraf silinemedi:', hata);
    }
  }
}

export async function fotografKaydet(uri, id) {
  const klasor = FileSystem.documentDirectory + 'bildirimler/';
  await FileSystem.makeDirectoryAsync(klasor, { intermediates: true });
  const uzanti =
    uri.split('?')[0].match(/\.[a-zA-Z0-9]+$/)?.[0] || '.jpg';
  const yeniYol = klasor + id + uzanti;
  await FileSystem.copyAsync({
    from: uri,
    to: yeniYol,
  });
  return yeniYol;
}

export async function bildirimDurumGuncelle(id, yeniDurum) {
  const liste = await bildirimleriGetir();
  const guncelListe = liste.map((item) =>
    item.id === id ? { ...item, durum: yeniDurum } : item
  );
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(guncelListe));
  return guncelListe.find((item) => item.id === id) || null;
}