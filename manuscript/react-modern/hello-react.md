# Fundamentals of React

In this first part of the book, we'll cover the fundamentals of React, with which we'll create our first React project. The project is called *Hacker Stories*: an application that shows a list of tech stories which you can search through. We will start with a simple list, and then explore new use cases for React by implementing real features like client-side and server-side searching, remote data fetching, and advanced state management, the same way you would develop an actual web application. By the end, you will have a fully running React application that interacts with real-world data.

The following drawing shows the finished application and the sections of the book in which you will build its parts:

![](images/finished-app.png)

## Hello React

Single-page applications ([SPA](https://bit.ly/3BZOL1o)) became popular with first-generation SPA frameworks like AngularJS (by Google), Ember, Knockout, and Backbone. Using these frameworks made it easier to build web applications that went beyond vanilla JavaScript (read: JavaScript without any library) and jQuery. React, yet another solution for SPAs, was released by Facebook later, in 2013. These days it isn't owned by Facebook (now: Meta) anymore, but by the independent React Foundation.

For a moment, let's go back in time before SPAs existed: In the past, websites and web applications were rendered on the server. A user visited a URL in a browser and requested one HTML file and all its associated CSS and JavaScript files from a web server. After some network delay, the user saw the rendered HTML in the browser (here: the client) and started to interact with it. Every additional page transition (meaning: visiting another URL) initiated this chain of events again. In this version from the past, essentially everything crucial was done by the server, whereas the client played a minimal role by just rendering page by page. While barebones HTML and CSS were used to structure and style the application, just a little bit of JavaScript was thrown into the mix to make interactions (e.g. toggling a dropdown) or advanced styling (e.g. positioning a tooltip) possible. A popular JavaScript library for this kind of work was jQuery.

In contrast, SPAs shifted the focus from the server to the client. The most extreme version of it: A user visits a URL and requests *one small HTML file* and *one larger JavaScript file*. After some network delay, the browser runs the JavaScript. The user sees the HTML *rendered by JavaScript* and starts to interact with it. An additional page transition *doesn't* request another HTML file from the web server, but uses the initially requested JavaScript to render the new page. Every additional interaction by the user is handled on the client too. The server is only needed again when there is new data to show, for example when our application requests stories later in this book.

React, among the other SPA solutions, makes this possible. With the rise of React, the concept of components became popular. Every component defines its look and feel with HTML, CSS, and JavaScript. Once a component is defined, it can be used in a hierarchy of components for creating an entire application. Even though React itself is only a library for these components, the surrounding ecosystem makes it a flexible framework. For example, if you want to have more than one page in your application, you can add another library for it.

### Why React and Vite?

So why learn React and not one of the others? To be honest, all of these frameworks solve the same problem, and if you have learned one of them, it's not difficult to pick up another one. However, React is the most used one of them, so there are lots of libraries and learning resources out there for you. It also has a slim API (read: there are only a few functions you need to know), and most of what you will write is just JavaScript.

These days the focus is shifting back to the server, and React runs there too. Frameworks like Next.js are built on top of React and can render components on the server before they send the HTML to the browser, so in a way we have come full circle. The React documentation recommends starting a new application with such a framework, but it also says that you can start without one if you just want to learn the basics of React. That's exactly what we want to do here. Therefore we will use Vite, which runs our application while we are developing it and prepares it for production at the end. Apart from that, Vite stays in the background, so you can focus on React and its fundamentals without getting distracted by a framework. You will need components, props, state, and hooks in a framework too, and rendering on the server is just another skill on top that you can learn after this book.

React has a stable yet thriving ecosystem and a welcoming community. We are happy to welcome you :-)

### Exercises:

* Read more about [how we moved from websites to web applications](https://www.robinwieruch.de/web-applications/). You can stop when you reach the section about code splitting.
* If you don't feel confident with JavaScript yet, go through [MDN's JavaScript course for beginners](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting) first, or keep it open on the side.
* Optional: Watch [React.js: The Documentary](https://bit.ly/3xrvxkI) (78 minutes).
* Optional: Read more about [how to learn a framework](https://www.robinwieruch.de/how-to-learn-framework/) if you need a motivational boost.

### Interview Questions:

* Question: What is the difference between a server-rendered website and a single-page application?
  * Answer: With a server-rendered website, the browser requests a new HTML file from the server for every page. With a single-page application, the browser requests one small HTML file and one larger JavaScript file, and from there JavaScript renders every page in the browser.
* Question: Does a single-page application still need a server after it has been loaded?
  * Answer: Not for rendering another page, but for requesting new data.
* Question: Is React a library or a framework?
  * Answer: React itself is a library for components. Together with other libraries from its ecosystem, it can be used like a framework.
* Question: When would you start a React project with a framework like Next.js, and when without one?
  * Answer: The React documentation recommends a framework for new applications, for example because it can render components on the server too. If you just want to learn the basics of React, you can start without one.
