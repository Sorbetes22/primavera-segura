import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatTime } from '@/lib/format';
import { useServices } from '@/providers/ServicesProvider';
import { readJson, writeJson } from '@/services/device/storage';

/** Lo que el rescatista revisa antes de salir a campo. */
export const CHECK_ITEMS = [
  { id: 'botiquin', label: 'Botiquín completo' },
  { id: 'radio', label: 'Radio con batería' },
  { id: 'agua', label: 'Agua y linterna' },
  { id: 'epp', label: 'Equipo de protección (guantes, casco)' },
] as const;

interface ShiftState {
  checked: string[];
  /** Hora en que pasó lista en base (ISO). */
  presentAt: string | null;
}

const EMPTY: ShiftState = { checked: [], presentAt: null };

function todayKey() {
  return `shift-checklist:${new Date().toISOString().slice(0, 10)}`;
}

/**
 * "Antes de salir": checklist de equipo y pase de lista del turno.
 * Se guarda en el celular (un registro por día), así que funciona sin señal.
 */
export function ShiftChecklist() {
  const { storage } = useServices();
  const [state, setState] = useState<ShiftState>(EMPTY);

  useEffect(() => {
    let alive = true;
    void readJson<ShiftState>(storage, todayKey(), EMPTY).then((s) => alive && setState(s));
    return () => {
      alive = false;
    };
  }, [storage]);

  const save = (next: ShiftState) => {
    setState(next);
    void writeJson(storage, todayKey(), next);
  };

  const toggle = (id: string) =>
    save({ ...state, checked: state.checked.includes(id) ? state.checked.filter((c) => c !== id) : [...state.checked, id] });

  const done = state.checked.length;
  return (
    <Card testID="shift-checklist">
      <View style={styles.head}>
        <Text style={styles.title}>Antes de salir</Text>
        <Text style={styles.count}>
          {done} de {CHECK_ITEMS.length}
        </Text>
      </View>
      {CHECK_ITEMS.map((item) => {
        const on = state.checked.includes(item.id);
        return (
          <Pressable
            key={item.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={item.label}
            onPress={() => toggle(item.id)}
            style={styles.item}
          >
            <View style={[styles.box, on && styles.boxOn]}>{on ? <Icon name="check" size={13} color="#FFFFFF" /> : null}</View>
            <Text style={[styles.label, on && styles.labelOn]}>{item.label}</Text>
          </Pressable>
        );
      })}
      <View style={styles.divider} />
      {state.presentAt ? (
        <View style={styles.present} testID="roll-call-done">
          <Icon name="user-check" size={16} color={colors.success} />
          <Text style={styles.presentText}>Pasaste lista en base a las {formatTime(state.presentAt)}</Text>
        </View>
      ) : (
        <Button label="Pasar lista: estoy en base" icon="user-check" variant="secondary" compact onPress={() => save({ ...state, presentAt: new Date().toISOString() })} testID="roll-call" />
      )}
      <Text style={styles.note}>Se guarda en tu celular, aunque no tengas señal.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontSize: 16, fontFamily: fonts.display, color: colors.text },
  count: { fontSize: 12, fontWeight: '700', color: colors.accent },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 6 },
  box: { width: 20, height: 20, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { fontSize: 14, color: colors.text },
  labelOn: { color: colors.textMuted, textDecorationLine: 'line-through' },
  divider: { height: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.border, marginVertical: 4 },
  present: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  presentText: { fontSize: 13, fontWeight: '600', color: colors.success },
  note: { fontSize: 11, color: colors.textSubtle },
});
