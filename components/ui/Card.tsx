import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '@/constants/theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  tone?: 'default' | 'muted' | 'primary' | 'warning' | 'danger';
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

const tones = {
  default: { backgroundColor: colors.surface, borderColor: colors.border },
  muted: { backgroundColor: colors.surfaceMuted, borderColor: colors.surfaceMuted },
  primary: { backgroundColor: colors.primarySoft, borderColor: '#CFDDCD' },
  warning: { backgroundColor: colors.warningSoft, borderColor: '#EED7AE' },
  danger: { backgroundColor: colors.dangerSoft, borderColor: '#EFC9C2' },
};

export function Card({ children, onPress, tone = 'default', style, testID, accessibilityLabel }: CardProps) {
  const content = [styles.card, tone === 'default' && shadow, tones[tone], style];
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        testID={testID}
        style={({ pressed }) => [content, pressed && { opacity: 0.9 }]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View style={content} testID={testID} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg, gap: spacing.sm },
});
