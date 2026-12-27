// Generates all files for the shops from manuscript/ and cover/ into dist/.
// Usage: node scripts/generate-book.mjs
// Needs Pandoc and Typst (brew install pandoc typst), and for the covers a Mac
// with the font Calibri.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CMYK = '/System/Library/ColorSync/Profiles/Generic CMYK Profile.icc';

// All other paths are relative to the root of the repository
process.chdir(ROOT);

const SCREEN_PDF = 'dist/the-road-to-react.pdf';
const EPUB = 'dist/the-road-to-react.epub';
const COVER = 'dist/the-road-to-react-cover.png';
const KINDLE_COVER = 'dist/the-road-to-react-cover-kindle.jpg';
const PAPERBACK_PDF = 'dist/the-road-to-react-paperback.pdf';
const PAPERBACK_COVER = 'dist/the-road-to-react-paperback-cover.pdf';

function stop(message) {
  console.error(message);
  process.exit(1);
}

for (const command of ['pandoc', 'typst']) {
  try {
    execFileSync(command, ['--version'], { stdio: 'ignore' });
  } catch {
    stop(`${command} is missing. Install it with: brew install pandoc typst`);
  }
}

if (!/^Calibri$/m.test(execFileSync('typst', ['fonts']))) {
  stop('The font Calibri is missing. The covers need it, and it comes with Microsoft Office.');
}

// The date of the last commit instead of today, so that the same manuscript
// always gives the same files
const date = execFileSync('git', ['log', '-1', '--format=%ct']).toString().trim();

const run = (command, args, input) =>
  execFileSync(command, args, {
    input,
    maxBuffer: Infinity,
    env: { ...process.env, SOURCE_DATE_EPOCH: date },
    stdio: ['pipe', 'pipe', 'inherit'],
  });

// ---------- The text

// Turns e.g. "2,5-7" into [2, 5, 6, 7]
function parseRanges(ranges = '') {
  return ranges.split(',').filter(Boolean).flatMap((range) => {
    const [start, end = start] = range.split('-').map(Number);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  });
}

const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// A code block starts with its language and its highlighted lines, and the first
// line is the title, e.g. ```javascript{2,5-7} and then // src/App.jsx.
// Every code block is there twice: once for the PDF (Typst) and once for the
// EPUB (HTML). Pandoc only takes the one that fits the format.
function convertCodeBlock(match, language, ranges, title, code) {
  const lines = code.replace(/\n$/, '').split('\n');
  // the title was line 1
  const highlighted = parseRanges(ranges).map((number) => number - 1);
  const syntax = language === 'javascript' ? 'tsx' : language;
  const strings = [title, syntax, lines.join('\n')].map((text) => JSON.stringify(text));

  const html = lines.map((line, index) => {
    const tag = highlighted.includes(index + 1) ? 'mark' : 'span';
    // A line that is too long continues four characters further to the right
    const indent = `${((line.search(/\S|$/) + 4) * 0.6).toFixed(1)}em`;
    return `<${tag} class="line" style="padding-left: ${indent}; text-indent: -${indent}">${escapeHtml(line)}\n</${tag}>`;
  });

  return [
    '```{=typst}',
    `#code(${strings.join(', ')}, (${highlighted.map((number) => `${number},`).join('')}))`,
    '```',
    '',
    '```{=html}',
    `<p class="code-title">${escapeHtml(title)}</p>`,
    `<pre><code>${html.join('')}</code></pre>`,
    '```',
    '',
  ].join('\n');
}

