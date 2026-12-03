import type { MockDb } from './seed';

/**
 * Guarda el estado de la demo en el navegador para que:
 * - recargar la página no borre lo que se hizo (incidentes registrados, misiones, alertas…);
 * - dos pestañas abiertas (por ejemplo rescatista y coordinador) vean los mismos datos.
 * Solo se usa en la versión web de la demo; en pruebas y en el celular el servidor demo vive en memoria.
 */
const KEY = 'primavera-segura:demo-db:v1';
const listeners = new Set<() => void>();

const hasLocalStorage = () => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

function serialize(db: MockDb): string {
  return JSON.stringify(db, (_k, v) => {
    if (v instanceof Set) return { __set: [...v] };
    if (v instanceof Map) return { __map: [...v.entries()] };
    return v;
  });
}

function deserialize(raw: string): Partial<MockDb> | null {
  try {
    return JSON.parse(raw, (_k, v) => {
      if (v && typeof v === 'object' && '__set' in v) return new Set(v.__set);
      if (v && typeof v === 'object' && '__map' in v) return new Map(v.__map);
      return v;
    });
  } catch {
    return null;
  }
}

/** Datos que no cambian durante la demo y no vale la pena guardar (la cartografía viene en la app). */
const SKIP: (keyof MockDb)[] = ['layers'];

export function canPersistDemo() {
  return hasLocalStorage();
}

/** Carga lo guardado sobre la base recién creada (si hay algo guardado). */
export function loadDemoDb(db: MockDb) {
  if (!hasLocalStorage()) return;
  const raw = window.localStorage.getItem(KEY);
  const saved = raw ? deserialize(raw) : null;
  if (saved) Object.assign(db, saved, Object.fromEntries(SKIP.map((k) => [k, db[k]])));
}

let timer: ReturnType<typeof setTimeout> | null = null;
export function saveDemoDb(db: MockDb) {
  if (!hasLocalStorage()) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    const copy = { ...db } as Partial<MockDb>;
    SKIP.forEach((k) => delete copy[k]);
    try {
      window.localStorage.setItem(KEY, serialize(copy as MockDb));
    } catch {
      // Si el navegador no deja guardar, la demo sigue funcionando en memoria.
    }
  }, 150);
}

/** Escucha cambios hechos en otra pestaña y los aplica a esta. */
export function watchOtherTabs(db: MockDb) {
  if (!hasLocalStorage()) return;
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    if (e.newValue === null) {
      window.location.reload();
      return;
    }
    const saved = deserialize(e.newValue);
    if (!saved) return;
    Object.assign(db, saved, Object.fromEntries(SKIP.map((k) => [k, db[k]])));
    listeners.forEach((l) => l());
  });
}

/** La app se suscribe para volver a pedir los datos cuando otra pestaña cambió algo. */
export function onDemoDbChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Borra todo lo guardado y vuelve a empezar la demo desde cero. */
export function resetDemo() {
  if (!hasLocalStorage()) return;
  window.localStorage.removeItem(KEY);
  window.location.reload();
}
