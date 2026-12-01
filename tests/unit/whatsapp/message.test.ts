import { describe, expect, it } from 'vitest';
import { buildWhatsAppMessage } from '@/lib/whatsapp/message';
import type { ContactFormData } from '@/lib/whatsapp/schema';

const data: ContactFormData = {
  ownerName: 'María López',
  petName: 'Luna',
  petType: 'perro',
  reason: 'Revisión anual y vacuna de la rabia',
  urgency: 'urgente',
  preferredTime: 'tarde',
};

describe('buildWhatsAppMessage', () => {
  it('construye un mensaje estructurado, legible y con etiquetas humanas', () => {
    expect(buildWhatsAppMessage(data, { clinicName: 'Clínica Huella Viva' })).toBe(
      [
        '¡Hola, Clínica Huella Viva! Quiero solicitar una cita.',
        '',
        '*Dueño/a:* María López',
        '*Mascota:* Luna (Perro)',
        '*Motivo:* Revisión anual y vacuna de la rabia',
        '*Urgencia:* Urgente (hoy mismo)',
        '*Horario preferido:* Tarde',
        '',
        'Enviado desde la web.',
      ].join('\n'),
    );
  });

  it('neutraliza los caracteres de formato de WhatsApp introducidos por el usuario', () => {
    const message = buildWhatsAppMessage(
      { ...data, ownerName: '*Admin* _x_ ~y~ `z`' },
      { clinicName: 'Clínica' },
    );
    expect(message).toContain('*Dueño/a:* Admin x y z');
  });

  it('no deja espacios sobrantes al final de ninguna línea', () => {
    const message = buildWhatsAppMessage(data, { clinicName: 'Clínica' });
    for (const line of message.split('\n')) expect(line).toBe(line.trimEnd());
  });
});
