const CHILE_WA_REGEX = /^569\d{8}$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const HTML_TAG_REGEX = /<[^>]*>/g;
const MULTI_SPACE_REGEX = /\s+/g;

export function sanitizeUserText(value: unknown, fallback = '', maxLen = 140): string {
  if (typeof value !== 'string' && typeof value !== 'number') return fallback;
  const cleaned = String(value)
    .replace(HTML_TAG_REGEX, ' ')
    .replace(CONTROL_CHARS_REGEX, ' ')
    .replace(/[<>]/g, '')
    .replace(MULTI_SPACE_REGEX, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeChileWhatsapp(raw: unknown): string | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = `56${digits}`;
  }
  return CHILE_WA_REGEX.test(digits) ? digits : null;
}

export function formatWhatsappDisplay(phone: string): string {
  const normalized = normalizeChileWhatsapp(phone);
  if (!normalized) {
    const digits = phone.replace(/\D/g, '');
    return digits ? `+${digits}` : phone;
  }
  return `+56 9 ${normalized.slice(3, 7)} ${normalized.slice(7)}`;
}

export function buildWhatsappUrl(phone: string, message: string): string | null {
  const normalized = normalizeChileWhatsapp(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
