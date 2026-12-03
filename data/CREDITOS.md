# Cartografía del Bosque La Primavera

`bosque-la-primavera.json` contiene el límite del Área de Protección de Flora y Fauna La Primavera, sus rutas,
brechas, caminos y arroyos.

- **Fuente:** © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia
  [ODbL](https://opendatacommons.org/licenses/odbl/). Descargado con Overpass API (relación 7785643).
- **Proceso:** `scripts/build-trails.py` simplifica las líneas, junta los tramos de cada ruta y la clasifica.

## Cómo se clasifica cada ruta

| Dato | Regla |
|---|---|
| Uso | `foot=no` o `mtb:scale` 4 o más → ciclismo. `bicycle=no`, `highway=footway` o solo `sac_scale` → senderismo. Lo demás → compartida. |
| Dificultad | Si OSM trae `mtb:scale` (0–1 baja, 2–3 media, 4+ alta) o `sac_scale`, se usa. Si no, se **estima** por longitud y tipo de camino. |
| Riesgo | Puntos: dificultad × 2, +1 si es de uso compartido, +1 si queda a más de 1.5 km de un camino (rescate más lento). Baja ≤ 3, media 4–5, alta ≥ 6. |

Son estimaciones para la demo. Conviene validarlas con Más Bosque Manu y con el OPD Bosque La Primavera, y
sustituirlas por sus datos oficiales cuando los compartan.
