// Generates the online version of the book: online/ gets replaced by a copy
// of manuscript/ with plain Markdown instead of Leanpub's code blocks.
// Usage: node scripts/generate-online.mjs
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const MANUSCRIPT = fileURLToPath(new URL('../manuscript', import.meta.url));
const ONLINE = fileURLToPath(new URL('../online', import.meta.url));

const START = '# leanpub-start-insert';
const END = '# leanpub-end-insert';

// The title becomes the first line of the code,
// and the inserted lines become a range, e.g. ```javascript{2,5-7}
function convertCodeBlock(match, title, language, code) {
  const lines = [`// ${title}`];
  const ranges = [];
  let start;

  for (const line of code.replace(/\n$/, '').split('\n')) {
    if (line === START) {
      start = lines.length + 1;
    } else if (line === END) {
      ranges.push(start === lines.length ? start : `${start}-${lines.length}`);
    } else {
      lines.push(line);
    }
  }

  const highlight = ranges.length ? `{${ranges.join(',')}}` : '';

  return ['```' + language + highlight, ...lines, '```', ''].join('\n');
}

function convert(text) {
  return text
    .replace(/^\{title="(.*?)",lang="(.*?)"\}\n~~~~~~~\n(.*?)^~~~~~~~\n/gms, convertCodeBlock)
    .replace(/^\{pagebreak\}\n\n?/gm, '');
}

rmSync(ONLINE, { recursive: true, force: true });
cpSync(MANUSCRIPT, ONLINE, { recursive: true });

const files = readdirSync(ONLINE, { recursive: true }).filter((name) => name.endsWith('.md'));

for (const name of files) {
  const file = join(ONLINE, name);
  writeFileSync(file, convert(readFileSync(file, 'utf8')));
}

console.log(`Converted ${files.length} files into ${ONLINE}`);
