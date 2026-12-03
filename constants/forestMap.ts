import type { GeoPoint, LineFeature } from '@/types/domain';
import raw from '@/data/bosque-la-primavera.json';

/**
 * Cartografía real del Área de Protección de Flora y Fauna La Primavera.
 * Fuente: © colaboradores de OpenStreetMap (licencia ODbL), descargada con Overpass y procesada con
 * scripts/build-trails.py. Viene dentro de la app, así que el mapa se dibuja aunque no haya internet.
 */
export type TrailUse = 'senderismo' | 'ciclismo' | 'compartida';
export type Level = 'baja' | 'media' | 'alta';

export interface Trail {
  id: string;
  name: string;
  /** Tipo de camino en OSM: path (vereda) o track (brecha). */
  kind: string;
  use: TrailUse;
  difficulty: Level;
  /** De dónde sale la dificultad: etiqueta mtb:scale / sac_scale de OSM, o "estimada" por longitud y tipo. */
  difficultySource: string;
  risk: Level;
  riskReasons: string[];
  km: number;
  surface?: string | null;
  closed: boolean;
  segments: GeoPoint[][];
}

type Tuple = [number, number];
const toPoints = (pts: Tuple[]): GeoPoint[] => pts.map(([lat, lng]) => ({ lat, lng }));

export const TRAILS: Trail[] = (raw.trails as (Omit<Trail, 'segments' | 'use' | 'difficulty' | 'risk'> & { use: string; difficulty: string; risk: string; segments: Tuple[][] })[]).map((t) => ({
  ...t,
  use: t.use as TrailUse,
  difficulty: t.difficulty as Level,
  risk: t.risk as Level,
  segments: t.segments.map(toPoints),
}));

const TRAIL_BY_FEATURE = new Map<string, Trail>();
TRAILS.forEach((t) => t.segments.forEach((_, i) => TRAIL_BY_FEATURE.set(`${t.id}-${i}`, t)));

/** La ruta a la que pertenece un segmento del mapa (o undefined si es una brecha sin nombre, camino o arroyo). */
export function trailForFeature(featureId: string): Trail | undefined {
  return TRAIL_BY_FEATURE.get(featureId);
}

/**
 * DEMO: rutas de evacuación y puntos de reunión de ejemplo, sobre caminos reales del bosque.
 * No son oficiales; hay que sustituirlos por los del OPD Bosque La Primavera / Protección Civil.
 */
const EVAC_ROADS = [9, 1, 61, 28];
export const EVACUATION_ROUTES: LineFeature[] = EVAC_ROADS.map((idx, i) => ({
  id: `evacuacion-${i}`,
  name: `Ruta de evacuación ${i + 1} (demo)`,
  kind: 'evacuation' as const,
  coords: toPoints((raw.roads as Tuple[][])[idx]),
}));

export interface MeetingPoint {
  id: string;
  name: string;
  point: GeoPoint;
}
export const MEETING_POINTS: MeetingPoint[] = [
  { id: 'reunion-a', name: 'Punto de reunión A (demo)', point: { lat: 20.6167, lng: -103.50799 } },
  { id: 'reunion-b', name: 'Punto de reunión B (demo)', point: { lat: 20.65155, lng: -103.51173 } },
  { id: 'reunion-c', name: 'Punto de reunión C (demo)', point: { lat: 20.67515, lng: -103.51465 } },
  { id: 'reunion-d', name: 'Punto de reunión D (demo)', point: { lat: 20.6, lng: -103.65217 } },
];

/** Todas las capas del bosque en el formato que usa el mapa (límite, rutas, brechas, caminos y arroyos). */
export const FOREST_LAYERS: LineFeature[] = [
  ...(raw.boundary as Tuple[][]).map((b, i) => ({ id: `limite-${i}`, name: 'Bosque La Primavera', kind: 'forest' as const, coords: toPoints(b) })),
  ...(raw.streams as Tuple[][]).map((s, i) => ({ id: `arroyo-${i}`, name: '', kind: 'stream' as const, coords: toPoints(s) })),
  ...(raw.roads as Tuple[][]).map((r, i) => ({ id: `camino-${i}`, name: '', kind: 'road' as const, coords: toPoints(r) })),
  ...(raw.paths as Tuple[][]).map((p, i) => ({ id: `brecha-${i}`, name: '', kind: 'trail' as const, coords: toPoints(p) })),
  ...TRAILS.flatMap((t) => t.segments.map((coords, i) => ({ id: `${t.id}-${i}`, name: t.name, kind: 'trail' as const, coords }))),
  ...EVACUATION_ROUTES,
];

export const USE_LABELS: Record<TrailUse, string> = { senderismo: 'Senderismo', ciclismo: 'Ciclismo', compartida: 'Compartida' };
export const USE_DESCRIPTIONS: Record<TrailUse, string> = {
  senderismo: 'Solo a pie.',
  ciclismo: 'Solo bicicleta: bajadas técnicas o prohibido a pie.',
  compartida: 'Se cruzan ciclistas y personas a pie.',
};
export const USE_COLORS: Record<TrailUse, string> = { senderismo: '#2F6A84', ciclismo: '#C0692A', compartida: '#1F4D3A' };
export const LEVEL_LABELS: Record<Level, string> = { baja: 'Baja', media: 'Media', alta: 'Alta' };
/** Grosor de la línea según la dificultad: más gruesa = más difícil. */
export const DIFFICULTY_WIDTH: Record<Level, number> = { baja: 2, media: 3, alta: 4.5 };

/**
 * Posición de demostración: sobre la ruta Kawabonga, a 0.9 km del incidente demo de Los Toboganes.
 * En el celular real se usa el GPS, que funciona sin internet (solo necesita ver el cielo).
 */
export const DEMO_POSITION: GeoPoint = { lat: 20.61361, lng: -103.53307, accuracy: 8 };

export const MAP_ATTRIBUTION = '© OpenStreetMap · funciona sin conexión';
