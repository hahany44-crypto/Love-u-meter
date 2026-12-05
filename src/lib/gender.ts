export type Gender = 'm' | 'f'

const READER = /\[([^[\]|]*)\|([^[\]]*)\]/g
const PARTNER = /<([^<>|]*)\|([^<>]*)>/g

/**
 * Resolves gendered Arabic templates.
 * `[masc|fem]` follows the reader; `<masc|fem>` follows the partner.
 * Unknown gender falls back to the masculine form.
 */
export function gtext(s: string, reader?: Gender | null, partner?: Gender | null): string {
  return s
    .replace(READER, (_, m, f) => (reader === 'f' ? f : m))
    .replace(PARTNER, (_, m, f) => (partner === 'f' ? f : m))
}
