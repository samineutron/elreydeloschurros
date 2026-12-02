type RawRow = Record<string, unknown>;

function normalizeHeader(header: string): string {
  return header
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
}

const KEY_ALIASES: Record<string, string> = {
  id_carro: 'id', nombre_carro: 'nombre', ubicacion: 'direccion', horarios: 'horario',
  whatsappphone: 'whatsappPhone', whatsapp_phone: 'whatsappPhone', whatsapp_carro: 'whatsappPhone',
  numero_whatsapp: 'whatsappPhone', nro_whatsapp: 'whatsappPhone', whatsapp: 'whatsappPhone',
  telefono: 'whatsappPhone', celular: 'whatsappPhone', fono: 'whatsappPhone',
  numero: 'whatsappPhone', tel: 'whatsappPhone',
  latitud: 'lat', latitude: 'lat', longitud: 'lng', longitude: 'lng', lon: 'lng', status: 'estado',
};
const mapCanonicalKey = (normalized: string): string => KEY_ALIASES[normalized] ?? normalized;

export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((v) => v.trim().length > 0));
}

function parseCsvToRows(csvText: string): RawRow[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];
  const headers = matrix[0].map((h) => mapCanonicalKey(normalizeHeader(h)));

  return matrix.slice(1).map((cols) => {
    const record: RawRow = {};
    headers.forEach((key, idx) => {
      if (key) record[key] = cols[idx] ?? '';
    });
    return record;
  });
}

function parseGvizJson(rawText: string): RawRow[] {
  const start = rawText.indexOf('(');
  const end = rawText.lastIndexOf(')');
  if (start === -1 || end <= start) return [];
  const parsed = JSON.parse(rawText.slice(start + 1, end)) as {
    table?: { cols?: { label?: string; id?: string }[]; rows?: { c?: ({ v?: unknown; f?: string } | null)[] }[] };
  };
  const cols = parsed.table?.cols ?? [];
  const rows = parsed.table?.rows ?? [];
  const headers = cols.map((c) => mapCanonicalKey(normalizeHeader(c.label || c.id || '')));

  return rows.map((row) => {
    const record: RawRow = {};
    (row.c ?? []).forEach((cell, idx) => {
      const key = headers[idx];
      if (key) record[key] = cell?.f ?? cell?.v ?? '';
    });
    return record;
  });
}

function normalizeJsonArray(items: unknown[]): RawRow[] {
  return items
    .filter((item): item is RawRow => Boolean(item) && typeof item === 'object' && !Array.isArray(item))
    .map((item) => {
      const record: RawRow = {};
      Object.entries(item).forEach(([k, v]) => {
        record[mapCanonicalKey(normalizeHeader(k))] = v;
      });
      return record;
    });
}

export function parseSheetsPayload(rawText: string): RawRow[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  if (trimmed.includes('google.visualization.Query.setResponse')) {
    return parseGvizJson(trimmed);
  }

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) return normalizeJsonArray(parsed);
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      const list = obj.carros ?? obj.data ?? obj.rows ?? obj.values;
      if (Array.isArray(list)) return normalizeJsonArray(list);
    }
    return [];
  }

  return parseCsvToRows(trimmed);
}
