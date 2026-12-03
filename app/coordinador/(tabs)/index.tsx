import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { AlertComposer, DataConfidenceAlert } from '@/components/domain';
import { Card, ChipGroup, DemoNotice, ErrorState, Icon, KpiCard, LoadingState, Screen, ScreenHeader, SectionHeader } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useBrigades, useStatsSummary } from '@/hooks/queries';
import { useSession } from '@/providers/AuthProvider';
import { LogoutButton } from '@/components/navigation/LogoutButton';
import { PERIODS, type PeriodKey } from '@/constants/periods';

/**
 * C1 · Resumen operativo (03 Coordinación)
 * 1 Comparar → C2 · 2 Asignar → C4 · 3 Tab Zonas → C3 · 4 Tab Informes → C5 · 5 Too little data → data-confidence alert
 * API GET /stats/summary · GEO aggregations by zone / interval · API GET /brigades?status=available
 */
export default function CoordinatorDashboard() {
  const router = useRouter();
  const session = useSession();
  const [period, setPeriod] = useState<PeriodKey>('mes');
  const p = PERIODS[period];
  const summary = useStatsSummary(p.from, p.to);
  const available = useBrigades('available');
  const s = summary.data;
  const firstName = session.claims.name.split(' ')[0];
  const availableNames = (available.data ?? []).map((b) => b.name.replace('Brigada ', ''));

  return (
    <Screen
      refreshing={summary.isFetching}
      onRefresh={() => void summary.refetch()}
      header={<ScreenHeader eyebrow="La Primavera · Coordinación / Coordinador" title="Resumen operativo" subtitle={`Hola, ${firstName} · Lunes 19 de octubre`} partners right={<LogoutButton />} />}
    >
      <View style={styles.periodBox}>
        <Text style={styles.periodLabel}>Ver datos de:</Text>
        <ChipGroup<PeriodKey>
          accessibilityLabel="Periodo"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'mes', label: PERIODS.mes.label },
            { value: 'semana', label: 'Semana' },
            { value: 'hoy', label: 'Hoy' },
          ]}
        />
      </View>
      <DemoNotice />
      <AlertComposer />

      {summary.isLoading ? (
        <LoadingState label="Calculando resumen…" />
      ) : summary.isError || !s ? (
        <ErrorState message="No pudimos calcular el resumen en menos de 5 s." onRetry={() => void summary.refetch()} />
      ) : (
        <>
          <DataConfidenceAlert sampleSize={s.sampleSize} />
          <Text style={styles.group}>Ahora mismo en el bosque</Text>
          <View style={styles.grid}>
            <KpiCard
              testID="kpi-active"
              icon="alert-triangle"
              label="Incidentes activos"
              value={s.activeIncidents}
              caption={`${s.highSeverity} de severidad alta`}
              hint="Casos abiertos que todavía necesitan atención."
              tone="danger"
            />
            <KpiCard
              testID="kpi-brigades"
              icon="users"
              label="Brigadas en campo"
              value={`${s.brigadesInField} / ${s.brigadesTotal}`}
              caption={`${s.membersInField} de ${s.membersTotal} integrantes`}
              hint={`Equipos atendiendo un caso ahora, de los ${s.brigadesTotal} que hay.`}
              tone="primary"
            />
          </View>
          <Text style={styles.group}>En el periodo elegido</Text>
          <View style={styles.grid}>
            <KpiCard
              testID="kpi-reports"
              icon="file-text"
              label="Reportados en el periodo"
              value={s.reportsInPeriod}
              caption={`+${s.reportsDeltaPct} % vs. periodo anterior`}
              hint="Todos los incidentes registrados en esas fechas."
            />
            <KpiCard
              testID="kpi-response"
              icon="clock"
              label="Respuesta promedio"
              value={`${s.avgResponseMinutes} min`}
              caption={`${Math.abs(s.avgResponseDeltaMinutes)} min ${s.avgResponseDeltaMinutes <= 0 ? 'menos' : 'más'} que el periodo anterior`}
              hint="Lo que tarda en promedio la respuesta desde que llega el reporte."
              tone="primary"
            />
          </View>

          <SectionHeader
            title="Incidencia del periodo"
            description="Cuántos incidentes hubo en cada tramo de fechas. La barra oscura es el tramo más reciente."
            actionLabel="Comparar →"
            onAction={() => router.push('/coordinador/comparacion')}
          />
          <Card>
            <Text style={styles.caption}>Incidentes por intervalo · {p.label}</Text>
            <BarChart data={s.intervals} title="Incidentes por intervalo" testID="bar-chart" />
          </Card>

          <SectionHeader title="Estado de la respuesta" description="En qué etapa va cada incidente del periodo, de pendiente a cerrado. El porcentaje del centro son los ya cerrados." />
          <Card>
            <DonutChart
              testID="donut-chart"
              slices={[
                { label: 'Cerrados', value: s.response.cerrados, color: colors.primary },
                { label: 'En atención', value: s.response.enAtencion, color: colors.info },
                { label: 'Asignados', value: s.response.asignados, color: colors.primaryTint },
                { label: 'Pendientes', value: s.response.pendientes, color: colors.warning },
              ]}
            />
          </Card>
        </>
      )}

      <Card tone="primary" onPress={() => router.navigate('/coordinador/brigadas')} accessibilityLabel="Asignar →" testID="available-brigades">
        <View style={styles.row}>
          <Icon name="users" color={colors.primary} />
          <View style={styles.flex}>
            <Text style={styles.strong}>
              {availableNames.length} {availableNames.length === 1 ? 'brigada disponible' : 'brigadas disponibles'}
            </Text>
            <Text style={styles.caption}>{availableNames.length ? `${availableNames.join(' y ')} · Listas para asignar` : 'Todas en campo'}</Text>
          </View>
          <Text style={styles.link}>Asignar →</Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  periodBox: { gap: 6 },
  periodLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  group: { fontSize: 12, fontWeight: '700', color: colors.accent, letterSpacing: 0.3, marginBottom: -spacing.sm },
  grid: { flexDirection: 'row', gap: spacing.md },
  caption: { fontSize: 12, color: colors.textMuted },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  flex: { flex: 1 },
  strong: { fontSize: 14, fontWeight: '700', color: colors.text },
  link: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
