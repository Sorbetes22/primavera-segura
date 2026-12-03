import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';
import { Icon } from './Icon';
import { PartnerLogos } from './PartnerLogos';

/** A partir de este ancho los logos van junto al título; debajo, en la línea del breadcrumb. */
const WIDE_HEADER = 520;

export interface ScreenHeaderProps {
  /** Breadcrumb, e.g. "LA PRIMAVERA · INICIO / RESCATISTA". */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  /** Muestra los logos de Más Bosque Manu y del Bosque La Primavera. */
  partners?: boolean;
}

export function ScreenHeader({ eyebrow, title, subtitle, onBack, right, partners = false }: ScreenHeaderProps) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_HEADER;
  const eyebrowText = eyebrow ? <Text style={[styles.eyebrow, partners && !wide && styles.eyebrowFlex]}>{eyebrow.toUpperCase()}</Text> : null;
  return (
    <View style={styles.wrap}>
      {partners && !wide ? (
        <View style={styles.eyebrowRow}>
          {eyebrowText ?? <View style={styles.eyebrowFlex} />}
          <PartnerLogos variant="mini" />
        </View>
      ) : (
        eyebrowText
      )}
      <View style={styles.row}>
        {onBack ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={onBack} hitSlop={12} style={styles.back}>
            <Icon name="arrow-left" size={22} />
          </Pressable>
        ) : null}
        <View style={styles.titles}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {partners && wide ? <PartnerLogos variant="header" /> : null}
        {right ?? <Icon name="bell" size={20} color={colors.textMuted} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, paddingBottom: spacing.sm },
  eyebrow: typography.eyebrow,
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrowFlex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { paddingRight: 2 },
  titles: { flex: 1 },
  title: typography.title,
  subtitle: { ...typography.caption, marginTop: 2 },
});
