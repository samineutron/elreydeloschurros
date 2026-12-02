import type { CarroDTO, ICarrosRepository } from '../../../contracts/radar-carros.contract';
import carrosFallbackRaw from '../../../data/carros.json';
import { parseSheetsPayload } from '../logic/carrosParsing';
import { validateCarrosList } from '../logic/carrosValidator';
import { normalizePublicSheetUrl } from '../logic/sheetsUrlNormalizer';

export type CarrosDataSource = 'sheets' | 'fallback';

export interface CarrosLoadResult {
  carros: CarroDTO[];
  source: CarrosDataSource;
  updatedAt: number;
  errorMessage?: string;
}

const SHEET_TIMEOUT_MS = 4000;
const CACHE_TTL_MS = 60_000;

function getFallbackCarros(): CarroDTO[] {
  const rawList = Array.isArray(carrosFallbackRaw)
    ? (carrosFallbackRaw as Record<string, unknown>[])
    : [];
  return validateCarrosList(rawList, carrosFallbackRaw as CarroDTO[]);
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Accept: 'text/csv, application/json, text/plain;q=0.9',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

class SheetsCarrosRepository implements ICarrosRepository {
  private cache: CarrosLoadResult | null = null;
  private inFlight: Promise<CarrosLoadResult> | null = null;

  hasRemoteSheetConfigured(): boolean {
    return this.getSheetUrl().length > 0;
  }

  getFallbackSync(): CarroDTO[] {
    return getFallbackCarros();
  }

  private getSheetUrl(): string {
    const rawUrl = import.meta.env.PUBLIC_CARROS_SHEET_URL;
    return typeof rawUrl === 'string' ? normalizePublicSheetUrl(rawUrl) : '';
  }

  async getCarrosWithMeta(forceRefresh = false): Promise<CarrosLoadResult> {
    const now = Date.now();
    if (!forceRefresh && this.cache && now - this.cache.updatedAt < CACHE_TTL_MS) {
      return this.cache;
    }
    if (!forceRefresh && this.inFlight) return this.inFlight;

    const pending = this.fetchCarrosResult(now).finally(() => {
      if (this.inFlight === pending) this.inFlight = null;
    });
    this.inFlight = pending;
    return pending;
  }

  private async fetchCarrosResult(now: number): Promise<CarrosLoadResult> {
    const fallback = getFallbackCarros();
    const sheetUrl = this.getSheetUrl();

    if (!sheetUrl) {
      const result: CarrosLoadResult = {
        carros: fallback,
        source: 'fallback',
        updatedAt: now,
      };
      this.cache = result;
      return result;
    }

    try {
      const payload = await fetchWithTimeout(sheetUrl, SHEET_TIMEOUT_MS);
      const parsedRows = parseSheetsPayload(payload);
      const validated = validateCarrosList(parsedRows, fallback);

      if (validated.length === 0) {
        throw new Error('Hoja sin registros válidos');
      }

      const result: CarrosLoadResult = {
        carros: validated,
        source: 'sheets',
        updatedAt: Date.now(),
      };
      this.cache = result;
      return result;
    } catch {
      const result: CarrosLoadResult = {
        carros: fallback,
        source: 'fallback',
        updatedAt: Date.now(),
        errorMessage: 'No pudimos sincronizar en vivo; mostramos las ubicaciones guardadas.',
      };
      this.cache = result;
      return result;
    }
  }

  async getCarros(): Promise<CarroDTO[]> {
    const result = await this.getCarrosWithMeta();
    return result.carros;
  }
}

export const sheetsCarrosRepository = new SheetsCarrosRepository();
