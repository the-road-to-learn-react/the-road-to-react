// The layout of the PDF. Pandoc fills in the title and the text.

// Page size and margins. Amazon KDP wants at least 0.625in on the inside for
// 301 to 500 pages and 0.25in on the other sides.
#set page(
  width: 8.5in,
  height: 11in,
  margin: (inside: 1in, outside: 1in, top: 1.2in, bottom: 1in),
)

// There are two versions: one with the cover for reading on a screen, and one
// for print. The latter has no bookmarks and no clickable links, because Amazon
// KDP doesn't allow them. Its text is always black, because colors would become
// a blurry gray in a black and white print.
#let print = "cover" not in sys.inputs

#set document(title: [$title$], author: "$author$") if not print
#set text(font: "Libertinus Serif", size: 11pt, lang: "en")
#set par(justify: true, leading: 0.65em, spacing: 1.1em)
#set list(indent: 1em, spacing: 0.8em)
#set raw(theme: none) if print
#show raw: set text(font: "DejaVu Sans Mono", size: 9pt)
// Code only wraps at spaces. A break after the dash of --save-dev would look like
// two words.
#show raw.line: it => {
  show regex("\S*[-/]\S*"): box
  it
}

// Headings: every part (level 1) and every section (level 2) starts on a new page
#set heading(bookmarked: false) if print
#show heading: set block(above: 1.6em, below: 1em)
#show heading.where(level: 1): set text(size: 26pt)
#show heading.where(level: 1): it => pagebreak(weak: true) + v(0.8in) + it + v(0.1in)
#show heading.where(level: 2): set text(size: 18pt)
#show heading.where(level: 2): it => pagebreak(weak: true) + it
#show heading.where(level: 3): set text(size: 14pt)

// Links: the address is in a footnote, and the numbers start again in every section
#show heading.where(level: 1).or(heading.where(level: 2)): it => counter(footnote).update(0) + it
#show link: it => if type(it.dest) == str {
  if print { it.body } else { text(fill: rgb("#1a4fa3"), it) }
  footnote(it.dest)
} else if print { it.body } else { it }
#show footnote.entry: set text(size: 8pt)

// Typst links every footnote and its number to each other. In print, the same
// has to be drawn without the links.
#let number(note) = super(numbering("1", ..counter(footnote).at(note.location())))
#show footnote: it => if print { number(it) } else { it }
#show footnote.entry: it => if print {
  h(1em) + number(it.note) + h(0.05em, weak: true) + it.note.body
} else { it }

// Lists: an item stays on one page, e.g. a question with its answer
#show list: it => if it.children.len() == 1 { block(width: 100%, breakable: false, it) } else {
  for item in it.children { list(item) }
}

// A heading and the text below it, see generate-book.mjs
#let together(above, body) = block(width: 100%, breakable: false, above: above, body)

// A code block can break across pages, but its title and its first and last
// three lines stay together. A wrapped line continues with an indentation. New
// lines have a bar next to the color, which is hard to see in black and white.
#let code(title, language, body, highlighted) = {
  show raw.where(block: true): it => for line in it.lines {
    let indentation = line.text.len() - line.text.trim(at: start).len()
    block(
      width: 100%,
      breakable: false,
      spacing: 0pt,
      inset: (x: 4pt),
      fill: if line.number in highlighted { rgb("#f9e58f") },
      stroke: if line.number in highlighted { (left: 2pt) },
      sticky: line.number <= 2 or line.number in (line.count - 2, line.count - 1),
      if line.text == "" { v(1.35em) } else {
        set text(top-edge: 1em, bottom-edge: -0.35em)
        par(hanging-indent: (indentation + 4) * 0.602em, leading: 0pt, justify: false, line)
      },
    )
  }
  block(above: 1.4em, below: 0.5em, sticky: true, text(size: 9pt, weight: "bold", title))
  block(width: 100%, below: 1.4em, stroke: (y: 0.6pt), inset: (y: 4pt), raw(body, lang: language, block: true))
}

// The pages which start a part have no header. In print, the page numbers are on
// the outside.
#let header = context {
  let parts = query(heading.where(level: 1))
  let page = here().page()
  if parts.all(part => part.location().page() != page) {
    let part = parts.filter(part => part.location().page() < page).last().body
    let pageNumber = counter(std.page).display()
    set text(size: 9pt)
    if print and calc.even(page) { pageNumber + h(1fr) + part } else { part + h(1fr) + pageNumber }
  }
}

// The front matter has roman page numbers. The main matter starts with page 1,
// which is a right-hand page. The cover is not counted.
#let mainmatter(body) = {
  set page(header: none)
  pagebreak(weak: true, to: if print { "odd" } else { "even" })
  set page(numbering: "1", header: header)
  counter(page).update(1)
  body
}

#if not print {
  page(margin: 0in, image("/" + sys.inputs.cover, width: 100%))
  counter(page).update(1)
}

#align(center + horizon)[
  #text(size: 40pt, weight: "bold")[$title$]

  #text(size: 18pt)[$subtitle$]

  #v(2em)
  #text(size: 18pt)[$author$]
]
#pagebreak()
#align(bottom)[
  $title$, $subtitle$

  $rights$
]

#set page(numbering: "i", header: header, footer: none)
#show image: set image(width: 70%)
#show image: it => box(width: 100%, align(center, it))

#show outline.entry.where(level: 1): set text(weight: "bold")
#show outline.entry.where(level: 1): set block(above: 1.4em)
#show outline.entry: it => if print { block(it.indented(it.prefix(), it.inner())) } else { it }
#outline(title: [Table of Contents], depth: 2)

$body$

#metadata(none) <end>