// The title and the description of a drawing are in its SVG file
function convertImage(match, name) {
  const svg = readFileSync(`manuscript/images/${name}.svg`, 'utf8');
  const [title, description] = ['title', 'desc'].map((tag) =>
    svg.match(new RegExp(`<${tag}.*?>(.*?)</${tag}>`, 's'))[1].replace(/["*_[\]\\]/g, '\\$&')
  );

  return `![${title}](manuscript/images/${name}.png "${description}")`;
}

// Book.txt lists the files in their order: first the front matter with the
// foreword, then everything after {mainmatter}
const [frontmatter, mainmatter] = readFileSync('manuscript/Book.txt', 'utf8')
  .split('{mainmatter}')
  .map((part) =>
    part
      .split('\n')
      .filter((line) => line.endsWith('.md'))
      .map((name) => readFileSync(join('manuscript', name), 'utf8'))
      .join('\n\n')
  );

const markdown = [frontmatter, '```{=typst}\n#show: mainmatter\n```', mainmatter]
  .join('\n\n')
  .replace(/^```(\w+)(?:\{(.*?)\})?\n\/\/ (.*?)\n(.*?)^```\n/gms, convertCodeBlock)
  .replace(/^!\[\]\(images\/(.*?)\.png\)$/gm, convertImage);

// Typst can leave a heading (or a line that is only bold) behind when the text
// below it moves to the next page, so the heading and this text become one block
const markdownForPdf = markdown.replace(
  /^(?:### .*|\*\*[^*\n]*\*\*)\n\n(?!```|!|#).+\n(?: .*\n)*/gm,
  (text) =>
    `\`\`\`{=typst}\n#together(${text.startsWith('#') ? '22pt' : '16pt'})[\n\`\`\`\n\n${text}\n\`\`\`{=typst}\n]\n\`\`\`\n`
);

const pandoc = (input, ...args) =>
  run('pandoc', [
    '--from=commonmark+smart+raw_attribute+gfm_auto_identifiers',
    '--metadata-file=scripts/book/metadata.yaml',
    '--wrap=none',
    ...args,
  ], input);

mkdirSync('dist', { recursive: true });
const temporary = mkdtempSync(join(tmpdir(), 'the-road-to-react-'));

// ---------- The covers of the e-books
// sips comes with macOS

const drawCover = (svg, width, height, output) =>
  run('typst', ['compile', '--ppi=300', '-', output],
    `#set page(width: ${width}in / 300, height: ${height}in / 300, margin: 0in)
#image("${svg}", width: 100%)`);

const convertToJpg = (input, output, ...args) =>
  run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', 'best', ...args, input, '--out', output]);

drawCover('cover/cover.svg', 2550, 3300, COVER);
drawCover('cover/cover-kindle.svg', 1600, 2560, join(temporary, 'kindle.png'));
const dpi = ['-s', 'dpiWidth', '300', '-s', 'dpiHeight', '300'];
run('sips', [...dpi, COVER]);
convertToJpg(join(temporary, 'kindle.png'), KINDLE_COVER, ...dpi);

// ---------- The EPUB

pandoc(
  markdown,
  '--to=epub3',
  '--css=scripts/book/epub.css',
  '--toc',
  '--toc-depth=2',
  '--split-level=2',
  `--epub-embed-font=${KINDLE_COVER}`,
  `--output=${EPUB}`
);

// Pandoc's own option for the cover adds a page with the cover too, and then
// Kindle may show it twice. So the cover is only a file, which gets marked here.
const opf = join(temporary, 'EPUB/content.opf');
mkdirSync(join(temporary, 'EPUB'));
writeFileSync(
  opf,
  run('unzip', ['-p', EPUB, 'EPUB/content.opf'])
    .toString()
    .replace('media-type="image/jpeg"', 'properties="cover-image" $&')
);
utimesSync(opf, Number(date), Number(date));
execFileSync('zip', ['-qX', join(ROOT, EPUB), 'EPUB/content.opf'], { cwd: temporary });

// ---------- The PDFs
// Only the fonts that come with Typst, so that every machine gives the same pages

const typst = pandoc(markdownForPdf, '--to=typst', '--template=scripts/book/pdf.typ');

run('typst', ['compile', '--ignore-system-fonts', `--input=cover=${COVER}`, '-', SCREEN_PDF], typst);
run('typst', ['compile', '--ignore-system-fonts', '--no-pdf-tags', '-', PAPERBACK_PDF], typst);

// ---------- The cover of the paperback
// The spine depends on the number of pages. Amazon KDP rounds it up to an even
// number, because every sheet has two pages.

const pages = Number(
  run('typst', ['eval', '--ignore-system-fonts', '--in=-', 'locate(<end>).page()'], typst)
);
const evenPages = pages + (pages % 2);

const drawPaperbackCover = (output, ...args) =>
  run('typst', ['compile', '--root=/', `--input=pages=${evenPages}`, '--no-pdf-tags', ...args, 'cover/paperback.typ', output]);

// Amazon KDP recommends one flat image in CMYK without a color profile
const [png, jpg, cmyk] = ['paperback.png', 'paperback.jpg', 'paperback-cmyk.jpg'].map((name) => join(temporary, name));
drawPaperbackCover(png, '--ppi=600');
convertToJpg(png, jpg);
convertToJpg(jpg, cmyk, '--matchTo', CMYK);
run('sips', ['--deleteProperty', 'profile', cmyk]);
drawPaperbackCover(PAPERBACK_COVER, `--input=image=${cmyk}`);

console.log(`Generated all files in ${join(ROOT, 'dist')} (paperback: ${pages} pages)`);
