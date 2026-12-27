// Generates the online version of the book: online/ gets replaced by a copy
// of manuscript/ with plain Markdown instead of Leanpub's code blocks.
// Usage: node scripts/generate-online.mjs
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { convert } from './leanpub.mjs';

const MANUSCRIPT = fileURLToPath(new URL('../manuscript', import.meta.url));
const ONLINE = fileURLToPath(new URL('../online', import.meta.url));

rmSync(ONLINE, { recursive: true, force: true });
cpSync(MANUSCRIPT, ONLINE, { recursive: true });

const files = readdirSync(ONLINE, { recursive: true }).filter((name) => name.endsWith('.md'));

for (const name of files) {
  const file = join(ONLINE, name);
  writeFileSync(file, convert(readFileSync(file, 'utf8')));
}

console.log(`Converted ${files.length} files into ${ONLINE}`);
