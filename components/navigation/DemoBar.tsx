import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { colors, radius } from '@/constants/theme';
import { useOnline } from '@/hooks/useSyncStatus';
import { useServices } from '@/providers/ServicesProvider';

/**
 * Barra flotante solo para la presentación: muestra que es una demo, deja simular que no hay señal
 * con un toque (para enseñar que mapa, protocolos y checklist siguen funcionando) y abre la guía.
 */
export function DemoBar() {
  const { demoMode, setSimulatedOffline } = useServices();
  const online = useOnline();
  const router = useRouter();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  if (!demoMode || process.env.NODE_ENV === 'test' || path === '/guia-demo' || path === '/bienvenida') return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 150 }]}>
      <View style={styles.bar}>
        <Text style={styles.demo}>DEMO</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: !online }}
          accessibilityLabel="Simular sin señal"
          onPress={() => setSimulatedOffline(online)}
          style={[styles.btn, !online && styles.btnOff]}
        >
          <Icon name={online ? 'wifi' : 'wifi-off'} size={16} color={online ? colors.primary : '#FFFFFF'} />
          <Text style={[styles.btnText, !online && styles.btnTextOff]}>{online ? 'Señal' : 'Sin señal'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Guía de la demo" onPress={() => router.push('/guia-demo')} style={styles.btn}>
          <Icon name="book-open" size={16} color={colors.primary} />
          <Text style={styles.btnText}>Guía</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Pestaña vertical pegada al borde derecho: no tapa botones de pie de pantalla ni la barra de pestañas.
const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 0, zIndex: 50 },
  bar: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.md,
    borderBottomLeftRadius: radius.md,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: -1, height: 2 },
    elevation: 4,
  },
  demo: { fontSize: 9, fontWeight: '800', color: colors.accent, letterSpacing: 0.6 },
  btn: { alignItems: 'center', gap: 2, width: 46, paddingVertical: 5, borderRadius: radius.sm, backgroundColor: colors.primarySoft },
  btnOff: { backgroundColor: colors.danger },
  btnText: { fontSize: 9, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  btnTextOff: { color: '#FFFFFF' },
});
