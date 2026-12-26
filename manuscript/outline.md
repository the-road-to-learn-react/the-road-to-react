# What Comes Next

We've reached the end of The Road to React. You started with a headline which said "Hello React", and now there is an application on the internet which you have typed yourself, line by line. I hope you enjoyed the way there, and that you are a little bit proud of it.

Take a moment to look back at what you have learned. You can split a user interface into components and let them talk to each other with props and callback handlers. You know when to use state, when to compute a value instead, and when you need a side-effect. You can fetch data from an API, and you know what may go wrong on the way. You have written your own hooks and a reducer, you have organized your project in files, tested it, added types to it, and deployed it. That's what React developers do all day. The rest is practice.

## Build Something of Your Own

Before you start with another book, course, or tutorial, I recommend building something yourself. Take a week for it, and don't worry about making it perfect. If you don't know where to start, extend our application first:

* **Favorites:** Let users mark stories as favorites and show them in a second list. They should still be there after reloading the page.
* **Comments:** Show the comments of a story when a user clicks on their number. The [Hacker News API](https://hn.algolia.com/api) has an endpoint for a single story with all its comments.
* **Dark mode:** Let users switch between a light and a dark version, and remember their choice.

Afterward, start from an empty folder. Find an API with data that you care about, whether it's about football, recipes, or the weather, and build a small application around it. You will get stuck, and you will look things up in this book again. That's not a sign that you haven't understood it, because that's how all of us work. Once your application is online, show it to others, for example in the [Discord community](https://discord.gg/ssE5VMSPkV). I'm always interested in seeing what my readers have built!

## Where to Go from Here

Sooner or later, your own application will need something that we haven't covered. You don't have to learn all of it, and certainly not at once. These are the topics that you will most likely meet first, roughly in the order in which you will need them:

* **Routing:** Our application has only one page. As soon as you want to have more of them, each with its own URL, you need a router, and [React Router](https://www.robinwieruch.de/react-router/) is a popular library for it.
* **React Context:** When you notice that you are passing the same prop through five components, and four of them don't need it, it's time for Context. It also works well with something that you already know, as you can see in React's guide on [combining a reducer with Context](https://react.dev/learn/scaling-up-with-reducer-and-context).
* **Frameworks:** I promised to come back to them. A framework like [Next.js](https://nextjs.org/learn) comes with a router, renders your components on a server, and gives you a place for your own backend code, for example to talk to a database. The price for it is that there is more to learn, and that you need a server or a hosting provider which runs it. For an application like ours, it would be too much, but for a product with user accounts and its own data, it's a good place to start.
* **Server Components:** In such a framework, you will come across components which only run on the server. They can read data directly, without an effect and without a request from the browser, but they can't have state or event handlers. For these, you still need the kind of components that you have learned about in this book, which are called Client Components there. React's documentation has a [page about Server Components](https://react.dev/reference/rsc/server-components), but don't start with it. They make much more sense once you use a framework.

You will recognize a lot in all of these topics, because components, props, state, and hooks are the same everywhere. That's why we have spent so much time on them.

If you want to continue with me, I have made a course about Next.js, [The Road to Next](https://www.road-to-next.com/), which starts about where this book ends. I also write about React and web development on my [website](https://www.robinwieruch.de/), and my [newsletter](https://rwieruch.substack.com/) tells you when there is something new.

Thank you for reading The Road to React. Now close the book and build something!

Robin Wieruch
