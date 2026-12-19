import fs from 'fs';
import path from 'path';

/**
 * Loads environment variables from `.env.local` and `.env` in `cwd`
 * into `process.env` without overwriting existing environment variables.
 * Used by standalone CLI scripts (such as `npm run seed`) that run outside Next.js.
 */
export function loadEnvFiles(cwd = process.cwd()): void {
  const envFiles = ['.env.local', '.env'];

  for (const fileName of envFiles) {
    const filePath = path.resolve(cwd, fileName);
    if (!fs.existsSync(filePath)) {
      continue;
    }

    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) {
        continue;
      }

      const normalized = line.startsWith('export ')
        ? line.slice('export '.length).trim()
        : line;
      const eqIndex = normalized.indexOf('=');
      if (eqIndex <= 0) {
        continue;
      }

      const key = normalized.slice(0, eqIndex).trim();
      let value = normalized.slice(eqIndex + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}
