import { useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { IncidentTags } from '@/components/domain';
import { LayerSheet } from '@/components/map/LayerSheet';
import { MapCanvas, type LayerKind } from '@/components/map/MapCanvas';
import { MapLegend } from '@/components/map/MapLegend';
import { TrailLegend, TrailList } from '@/components/map/TrailGuide';
import { Banner, Button, Card, ListRow, Screen, ScreenHeader, SearchBar, SectionHeader } from '@/components/ui';
import { colors, fonts, spacing } from '@/constants/theme';
import { useGeoIncidents, useMapLayers, useMyMission, useMyPosition, useRoute, useTrailSearch } from '@/hooks/queries';
import { formatKm, SEVERITY_LABELS } from '@/lib/format';
import { useServices } from '@/providers/ServicesProvider';
import type { GeoPoint, Incident } from '@/types/domain';

/**
 * R2 · Mapa operativo (02 Operación)
 * 1 Tap pin / Ver detalle → R4 · 2 Pin of another incident → R3 · 3 Iniciar ruta → route drawn
 * 4 Search / layers / zoom → map updates · 5 Tab Inicio → R1
 * FILES tiles (offline packs) · GEO incidents?bbox · GEO trails?q · API routes · DEVICE GPS
 */
export default function OperationalMap() {
  const router = useRouter();
  const params = useLocalSearchParams<{ modo?: string; centrar?: string; incidente?: string }>();
  const { files, drafts } = useServices();
  const pickMode = params.modo === 'ubicacion';

  const gps = useMyPosition();
  const mission = useMyMission();
  const incidents = useGeoIncidents('active');
  const layers = useMapLayers();
  const route = useRoute();

  const [query, setQuery] = useState('');
  const trails = useTrailSearch(query);
  const [visibleLayers, setVisibleLayers] = useState<LayerKind[]>(['forest', 'trail', 'road', 'stream', 'evacuation']);
  const [layersOpen, setLayersOpen] = useState(false);
  const [pickedId, setSelectedId] = useState<string | null>(params.incidente ?? null);
  const [manualFocus, setFocus] = useState<GeoPoint | null>(null);
  const [picked, setPicked] = useState<GeoPoint | null>(null);
  const [trailId, setTrailId] = useState<string | null>(null);

  const missionIncidentId = mission.data?.data?.incidentId;
  const all = useMemo(() => incidents.data?.data ?? [], [incidents.data]);

  // Links from R1/R4 change the params of an already-mounted tab: reset local choices.
  const [prevParams, setPrevParams] = useState(`${params.incidente}|${params.centrar}`);
  if (`${params.incidente}|${params.centrar}` !== prevParams) {
    setPrevParams(`${params.incidente}|${params.centrar}`);
    setSelectedId(params.incidente ?? null);
    setFocus(null);
  }
  // The responder's mission is selected by default; "Centrar mapa" focuses the GPS fix.
  const selectedId = pickedId ?? missionIncidentId ?? null;
  const focus = manualFocus ?? (params.centrar && gps.data ? gps.data : null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return all.filter((i) => [i.folio, i.title, i.zone].some((f) => f.toLowerCase().includes(q)));
  }, [query, all]);

  // Estilo "mapa primero": el mapa ocupa más de media pantalla y abajo va la lista de lo cercano.
  const { height: windowHeight } = useWindowDimensions();
  const mapHeight = Math.max(pickMode ? 380 : 330, Math.round(windowHeight * 0.55));
  const nearby = useMemo(() => {
    const here = gps.data;
    return all
      .filter((i) => i.id !== selectedId)
      .map((i) => ({ incident: i, km: here ? distanceKm(here, i.location) : null }))
      .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
      .slice(0, 3);
  }, [all, gps.data, selectedId]);

  const selected = all.find((i) => i.id === selectedId) ?? null;
  const isOther = selected && selected.id !== missionIncidentId;

  const selectIncident = (i: Incident) => {
    setSelectedId(i.id);
    setFocus(i.location);
    route.reset();
  };

  const startRoute = () => {
    if (!selected || !gps.data) return;
    route.mutate({ from: gps.data, to: selected.location });
  };

  const usePicked = async () => {
    const loc = picked ?? gps.data;
    if (!loc) return;
    await drafts.patch({ location: { lat: loc.lat, lng: loc.lng, accuracy: loc.accuracy ?? 5 } });
    router.navigate('/responder/incidentes/nuevo');
  };

  return (
    <Screen header={<ScreenHeader eyebrow="La Primavera · Operación / Rescatista" title="Mapa operativo" subtitle="Senderos, accesos e incidentes georreferenciados" />}>
      {pickMode ? (
        <Banner tone="info" icon="map-pin" title="Ajustar ubicación" message="Toca el mapa para colocar la ubicación del incidente." testID="pick-banner" />
      ) : null}

      <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar sendero, zona o incidente" testID="map-search" />
      {matches.length || trails.data?.length ? (
        <Card style={styles.results}>
          {matches.map((i) => (
            <ListRow key={i.id} icon="alert-triangle" title={`${i.folio} · ${i.title}`} subtitle={i.zone} onPress={() => (selectIncident(i), setQuery(''))} />
          ))}
          {trails.data?.map((t) => (
            <ListRow
              key={t.id}
              icon="git-commit"
              title={t.name}
              subtitle={t.kind === 'trail' ? 'Sendero' : 'Camino'}
              onPress={() => {
                setFocus(t.coords[Math.floor(t.coords.length / 2)]);
                setQuery('');
              }}
            />
          ))}
        </Card>
      ) : null}

      <MapCanvas
        height={mapHeight}
        selectedTrailId={trailId}
        focus={focus}
        me={gps.data ?? null}
        incidents={pickMode ? [] : all}
        selectedIncidentId={selectedId}
        onIncidentPress={selectIncident}
        layers={layers.data?.data ?? []}
        visibleLayers={visibleLayers}
        route={route.data?.path ?? null}
        tileUrlTemplate={files.tileUrlTemplate()}
        picked={pickMode ? picked : null}
        onMapPress={pickMode ? setPicked : undefined}
        showControls
        onLayersPress={() => setLayersOpen(true)}
        onLocatePress={() => gps.data && setFocus({ ...gps.data })}
      />
      <MapLegend />
      <TrailLegend />

      {pickMode ? (
        <Button label="Usar esta ubicación" icon="check" disabled={!picked && !gps.data} onPress={usePicked} />
      ) : selected ? (
        <Card testID="selected-incident">
          <IncidentTags incident={selected} />
          <Text style={styles.title}>{selected.title}</Text>
          <Text style={styles.meta}>
            {selected.folio} · {selected.zone}
          </Text>
          {route.data ? (
            <Banner tone="success" icon="navigation" message={`Ruta trazada · ${formatKm(route.data.distanceKm)} · ${route.data.etaMinutes} min a pie`} testID="route-info" />
          ) : null}
          {route.isError ? <Banner tone="danger" message="No pudimos calcular la ruta. Revisa tu conexión." /> : null}
          <View style={styles.row}>
            <Button label="Ver detalle" variant="secondary" compact style={styles.flex} onPress={() => router.push(`/incidentes/${selected.id}`)} />
            {isOther ? (
              <Button
                label="Ver en la lista"
                variant="secondary"
                compact
                style={styles.flex}
                onPress={() => router.navigate({ pathname: '/responder/incidentes', params: { q: selected.zone } })}
              />
            ) : null}
          </View>
          {!route.data ? (
            <Button
              label={`Iniciar ruta al incidente${mission.data?.data && !isOther ? ` · ${formatKm(mission.data.data.distanceKm)}` : ''}`}
              icon="navigation"
              loading={route.isPending}
              disabled={!gps.data}
              onPress={startRoute}
            />
          ) : null}
        </Card>
      ) : null}

      {!pickMode && nearby.length ? (
        <Card style={styles.sheet} testID="nearby-incidents">
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Cerca de ti</Text>
          <Text style={styles.meta}>Otros incidentes activos, del más cercano al más lejano. Toca uno para verlo en el mapa.</Text>
          {nearby.map(({ incident: i, km }) => (
            <ListRow
              key={i.id}
              icon="alert-triangle"
              danger={i.severity === 'alta'}
              title={i.title}
              subtitle={`${SEVERITY_LABELS[i.severity]} · ${i.zone}`}
              value={km !== null ? formatKm(km) : undefined}
              onPress={() => selectIncident(i)}
            />
          ))}
        </Card>
      ) : null}

      {!pickMode ? (
        <>
          <SectionHeader
            title="Rutas del bosque"
            description="Rutas reales de La Primavera. Toca una para verla resaltada en el mapa. Primero aparecen las de mayor riesgo."
          />
          <TrailList
            selectedId={trailId}
            onSelect={(t) => {
              setTrailId(t.id === trailId ? null : t.id);
              const seg = t.segments[0];
              setFocus(seg[Math.floor(seg.length / 2)]);
            }}
          />
        </>
      ) : null}

      <LayerSheet visible={layersOpen} value={visibleLayers} onChange={setVisibleLayers} onClose={() => setLayersOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  results: { paddingVertical: 0, gap: 0 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  sheet: { borderTopLeftRadius: 18, borderTopRightRadius: 18, gap: 2, paddingBottom: spacing.sm },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.xs },
  sheetTitle: { fontSize: 16, fontFamily: fonts.display, color: colors.text },
});

/** Distancia aproximada en km entre dos puntos (fórmula de haversine). */
function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
