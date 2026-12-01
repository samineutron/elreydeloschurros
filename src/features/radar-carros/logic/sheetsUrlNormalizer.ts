const SPREADSHEET_ID_REGEX = /\/spreadsheets\/(?:d\/)?([a-zA-Z0-9-_]{20,})/;
const PUBLISHED_ID_REGEX = /\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/;
const GID_REGEX = /[?#&]gid=(\d+)/;

export function normalizePublicSheetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const pubMatch = trimmed.match(PUBLISHED_ID_REGEX);
  if (pubMatch) {
    const gidMatch = trimmed.match(GID_REGEX);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}&single=true` : '';
    return `https://docs.google.com/spreadsheets/d/e/${pubMatch[1]}/pub?output=csv${gidParam}`;
  }

  const isGoogleSheets =
    trimmed.includes('docs.google.com/spreadsheets') ||
    trimmed.includes('sheets.googleapis.com/v4/spreadsheets');

  if (isGoogleSheets) {
    if (trimmed.includes('/export?') || trimmed.includes('/gviz/tq')) {
      return trimmed;
    }
    const idMatch = trimmed.match(SPREADSHEET_ID_REGEX);
    if (idMatch) {
      const gidMatch = trimmed.match(GID_REGEX);
      const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
      return `https://docs.google.com/spreadsheets/d/${idMatch[1]}/gviz/tq?tqx=out:csv${gidParam}`;
    }
  }

  return trimmed;
}
