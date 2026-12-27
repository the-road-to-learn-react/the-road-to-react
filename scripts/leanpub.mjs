// Everything that knows Leanpub's notation. Once the manuscript is plain
// Markdown, this file and generate-online.mjs are not needed anymore.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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

export function convert(text) {
  return text
    .replace(/^\{title="(.*?)",lang="(.*?)"\}\n~~~~~~~\n(.*?)^~~~~~~~\n/gms, convertCodeBlock)
    .replace(/^\{pagebreak\}\n\n?/gm, '');
}

// Book.txt lists the files in their order: first the front matter with
// the foreword, then everything after {mainmatter}
export function readBook(manuscript) {
  const [frontmatter, mainmatter] = readFileSync(join(manuscript, 'Book.txt'), 'utf8')
    .split('{mainmatter}')
    .map((part) =>
      part
        .split('\n')
        .filter((line) => line.endsWith('.md'))
        .map((name) => convert(readFileSync(join(manuscript, name), 'utf8')))
        .join('\n\n')
    );

  return { frontmatter, mainmatter };
}
