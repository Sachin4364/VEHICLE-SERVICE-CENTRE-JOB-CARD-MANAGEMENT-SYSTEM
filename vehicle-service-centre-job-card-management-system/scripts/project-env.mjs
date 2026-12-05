import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export function loadProjectEnv() {
  const envFile = path.join(projectRoot, '.env');
  let contents;

  try {
    contents = readFileSync(envFile, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('Missing .env file. Copy .env.example to .env and configure your database values.');
    }
    throw error;
  }

  for (const [index, rawLine] of contents.split(/\r?\n/).entries()) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) {
      throw new Error(`Invalid .env entry on line ${index + 1}; expected KEY=value.`);
    }

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '').trim();
    }

    process.env[match[1]] ??= value;
  }

  process.env.VSC_DB_HOST ??= '127.0.0.1';
  process.env.VSC_DB_PORT ??= '3306';
  process.env.VSC_DB_NAME ??= 'vsc_job_card';
  process.env.VSC_DB_USERNAME ??= 'vsc_app';
}
