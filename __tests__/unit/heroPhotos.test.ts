import { HERO_PHOTOS, pickHeroPhoto } from '@/constants/heroPhotos';

describe('A1 · fotos del Bosque La Primavera en el inicio de sesión', () => {
  it('cada foto trae su crédito y descripción', () => {
    expect(HERO_PHOTOS.length).toBeGreaterThan(1);
    for (const photo of HERO_PHOTOS) {
      expect(photo.source).toBeTruthy();
      expect(photo.credit).toMatch(/CC/);
      expect(photo.description.length).toBeGreaterThan(0);
    }
  });

  it('elige una foto válida para cualquier valor al azar', () => {
    expect(pickHeroPhoto(() => 0)).toBe(HERO_PHOTOS[0]);
    expect(pickHeroPhoto(() => 0.9999)).toBe(HERO_PHOTOS[HERO_PHOTOS.length - 1]);
    expect(pickHeroPhoto(() => 1)).toBe(HERO_PHOTOS[0]);
  });
});
