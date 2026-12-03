import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';

const masBosqueManu = require('../../assets/partners/mas-bosque-manu.png');
const bosqueLaPrimavera = require('../../assets/partners/bosque-la-primavera.png');
const bosqueLaPrimaveraSimbolo = require('../../assets/partners/bosque-la-primavera-simbolo.png');

/**
 * Logos del socio formador (Más Bosque Manu) y del Bosque La Primavera.
 * - block: bloque "En colaboración con" (inicio de sesión).
 * - header: junto al título en pantallas anchas.
 * - mini: en la línea superior del encabezado en pantallas angostas (el bosque se reduce a su símbolo).
 */
export function PartnerLogos({ variant = 'block', label = 'En colaboración con' }: { variant?: 'block' | 'header' | 'mini'; label?: string }) {
  if (variant === 'block') {
    return (
      <View style={styles.wrap} testID="partner-logos">
        <Text style={styles.label}>{label}</Text>
        <View style={styles.row}>
          <Image source={masBosqueManu} style={styles.mbm} resizeMode="contain" accessibilityRole="image" accessibilityLabel="Más Bosque Manu" />
          <View style={styles.divider} />
          <Image source={bosqueLaPrimavera} style={styles.blp} resizeMode="contain" accessibilityRole="image" accessibilityLabel="Bosque La Primavera" />
        </View>
      </View>
    );
  }
  const mini = variant === 'mini';
  return (
    <View style={styles.compactRow} testID="partner-logos-compact">
      <Image source={masBosqueManu} style={mini ? styles.mbmMini : styles.mbmHeader} resizeMode="contain" accessibilityRole="image" accessibilityLabel="Más Bosque Manu" />
      <View style={mini ? styles.dividerMini : styles.dividerHeader} />
      <Image
        source={mini ? bosqueLaPrimaveraSimbolo : bosqueLaPrimavera}
        style={mini ? styles.blpMini : styles.blpHeader}
        resizeMode="contain"
        accessibilityRole="image"
        accessibilityLabel="Bosque La Primavera"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6, color: colors.textSubtle, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  mbm: { width: 76, height: 76 },
  divider: { width: 1, height: 44, backgroundColor: colors.border },
  blp: { width: 153, height: 38 },
  compactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mbmHeader: { width: 42, height: 42 },
  dividerHeader: { width: 1, height: 26, backgroundColor: colors.border },
  blpHeader: { width: 113, height: 28 },
  mbmMini: { width: 26, height: 26 },
  dividerMini: { width: 1, height: 16, backgroundColor: colors.border },
  blpMini: { width: 25, height: 18 },
});
