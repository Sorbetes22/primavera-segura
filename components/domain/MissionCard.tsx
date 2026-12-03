import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatKm, SEVERITY_LABELS, STATUS_LABELS } from '@/lib/format';
import type { Mission, Severity } from '@/types/domain';

const STAMP: Record<Severity, string> = { alta: colors.danger, media: colors.warning, baja: colors.success };

/** R1 · Misión activa con estilo de ficha de bitácora: folio arriba y un "sello" con la severidad. */
export function MissionCard({ mission, onOpen }: { mission: Mission; onOpen: () => void }) {
  const { incident, brigade } = mission;
  const stamp = STAMP[incident.severity];
  return (
    <Card testID="mission-card" style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text style={styles.eyebrow}>TU MISIÓN ACTIVA</Text>
          <Text style={styles.folio}>Folio {incident.folio}</Text>
        </View>
        <View style={[styles.stamp, { borderColor: stamp }]} accessibilityLabel={`Severidad ${SEVERITY_LABELS[incident.severity]}`}>
          <Text style={[styles.stampText, { color: stamp }]}>{SEVERITY_LABELS[incident.severity]}</Text>
        </View>
      </View>
      <Text style={styles.title}>
        {incident.type === 'rescate' ? 'Rescate en' : 'Atención en'} {incident.zone}
      </Text>
      <Text style={styles.meta}>{incident.title}</Text>
      <View style={styles.row}>
        <View>
          <Text style={styles.stage}>{STATUS_LABELS[incident.status]}</Text>
          <Text style={styles.meta}>
            {brigade.members} integrantes · {formatKm(mission.distanceKm)}
          </Text>
        </View>
        <View style={styles.eta}>
          <Text style={styles.etaValue}>{mission.etaMinutes} min</Text>
          <Text style={styles.meta}>Llegada estimada</Text>
        </View>
      </View>
      <Button label="Ver misión y actualizar estado" icon="arrow-right" onPress={onOpen} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderLeftWidth: 4, borderLeftColor: colors.accent },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  eyebrow: { fontSize: 10, fontWeight: '800', color: colors.accent, letterSpacing: 0.8 },
  folio: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  stamp: { borderWidth: 2, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, transform: [{ rotate: '-6deg' }] },
  stampText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { fontSize: 20, fontFamily: fonts.display, color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.border,
    marginTop: spacing.xs,
  },
  stage: { fontSize: 14, fontWeight: '700', color: colors.text },
  eta: { alignItems: 'flex-end' },
  etaValue: { fontSize: 24, fontFamily: fonts.display, color: colors.primary },
});
