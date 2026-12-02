import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSheetsPayload } from '../src/features/radar-carros/logic/carrosParsing.ts';
import { validateCarrosList } from '../src/features/radar-carros/logic/carrosValidator.ts';
import { normalizePublicSheetUrl } from '../src/features/radar-carros/logic/sheetsUrlNormalizer.ts';

const ROOT_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ENV_PATH = resolve(ROOT_DIR, '.env');
const CARROS_PATH = resolve(ROOT_DIR, 'src/data/carros.json');
const FETCH_TIMEOUT_MS = 6000;

function readEnvSheetUrl() {
  const fromProcess = process.env.PUBLIC_CARROS_SHEET_URL?.trim();
  if (fromProcess) return fromProcess;
  if (!existsSync(ENV_PATH)) return '';

  const lines = readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = /^PUBLIC_CARROS_SHEET_URL\s*=\s*(.+)$/.exec(trimmed);
    if (!match) continue;
    return match[1].trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  }
  return '';
}

function loadCurrentCarros() {
  if (!existsSync(CARROS_PATH)) return [];
  try {
    const parsed = JSON.parse(readFileSync(CARROS_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function main() {
  const rawUrl = readEnvSheetUrl();
  if (!rawUrl) {
    console.log('[sync-carros] PUBLIC_CARROS_SHEET_URL vacía; se conserva src/data/carros.json.');
    return;
  }

  const normalizedUrl = normalizePublicSheetUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(normalizedUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'text/csv, application/json, text/plain;q=0.9' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const rawText = await response.text();
    const parsedRows = parseSheetsPayload(rawText);
    const fallback = loadCurrentCarros();
    const validated = validateCarrosList(parsedRows, fallback);

    if (validated.length === 0) {
      console.warn(
        '[sync-carros] Hoja sin carros válidos (verifica nombre, comuna, direccion, lat, lng y whatsappPhone); se conserva src/data/carros.json.'
      );
      return;
    }

    const nextJson = `${JSON.stringify(validated, null, 2)}\n`;
    const prevJson = existsSync(CARROS_PATH) ? readFileSync(CARROS_PATH, 'utf8') : '';
    if (nextJson === prevJson) {
      console.log(`[sync-carros] src/data/carros.json ya está al día (${validated.length} carro(s)).`);
      return;
    }

    writeFileSync(CARROS_PATH, nextJson, 'utf8');
    console.log(`[sync-carros] src/data/carros.json actualizado (${validated.length} carro(s) desde Sheets).`);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.warn(`[sync-carros] No se pudo sincronizar Google Sheets (${reason}); se conserva src/data/carros.json.`);
  } finally {
    clearTimeout(timer);
  }
}

main();
