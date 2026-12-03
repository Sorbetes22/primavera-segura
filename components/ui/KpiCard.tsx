import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing, typography } from '@/constants/theme';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';

/**
 * Indicador con su número grande, un dato de apoyo (caption) y, opcionalmente, una frase corta
 * que explica qué significa (hint). La franja de color a la izquierda indica el tipo de dato.
 */
export function KpiCard({
  label,
  value,
  caption,
  hint,
  icon,
  tone = 'default',
  testID,
}: {
  label: string;
  value: string | number;
  caption?: string;
  hint?: string;
  icon?: IconName;
  tone?: 'default' | 'danger' | 'primary';
  testID?: string;
}) {
  const color = tone === 'danger' ? colors.danger : tone === 'primary' ? colors.primary : colors.text;
  const stripe = tone === 'danger' ? colors.danger : tone === 'primary' ? colors.primary : colors.accent;
  return (
    <Card style={styles.card} testID={testID} accessibilityLabel={`${label}: ${value}`}>
      <View style={[styles.stripe, { backgroundColor: stripe }]} />
      <View style={styles.head}>
        {icon ? <Icon name={icon} size={14} color={stripe} /> : null}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={[typography.kpi, { color }]}>{value}</Text>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: 4, minWidth: 140, paddingLeft: spacing.lg + 2, overflow: 'hidden' },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontSize: 13, fontFamily: fonts.displaySemi, color: colors.text },
  caption: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  hint: { ...typography.hint, marginTop: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
});
