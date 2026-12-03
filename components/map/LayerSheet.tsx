import { Sheet } from '@/components/ui/Sheet';
import { ToggleRow } from '@/components/ui/ToggleRow';
import type { LayerKind } from './MapCanvas';

/** Capas que se pueden prender y apagar (sin curvas de nivel: OpenStreetMap no las trae). */
export const LAYER_LABELS: Partial<Record<LayerKind, string>> = {
  forest: 'Bosque',
  stream: 'Arroyos',
  road: 'Caminos',
  trail: 'Senderos',
  evacuation: 'Evacuación y puntos de reunión (demo)',
};

/** R2 · Capas base: límite del bosque, arroyos, caminos y rutas. */
export function LayerSheet({
  visible,
  value,
  onChange,
  onClose,
}: {
  visible: boolean;
  value: LayerKind[];
  onChange: (v: LayerKind[]) => void;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title="Capas del mapa" onClose={onClose}>
      {(Object.keys(LAYER_LABELS) as LayerKind[]).map((k) => (
        <ToggleRow
          key={k}
          title={LAYER_LABELS[k] ?? k}
          value={value.includes(k)}
          onValueChange={(on) => onChange(on ? [...value, k] : value.filter((x) => x !== k))}
        />
      ))}
    </Sheet>
  );
}
