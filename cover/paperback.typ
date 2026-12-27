// Paperback cover for Amazon KDP: back, spine and front in one page.
// typst compile --input pages=347 paperback.typ paperback.pdf
// Measurements: https://kdp.amazon.com/en_US/help/topic/G201953020
#let pages = int(sys.inputs.at("pages"))
#let guides = sys.inputs.at("guides", default: "") != ""

#let trim = (width: 8.5in, height: 11in)
#let bleed = 0.125in
#let spine = pages * 0.002252in // white paper
#let bar = 0.28in

#let dark = rgb("#17140b")
#let yellow = rgb("#edce71")

#set page(
  width: 2 * bleed + 2 * trim.width + spine,
  height: 2 * bleed + trim.height,
  margin: 0in,
  fill: if "image" not in sys.inputs { dark },
)

// The build draws this file twice: first as an image, and then as a PDF which
// has nothing but this image, because KDP recommends one flat layer in CMYK.
#show: cover => if "image" in sys.inputs { image(sys.inputs.image, width: 100%, height: 100%) } else { cover }

#set text(font: "Calibri", size: 14pt, fill: white, lang: "en")
#set par(leading: 0.62em, spacing: 1.1em)

// Front: the same file as the cover of the e-book. The bar and the tab at the
// edges are a bit higher, because the cut can be off by 0.125 in.
#place(dx: bleed + trim.width + spine, dy: bleed, image("cover.svg", width: trim.width))
#place(rect(width: 100%, height: bleed + bar, fill: yellow))
#place(bottom, dx: bleed + trim.width + spine + 1018 / 2550 * trim.width, rect(width: 514 / 2550 * trim.width, height: bleed + bar, radius: (top: 0.12in), fill: yellow))

// Spine
#place(dx: bleed + trim.width, dy: bleed + bar, box(width: spine, height: trim.height - bar, align(center + horizon,
  rotate(90deg, reflow: true, box(width: trim.height - bar - 1.2in, {
    text(29pt, weight: "bold")[The Road to React]
    h(1fr)
    text(19pt, weight: "bold", tracking: 2pt)[Robin Wieruch]
  })))))

// Back
#place(dx: bleed + 0.9in, dy: bleed + 1.1in, box(width: trim.width - 1.8in, {
  text(27pt, weight: "bold", fill: yellow)[Build one application, step by step]
  v(0.1in)
  [
    The Road to React teaches you the fundamentals of React. You will build a real-world application in plain React, from an empty project to a website that you can share with your friends.

    You learn by doing: Every section introduces one topic and explains why you need it. Try it yourself first, and then compare your code with the solution. Exercises and interview questions help you to remember what you have learned.
  ]
  v(0.12in)
  text(17pt, weight: "bold", fill: yellow)[What you will learn]
  set list(marker: text(fill: yellow)[•], spacing: 0.75em)
  [
    - Components, JSX, props, and state
    - Side-effects, custom hooks, and reducers
    - Fetching data from an API, with loading and error states
    - Search, forms, sorting, and pagination
    - Styling with CSS, CSS Modules, or Tailwind CSS
    - Testing with Vitest and React Testing Library
    - TypeScript, React Compiler, and TanStack Query
    - Deploying your application to GitHub Pages
  ]
  v(0.12in)
  [All you need are the basics of JavaScript, HTML, and CSS. TypeScript comes later in the book. The source code of every step is available online.]
}))
#place(bottom, dx: bleed + 0.9in, dy: -bleed - 0.55in, box(width: 4.1in, {
  line(length: 1.71in, stroke: 2pt + yellow)
  v(0.05in)
  text(17pt, weight: "bold", fill: yellow)[About the Author]
  parbreak()
  [Robin Wieruch is a German full-stack developer who has worked with React from the beginning.]
  parbreak()
  text(fill: yellow, weight: "bold")[www.roadtoreact.com]
}))

#if guides {
  let guide(x, y, w, h, c) = place(dx: x, dy: y, rect(width: w, height: h, stroke: (paint: c, thickness: 1.5pt, dash: "dashed")))
  guide(bleed, bleed, 2 * trim.width + spine, trim.height, red)
  guide(bleed + trim.width, 0in, spine, 100%, aqua)
  guide(bleed + trim.width + 0.0625in, bleed + 0.125in, spine - 0.125in, trim.height - 0.25in, lime)
  place(dx: bleed + trim.width - 0.25in - 2in, dy: bleed + trim.height - 0.25in - 1.2in, rect(width: 2in, height: 1.2in, fill: white, align(center + horizon, text(fill: black)[barcode by Amazon])))
}
