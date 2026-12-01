import { describe, expect, it, vi } from 'vitest';
import { openWhatsApp } from '@/lib/whatsapp/open';

const URL_OK = 'https://wa.me/34600000000?text=Hola';

const fakeWindow = (openResult: { opener: unknown } | null) => {
  const location = { href: 'https://www.ejemplo-vet.com/' };
  const open = vi.fn(() => openResult);
  return { win: { open, location } as unknown as Window, open, location };
};

describe('openWhatsApp', () => {
  it('abre WhatsApp en una pestaña nueva y corta la referencia a window.opener', () => {
    const popup = { opener: {} as unknown };
    const { win, open, location } = fakeWindow(popup);
    expect(openWhatsApp(URL_OK, win)).toBe('new-tab');
    expect(open).toHaveBeenCalledWith(URL_OK, '_blank');
    expect(popup.opener).toBeNull();
    expect(location.href).toBe('https://www.ejemplo-vet.com/');
  });

  it('si el navegador bloquea la pestaña, navega en la misma (fallback móvil)', () => {
    const { win, location } = fakeWindow(null);
    expect(openWhatsApp(URL_OK, win)).toBe('same-tab');
    expect(location.href).toBe(URL_OK);
  });

  it.each([
    'javascript:alert(1)',
    'https://evil.example/wa.me/34600000000',
    'http://wa.me/34600000000',
  ])('rechaza cualquier URL que no sea https://wa.me/ (%s)', (url) => {
    const { win, open } = fakeWindow(null);
    expect(() => openWhatsApp(url, win)).toThrow();
    expect(open).not.toHaveBeenCalled();
  });
});
