import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const MAX_LINES = 150;
const CODE_EXTS = new Set(['.astro', '.ts', '.tsx', '.css']);
const COLOR_REGEX = /#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/;
const CROSS_FEATURE_IMPORT = /from\s+['"]\.\.\/\.\.\/([a-z0-9-]+)\/(ui|logic|data)\//;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const failures = [];

for (const file of walk(SRC_DIR)) {
  const ext = extname(file);
  if (!CODE_EXTS.has(ext)) continue;

  const rel = relative(ROOT, file).replace(/\\/g, '/');
  const content = readFileSync(file, 'utf8');
  const lineCount = content.split(/\r?\n/).length;

  if (lineCount > MAX_LINES) {
    failures.push(`[150-LINE] ${rel}: ${lineCount} líneas (máximo ${MAX_LINES})`);
  }

  const isUiFile =
    (rel.includes('/ui/') || rel.startsWith('src/layouts/') || rel.startsWith('src/pages/')) &&
    !rel.endsWith('tokens.css');

  if (isUiFile && COLOR_REGEX.test(content)) {
    failures.push(`[HARDCODED-COLOR] ${rel}: contiene color hex/rgb fuera de tokens.css`);
  }

  const featureMatch = /^src\/features\/([a-z0-9-]+)\//.exec(rel);
  if (featureMatch) {
    const ownFeature = featureMatch[1];
    const cross = CROSS_FEATURE_IMPORT.exec(content);
    if (cross && cross[1] !== ownFeature) {
      failures.push(`[CROSS-MODULE] ${rel}: importa internals de ${cross[1]}/${cross[2]}`);
    }
  }
}

if (failures.length > 0) {
  console.error('Fallaron las reglas de arquitectura:\n' + failures.join('\n'));
  process.exit(1);
}

console.log('OK: todos los archivos cumplen <= 150 líneas, tokens semánticos y aislamiento SOLID.');
