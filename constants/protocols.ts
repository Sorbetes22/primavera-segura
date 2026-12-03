import type { IconName } from '@/components/ui/Icon';

/**
 * Protocolos rápidos y directorio de emergencia. Viven dentro de la app (no vienen del servidor),
 * así que se pueden consultar sin señal. Son guías de apoyo: no sustituyen la capacitación en primeros auxilios.
 */
export interface Protocol {
  id: string;
  title: string;
  icon: IconName;
  /** Cuándo usarlo, en una línea. */
  when: string;
  steps: string[];
}

export const PROTOCOLS: readonly Protocol[] = [
  {
    id: 'seguridad',
    title: 'Antes de atender',
    icon: 'shield',
    when: 'Siempre, al llegar a cualquier incidente.',
    steps: [
      'Revisa que el lugar sea seguro para ti: pendientes, rocas sueltas, fuego, animales.',
      'Avisa a coordinación que llegaste y qué ves.',
      'Si hay riesgo para la vida, llama al 911 desde el primer momento.',
      'No atiendas solo si puedes esperar a tu compañero.',
    ],
  },
  {
    id: 'caida',
    title: 'Caída o posible fractura',
    icon: 'activity',
    when: 'Dolor fuerte, deformidad o no puede apoyar.',
    steps: [
      'Si cayó de altura o le duele el cuello o la espalda, no lo muevas.',
      'Inmoviliza la zona lastimada tal como la encontraste.',
      'Aplica frío envuelto en tela, nunca directo sobre la piel.',
      'Vigila que respire y esté consciente mientras llega apoyo para la extracción.',
    ],
  },
  {
    id: 'sangrado',
    title: 'Sangrado',
    icon: 'droplet',
    when: 'Herida que sangra de forma abundante.',
    steps: [
      'Usa guantes si los tienes.',
      'Presiona directo sobre la herida con gasa o tela limpia y no sueltes.',
      'Si se empapa, pon más gasa encima sin quitar la primera.',
      'Torniquete solo en brazo o pierna, si la presión no basta y estás capacitado. Anota la hora.',
    ],
  },
  {
    id: 'calor',
    title: 'Golpe de calor o deshidratación',
    icon: 'sun',
    when: 'Mareo, piel caliente, dolor de cabeza o confusión.',
    steps: [
      'Llévalo a la sombra y afloja su ropa.',
      'Enfría con agua en cuello, axilas y frente.',
      'Si está consciente, dale agua a sorbos.',
      'Si está confundido o inconsciente, no le des de beber y pide apoyo urgente.',
    ],
  },
  {
    id: 'picadura',
    title: 'Picadura o mordedura',
    icon: 'alert-circle',
    when: 'Alacrán, serpiente, abejas u otro animal.',
    steps: [
      'Mantén a la persona en calma y quieta.',
      'Quita anillos, relojes o ropa apretada cerca de la zona.',
      'No cortes, no succiones, no pongas torniquete ni hielo.',
      'Anota la hora y cómo era el animal. Traslado a atención médica.',
    ],
  },
  {
    id: 'extraviado',
    title: 'Persona extraviada',
    icon: 'search',
    when: 'Alguien no regresó o perdió contacto.',
    steps: [
      'Anota el último lugar y hora en que lo vieron, su ropa y si lleva agua o teléfono.',
      'Avisa a coordinación antes de empezar a buscar.',
      'Busquen en parejas y no se separen del sendero sin avisar.',
      'Si va a anochecer, informa para activar más apoyo.',
    ],
  },
  {
    id: 'humo',
    title: 'Humo o conato de incendio',
    icon: 'wind',
    when: 'Ves humo o fuego en el bosque.',
    steps: [
      'No te acerques al fuego.',
      'Reporta ubicación, tamaño aproximado y hacia dónde sopla el viento.',
      'Aléjate por el lado contrario al avance del fuego; nunca subas una ladera por encima de él.',
      'Ayuda a desalojar a los visitantes por la ruta más segura.',
    ],
  },
];

export interface Contact {
  id: string;
  name: string;
  detail: string;
  /** Número a marcar. null = todavía no está confirmado. */
  phone: string | null;
}

/**
 * Llamar por teléfono no necesita internet, solo señal de celular.
 * Los números del socio están pendientes de confirmar con Más Bosque Manu.
 */
export const EMERGENCY_CONTACTS: readonly Contact[] = [
  { id: '911', name: 'Emergencias 911', detail: 'Ambulancia, bomberos y policía en todo México.', phone: '911' },
  { id: 'coordinacion', name: 'Coordinación de la brigada', detail: 'Número pendiente de confirmar con Más Bosque Manu.', phone: null },
  { id: 'proteccion-civil', name: 'Protección Civil y Bomberos de Jalisco', detail: 'Número pendiente de confirmar con el socio.', phone: null },
  { id: 'bosque', name: 'Bosque La Primavera (guardabosques)', detail: 'Número pendiente de confirmar con el socio.', phone: null },
];
