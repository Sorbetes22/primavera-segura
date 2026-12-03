import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';

/**
 * Título de sección. `description` es una frase corta que dice qué muestra la sección,
 * para que quien la vea por primera vez sepa cómo leerla.
 */
export function SectionHeader({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.titleRow}>
          <View style={styles.tick} />
          <Text accessibilityRole="header" style={typography.h2}>
            {title}
          </Text>
        </View>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} hitSlop={8}>
            <Text style={styles.action}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4, marginTop: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  tick: { width: 4, height: 16, borderRadius: 2, backgroundColor: colors.accent },
  action: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  description: { ...typography.hint, paddingLeft: spacing.md },
});
