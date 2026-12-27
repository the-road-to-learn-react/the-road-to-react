# The Road to React [Book]

Official repository for [The Road to React](http://roadtoreact.com/). If you want to leave a review, please do it on [Amazon](https://amzn.to/2LHjxRB) or [Goodreads](https://www.goodreads.com/book/show/37503118-the-road-to-learn-react).

## Updates, Help and Support

* Get book updates via [E-Mail](https://rwieruch.substack.com/) or [Twitter](https://twitter.com/rwieruch)
* Get help, while learning with the book or teach others, in the official [Slack Channel](https://courses.robinwieruch.de/community-join)
* Find out how you can [support the Book](https://www.robinwieruch.de/about/)

## PDF and EPUB

The *manuscript/* folder has the whole book as Markdown, and *manuscript/Book.txt* lists the files in their order. In a code block, the first line is the name of the file, and the numbers in the curly braces are the lines which are new (the name of the file counts as line 1).

Run `node scripts/generate-book.mjs` to generate the *dist/* folder with everything for the shops. Never edit the generated files, because the next run replaces them:

* *the-road-to-react.pdf*: the PDF for reading on a screen, with the cover
* *the-road-to-react.epub*: the e-book for Kindle and other e-readers, with the cover
* *the-road-to-react-paperback.pdf*: the inside of the paperback, without the cover
* *the-road-to-react-paperback-cover.pdf*: the back, spine and front of the paperback
* *the-road-to-react-cover.png* and *the-road-to-react-cover-kindle.jpg*: the covers for the shop pages

The script runs on a Mac and needs [Pandoc](https://pandoc.org/) and [Typst](https://typst.app/) (`brew install pandoc typst`), and the font Calibri for the covers. For a new edition, change the year in *scripts/book/metadata.yaml* and in the two SVG files of the *cover/* folder.

## Contribute

You can help to improve the book by opening Issues and Pull Requests (PR).

You can open up any PR that corrects spelling or explains a certain lesson with more detail. When writing such a technical book, you get fast blind on what needs more explanation and on what is already explained well.

In addition, you can open Issues when you run into problems. In order to make the fix for the Issue as easy as possible, please provide a couple of details such as error log, screenshot, which page of the book it happened, your node version (command line: `node -v`) and a link to your own repository. Not all of these details are mandatory, but most of them help to fix the Issue and to improve the book.

Thanks a lot for your help!
