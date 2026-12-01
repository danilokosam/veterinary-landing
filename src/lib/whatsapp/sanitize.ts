/** Saltos de línea y tabulaciones: se convierten en espacio (no se pegan palabras). */
const LINE_BREAKS = /[\t\n\v\f\r\u2028\u2029]/g;

/**
 * Caracteres de control C0/C1, de ancho cero y de control bidireccional.
 * Los bidi (U+202A–U+202E, U+2066–U+2069) permiten falsear visualmente el texto.
 */
// eslint-disable-next-line no-control-regex
const INVISIBLE =
  /[\u0000-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;

/**
 * Limpia texto libre introducido por el usuario: normaliza a NFC, elimina caracteres
 * invisibles o de control y colapsa cualquier espacio en blanco en un único espacio.
 * No trunca: la longitud la valida el esquema, para poder informar del error.
 */
export function sanitizeText(value: string): string {
  return value
    .normalize('NFC')
    .replace(LINE_BREAKS, ' ')
    .replace(INVISIBLE, '')
    .replace(/\s+/g, ' ')
    .trim();
}
