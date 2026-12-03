import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { Tag, type TagTone } from '@/components/ui/Tag';
import { DIFFICULTY_WIDTH, LEVEL_LABELS, TRAILS, USE_COLORS, USE_DESCRIPTIONS, USE_LABELS, type Level, type Trail, type TrailUse } from '@/constants/forestMap';
import { colors, fonts, spacing } from '@/constants/theme';

const LEVEL_TONE: Record<Level, TagTone> = { baja: 'success', media: 'warning', alta: 'danger' };
const RISK_ORDER: Record<Level, number> = { alta: 0, media: 1, baja: 2 };
/** Superficies tal como vienen de OpenStreetMap, en español. */
const SURFACE_LABELS: Record<string, string> = {
  dirt: 'tierra',
  ground: 'tierra',
  earth: 'tierra',
  fine_gravel: 'grava fina',
  gravel: 'grava',
  unpaved: 'sin pavimentar',
  sand: 'arena',
  rock: 'roca',
  obsidiana: 'obsidiana',
};

/** Leyenda de las rutas: color = uso, grosor = dificultad. */
export function TrailLegend() {
  return (
    <View style={styles.legend} accessibilityLabel="Leyenda de rutas">
      <View style={styles.legendRow}>
        <Text style={styles.legendTitle}>Rutas</Text>
        {(Object.keys(USE_LABELS) as TrailUse[]).map((u) => (
          <View key={u} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: USE_COLORS[u] }]} />
            <Text style={styles.legendLabel}>{USE_LABELS[u]}</Text>
          </View>
        ))}
      </View>
      <View style={styles.legendRow}>
        <Text style={styles.legendTitle}>Dificultad</Text>
        {(['baja', 'media', 'alta'] as Level[]).map((l) => (
          <View key={l} style={styles.legendItem}>
            <View style={[styles.swatch, { height: DIFFICULTY_WIDTH[l], backgroundColor: colors.textMuted }]} />
            <Text style={styles.legendLabel}>{LEVEL_LABELS[l]}</Text>
          </View>
        ))}
        <Text style={styles.legendNote}>Línea más gruesa = más difícil · Gris punteado = brecha sin nombre</Text>
      </View>
      <View style={styles.legendRow}>
        <Text style={styles.legendTitle}>Emergencia</Text>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: '#B23A2E' }]} />
          <Text style={styles.legendLabel}>Ruta de evacuación</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.meetingSwatch} />
          <Text style={styles.legendLabel}>Punto de reunión</Text>
        </View>
        <Text style={styles.legendNote}>De ejemplo para la demo: falta validarlos con el OPD del bosque.</Text>
      </View>
    </View>
  );
}

type UseFilter = TrailUse | 'todas';

/**
 * Lista de rutas reales del bosque con su uso, dificultad y riesgo. Al tocar una se resalta en el mapa.
 * Se ordena de mayor a menor riesgo para que lo más delicado aparezca primero.
 */
export function TrailList({ selectedId, onSelect }: { selectedId?: string | null; onSelect: (t: Trail) => void }) {
  const [filter, setFilter] = useState<UseFilter>('todas');
  const [showAll, setShowAll] = useState(false);
  const list = useMemo(
    () =>
      TRAILS.filter((t) => filter === 'todas' || t.use === filter).sort(
        (a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || a.name.localeCompare(b.name),
      ),
    [filter],
  );
  const counts = useMemo(() => {
    const c: Record<TrailUse, number> = { senderismo: 0, ciclismo: 0, compartida: 0 };
    TRAILS.forEach((t) => (c[t.use] += 1));
    return c;
  }, []);
  const visible = showAll ? list : list.slice(0, 8);

  return (
    <View style={styles.wrap} testID="trail-list">
      <ChipGroup<UseFilter>
        accessibilityLabel="Filtrar rutas por uso"
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setShowAll(false);
        }}
        options={[
          { value: 'todas', label: 'Todas', count: TRAILS.length },
          { value: 'compartida', label: 'Compartidas', count: counts.compartida },
          { value: 'ciclismo', label: 'Ciclismo', count: counts.ciclismo },
          { value: 'senderismo', label: 'Senderismo', count: counts.senderismo },
        ]}
      />
      {filter !== 'todas' ? <Text style={styles.useNote}>{USE_DESCRIPTIONS[filter]}</Text> : null}
      {list.length === 0 ? (
        <Text style={styles.useNote}>En OpenStreetMap no hay rutas marcadas solo para senderismo dentro del bosque.</Text>
      ) : null}
      {visible.map((t) => {
        const selected = t.id === selectedId;
        return (
          <Card key={t.id} onPress={() => onSelect(t)} accessibilityLabel={`Ruta ${t.name}`} testID={`trail-${t.id}`} style={[styles.row, selected && styles.rowSelected]}>
            <View style={styles.head}>
              <View style={[styles.useBar, { backgroundColor: USE_COLORS[t.use] }]} />
              <View style={styles.flex}>
                <Text style={styles.name}>
                  {t.name}
                  {t.closed ? ' (cerrada)' : ''}
                </Text>
                <Text style={styles.meta}>
                  {USE_LABELS[t.use]} · {t.km.toFixed(1)} km{t.surface ? ` · ${SURFACE_LABELS[t.surface] ?? t.surface}` : ''}
                </Text>
              </View>
            </View>
            <View style={styles.tags}>
              <Tag tone={LEVEL_TONE[t.difficulty]} label={`Dificultad ${LEVEL_LABELS[t.difficulty].toLowerCase()}`} />
              <Tag tone={LEVEL_TONE[t.risk]} label={`Riesgo ${LEVEL_LABELS[t.risk].toLowerCase()}`} />
            </View>
            {selected ? (
              <View style={styles.detail}>
                <Text style={styles.detailText}>Ya está resaltada en el mapa de arriba.</Text>
                <Text style={styles.detailText}>Por qué este riesgo: {t.riskReasons.join(', ')}.</Text>
                <Text style={styles.detailText}>
                  {t.difficultySource === 'estimada'
                    ? 'Dificultad estimada por longitud y tipo de camino (OpenStreetMap no la indica).'
                    : `Dificultad según OpenStreetMap (${t.difficultySource}).`}
                </Text>
              </View>
            ) : null}
          </Card>
        );
      })}
      {list.length > 8 ? (
        <Pressable accessibilityRole="button" onPress={() => setShowAll(!showAll)} style={styles.more}>
          <Text style={styles.moreText}>{showAll ? 'Ver menos' : `Ver las ${list.length} rutas`}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { gap: 6 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  legendTitle: { fontSize: 12, fontWeight: '700', color: colors.text },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 18, height: 4, borderRadius: 2 },
  legendLabel: { fontSize: 12, color: colors.textMuted },
  meetingSwatch: { width: 12, height: 12, borderRadius: 3, backgroundColor: '#2F6A84' },
  legendNote: { fontSize: 11, color: colors.textSubtle, width: '100%' },
  wrap: { gap: spacing.sm },
  useNote: { fontSize: 12, color: colors.textMuted },
  row: { paddingVertical: spacing.md, gap: 6 },
  rowSelected: { borderColor: colors.accent, borderWidth: 2 },
  head: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  useBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  flex: { flex: 1 },
  name: { fontSize: 15, fontFamily: fonts.displaySemi, color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  tags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  detail: { gap: 2, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border },
  detailText: { fontSize: 12, lineHeight: 17, color: colors.text },
  more: { alignSelf: 'center', padding: spacing.sm },
  moreText: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
