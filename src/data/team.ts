import { TeamSchema } from './schemas';

/** ⚠️ DATOS DE EJEMPLO. El primer miembro es el especialista destacado de la sección Equipo. */
export const team = TeamSchema.parse([
  {
    id: 'laura-martin',
    name: 'Dra. Laura Martín',
    role: 'Directora médica · Medicina interna',
    bio: 'Más de 25 años cuidando de perros y gatos. Lidera un equipo que combina rigor clínico, tecnología de diagnóstico y un trato cercano con cada familia.',
    credentials: [
      'Colegiada n.º 0000 (ejemplo)',
      'Máster en Medicina Interna de Pequeños Animales',
    ],
    image: 'especialista-laura',
    imageAlt: 'Dra. Laura Martín sonriendo con bata blanca y estetoscopio',
  },
]);
