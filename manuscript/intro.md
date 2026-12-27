# Foreword

I've been a React developer from the very beginning. When I first came across React, it seemed a bit mysterious to me, because in contrast to its competitors it was all about components. More than a decade later, I can't imagine working with any other framework in the near future. React keeps reinventing itself and pushes other frameworks to evolve as well. I work closely with companies as a freelance web developer, and React is my daily companion in every project.

"The Road to React" was first published in 2016, and since then I have almost rewritten it every year. The book teaches the fundamentals of React. You will build a real-world application in plain React without complicated tooling. Everything from project setup to deployment will be explained to you. The book comes with additional reading material and exercises. After reading the book, you will be able to build your own applications in React.

In The Road to React, I offer a foundation before you dive into the broader React ecosystem. The book explains general concepts, patterns, and best practices for a real-world React application. Essentially, you will learn to build your own React application from scratch, with features like pagination, client-side and server-side searching, and advanced interactions like sorting. I hope this book captures my enthusiasm for React and JavaScript, and that it helps you get started with it.

I also hope that you enjoy reading it. If you have any feedback, feel free to reach out to me on Twitter/X at [@rwieruch](https://x.com/rwieruch) or on [LinkedIn](https://tinyurl.com/c2y283mk). I would love to hear from you!

Since lots of sweat and tears went into writing this book, I would appreciate it if you shared it with your friends and coworkers. It would mean a lot to me and help me reach more people who want to learn web development. I dedicate this book to all the aspiring web developers who are eager to learn.

Happy coding!

## About the Author

I am a German full-stack developer dedicated to learning and teaching JavaScript. After obtaining my Master's Degree in computer science, I gained experience in the startup world, where I used JavaScript intensively during both my professional life and my spare time. For a few years, I worked closely with an exceptional team of engineers at a company in Berlin, developing large-scale JavaScript applications, which eventually led to a desire to teach others about these topics.

During my time as a developer in Berlin, I regularly wrote articles about web development on my website. I received great feedback from people learning from my articles, which allowed me to improve my writing and teaching style. Article after article, I got better at teaching others. I find it fulfilling to see students thrive when I give them clear objectives and short feedback loops.

Currently, I work as a freelance developer and help companies with their products. You can find more information about me and how to work with me on my [website](https://www.robinwieruch.de/).

## FAQ

**How do I get updates?**

You can subscribe to my [Newsletter](https://rwieruch.substack.com/). My objective is to only share quality content there.

**Is the learning material up-to-date?**

Programming books are usually outdated soon after their release, but since this book is self-published, I can update it as needed whenever a new version of something related to this book gets released. This edition uses React 19 and Vite 8. If something looks different on your machine, compare your project with the source code which is linked at the end of a section, because it comes with the exact versions that were used for this edition.

**Can I get a digital copy of the book if I bought it on Amazon?**

If you have bought the book on Amazon, you may have seen that the book is available on my website too. Write me an email with the receipt from Amazon, so that I can unlock the content for you. On my website, you always have access to the latest version of the book. I honestly thank you for your support, and a review on Amazon would be fantastic!

**Why is the print version so large?**

It was my intention to make the printed book extra-large, for the sake of giving larger code snippets enough space, but also for giving you enough space to work with it.

**Why is the book written like a long-read tutorial?**

If you have read programming books before, you may be surprised by how this book is written and structured. When I started coding myself, there were not many hands-on books about coding out there. However, I've always been a good learner when I got practical step-by-step instructions which taught me the what, how, and why. By self-publishing this book, I wanted to bring this experience to other developers.

**Where do I get help?**

If you get stuck in a section, I encourage you to join the community on [Discord](https://discord.gg/ssE5VMSPkV), where you can share your thoughts and questions with other learners. If you find a bug in the code or a mistake in the book, feel free to open an issue on [GitHub](https://github.com/the-road-to-learn-react/the-road-to-react/issues). Your help is very much appreciated!

## Who is this book for?

**JavaScript Beginners**

If you just started out with web development and have a basic grasp of JavaScript, CSS, and HTML, this book should give you everything that's needed to learn React. What I mean by a basic grasp of JavaScript is listed in the Requirements section. However, if you feel there is a gap in your JavaScript knowledge, don't hesitate to read up on that topic before continuing with the book. You will also find lots of references to fundamental JavaScript knowledge in this book.

**JavaScript Veterans**

If you used JavaScript with jQuery, MooTools, or Dojo extensively back in the day, the new JavaScript era may seem overwhelming when you get back on track with it. However, most of the fundamental knowledge hasn't changed. It's still JavaScript and HTML under the hood, so this book should give you a good start with React.

**JavaScript Enthusiasts**

If you are coming from another modern SPA framework like Angular or Vue, there may be lots of differences in how to write applications with React. However, all these frameworks share the same fundamentals of JavaScript and HTML. After a mindset shift to get comfortable with React, you should be doing just fine.

**Non-JavaScript Developers**

If you are coming from another programming language, you should be more familiar than others with the different aspects of programming. After picking up the fundamentals of JavaScript and HTML, you should have a good time learning React with me.

**Designers and UI/UX Enthusiasts**

If your main profession is in design, user interaction, or user experience, don't hesitate to pick up this book. You may already be quite familiar with HTML and CSS, which is a plus. After going through some more JavaScript fundamentals, you should be good to get through this book. These days UI/UX is moving closer to the implementation details, which are often taken care of with React, so it's a great advantage to know how things work in code.

**Team Leads, Product Owners, or Product Managers**

If you are a team lead, product owner, or product manager of your development department, this book should give you a good breakdown of all the essential parts of a React application. Every section explains one React concept, pattern, or technique to add another feature or to improve the overall architecture. It's a well-rounded reference guide for React.

## How do I read the book?

Most programming books are high-level and go into a lot of technical detail, but they don't get their readers into coding. That's why this book may be different from the books that you are used to reading in this domain, because it attempts to teach aspiring developers actual programming. I try to keep a good balance between being pragmatic, by giving you all the tools to get the job done, and being detail-oriented, by giving you as much information as needed to understand these tools and how they are used in practice.

**Follow the Path**

You will build one application from the first section to the last one. Every section introduces you to a new topic and continues with the code from the section before, so it's best to read them in order. The biggest side path is styling, because there are different ways to style a React application and you will only need one of them. The sections after it don't depend on your choice, because the book continues there with the application without styling. Toward the end, there are two smaller steps which are optional too: one about performance and one about fetching data with a library called TanStack Query. You can skip both without missing anything for the sections after them.

The source code for every section with code changes is available on GitHub. You will find the links in the exercises at the end of the section. If you have a print version of the book, you don't need to type these links. Open [tinyurl.com/road-to-react-code](https://tinyurl.com/road-to-react-code) instead, where you will find the links for all sections in the order of the book. The first link shows you the whole project at this point. The second link shows you only the source code changes (read: the lines that were added or removed in this section). If your application doesn't work as expected, compare it with these changes first. There is also a link to the same code in TypeScript. If you don't know TypeScript yet, you can ignore this link, because the book teaches React with JavaScript. Later there is a section about TypeScript, and from there on the book continues with it.

The exercises also give you things to try and more to read. If you are a fast-paced learner who doesn't want to go into much detail, it's possible to read from section to section without them. However, if you want to dive deeper into a certain topic, you can follow the links. Many sections end with a few interview questions too. They only ask about what you have learned in the section, so try to answer them in your own words before you read the answer.

**Take Notes**

If you have a print version of the book, do not hesitate to underline paragraphs, to write notes, or to annotate code snippets. If you don't have a print version, keep a notebook on the side. Taking notes reinforces what you have learned, and you can always come back to them. With every new topic, you will get a better understanding of the big picture and how the smaller pieces fit together, so it's a great exercise to write down what you have learned on a piece of paper.

**Code Code Code**

Every section introduces you to a new topic in a pragmatic way. For this reason, just reading through the section does not suffice to become a developer, because there are lots of things going on in one section alone. So you shouldn't rush from section to section. Instead, I recommend having a computer by your side which allows you to code along the way.

Do not just copy and paste the code. Instead, type it yourself. Do not be satisfied with just using the code from the book. Instead, experiment with it. See what breaks the code and how to fix it. See how certain changes affect the result. And see how you can extend or even improve the code by adding a few lines to it. That's what coding is all about, after all. It does not help you to rush through the book if you haven't written a single line of code. So get your hands dirty and do more coding than reading!

The same goes for AI tools. I use them for my own work too, but when you are learning React, I recommend writing the code yourself first. An AI can write every section of this book for you in no time, but afterward you won't know whether its code is any good. Instead, ask it the questions that you would ask a colleague sitting next to you: What does this error message mean? Why do we need this line? And because an AI can be wrong too, run the code and see for yourself.

**Anticipate**

There will be many coding problems presented in this book. Sometimes I will give you the option to solve things yourself before reading about the solution in the next paragraph or code snippet. However, repeating myself would break the flow of reading, so I keep these encouragements to a minimum. Instead, I am hoping for your eagerness to jump ahead. Try to solve things before I get the chance to present you with the solution. Only by trying, failing, and solving a problem will you become a better developer.

**Take Breaks**

Since every section introduces you to a new topic, it's easy to forget what you have learned in the previous section. In addition to coding along with every section, I recommend taking breaks between the sections to let everything sink in. Read the section, code along the way, do the exercises afterward, code even a bit more if you like, and then rest. Think about what you have learned while taking a walk outside, or speak with someone about it, even if this other person is not into coding. After all, taking breaks is always essential if you want to learn something new.
