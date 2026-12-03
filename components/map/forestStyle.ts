import { colors } from '@/constants/theme';
import { DIFFICULTY_WIDTH, trailForFeature, USE_COLORS } from '@/constants/forestMap';
import type { LineFeature } from '@/types/domain';

export interface LineLook {
  color: string;
  width: number;
  dash?: number[];
  /** Orden de dibujo: lo de número mayor va encima. */
  z: number;
}

/**
 * Cómo se dibuja cada capa del bosque, igual en web y en celular:
 * - Rutas con nombre: color según su uso (senderismo, ciclismo, compartida) y grosor según su dificultad.
 * - Brechas sin nombre: línea gris punteada y delgada.
 * - Rutas cerradas: punteadas en gris.
 */
export function lineLook(l: LineFeature, selectedTrailId?: string | null): LineLook {
  if (l.kind === 'trail') {
    const t = trailForFeature(l.id);
    if (!t) return { color: '#9A9784', width: 1.2, dash: [3, 3], z: 3 };
    const selected = selectedTrailId === t.id;
    if (t.closed) return { color: '#8A8A80', width: 2, dash: [4, 4], z: 4 };
    return { color: USE_COLORS[t.use], width: DIFFICULTY_WIDTH[t.difficulty] + (selected ? 3 : 0), z: selected ? 9 : 5 };
  }
  if (l.kind === 'evacuation') return { color: '#B23A2E', width: 3, dash: [8, 5], z: 6 };
  if (l.kind === 'road') return { color: '#B39B78', width: 2.5, z: 2 };
  if (l.kind === 'stream') return { color: colors.map.stream, width: 1.2, z: 1 };
  if (l.kind === 'contour') return { color: colors.map.contour, width: 1, z: 0 };
  return { color: '#6E9A7B', width: 1.5, dash: [6, 4], z: 0 };
}

export const FOREST_FILL = '#D3E6D2';
export const OUTSIDE_FILL = '#EFEBDF';
