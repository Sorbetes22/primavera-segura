import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { Icon } from './Icon';

/** "Datos demostrativos · Sin uso operativo" strip shown across the mockups. */
export function DemoNotice({ text = 'Datos demostrativos · Sin uso operativo' }: { text?: string }) {
  return (
    <View style={styles.box}>
      <Icon name="info" size={13} color={colors.textSubtle} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

// Aviso discreto (borde punteado): está presente pero no compite con los datos.
const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: { fontSize: 12, color: colors.textMuted, flexShrink: 1 },
});
