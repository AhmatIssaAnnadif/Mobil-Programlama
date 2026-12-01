import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Buton({
  baslik,
  onPress,
  renk = '#145C50',
  ikon,
  disabled = false,
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.buton,
        { backgroundColor: renk },
        {
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.icerik}>
        {ikon && <Ionicons name={ikon} size={20} color="#FFFFFF" />}
        <Text style={styles.yazi}>{baslik}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginVertical: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  icerik: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yazi: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});