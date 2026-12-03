import type { ImageSourcePropType } from 'react-native';

/**
 * Fotos reales del Bosque La Primavera para el encabezado del inicio de sesión.
 * Todas vienen de Wikimedia Commons con licencia libre; ver assets/photos/CREDITOS.md.
 * La licencia CC BY-SA pide mostrar el crédito, por eso cada foto lo trae.
 */
export interface HeroPhoto {
  source: ImageSourcePropType;
  description: string;
  credit: string;
}

export const HERO_PHOTOS: readonly HeroPhoto[] = [
  {
    source: require('../assets/photos/atardecer-opd.jpg'),
    description: 'Atardecer sobre el bosque de pino en La Primavera',
    credit: 'OPD Bosque La Primavera · CC BY-SA 4.0',
  },
  {
    source: require('../assets/photos/pinos-encinos.jpg'),
    description: 'Bosque de pino y encino en La Primavera',
    credit: 'Mexikansi72 · CC0',
  },
];

/** Elige una foto al azar; se llama una vez cada vez que se abre la pantalla. */
export function pickHeroPhoto(random: () => number = Math.random): HeroPhoto {
  return HERO_PHOTOS[Math.floor(random() * HERO_PHOTOS.length) % HERO_PHOTOS.length];
}
