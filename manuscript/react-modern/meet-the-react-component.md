## Meet the React Component

Every React application is built on the foundation of **React components**. In this section, you will get to know your first React component, which is located in the *src/App.jsx* file. Open this file in your editor. It contains everything that you can see on Vite's demo page, so there is a lot going on in there. You don't need to understand it, because we will start from scratch.

The *src/App.jsx* file will be our focus throughout this book, unless otherwise specified. It will grow in size, because we will not split it up into multiple files in the beginning. For a beginner this is simpler to understand, because everything is in one place. Once you get more comfortable with React, I will show you how to split your React project into multiple files.

Let's start by reducing the component to a more lightweight version, so that you can get started without too much distracting [boilerplate code](https://bit.ly/3lZzckS). Delete everything in the *src/App.jsx* file and type the following lines instead:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function App() {
  return (
    <div>
      <h1>Hello React</h1>
    </div>
  );
}

export default App;
# leanpub-end-insert
~~~~~~~

By the way, you may have noticed that the code from Vite doesn't use semicolons at the end of a line. The book uses them in the files that we write ourselves. JavaScript accepts both.

Next, start your application with `npm run dev` on the command line, in case it isn't running anymore, and check what's displayed in the browser. You should see the headline "Hello React" showing up. It's still centered on the page and has a font size that we didn't choose, because there is some CSS left from the demo page. So let's clean up the rest of it, now that our component doesn't use it anymore:

* Delete everything in the *src/index.css* file, but keep the empty file. We will need it later.
* Delete the *src/App.css* file, the *src/assets/* folder, and the *public/icons.svg* file.

Afterward, the headline jumps to the left and uses the browser's default font. That's intended: Our application will look plain for quite some time, because we want to focus on React first. We will style it in a later section.

Before we dive deeper into each topic, here comes a quick overview of what's in your code and what we will cover more in-depth in the following sections:

* First, this React component, called App component, is just a JavaScript function. In contrast to other JavaScript functions, its name is written in [PascalCase](https://www.robinwieruch.de/javascript-naming-conventions/). The capital letter at the beginning matters where the component is used: While `<App />` stands for our component, React would take `<app />` for an HTML element. This kind of component is commonly called a **function component**. Function components are the modern way of using components in React. In older projects, you may come across class components too, but we will not need them in this book.
* Second, the App component doesn't have any parameters between its parentheses yet. In the upcoming sections, you will learn how to pass information (see **props** in a later section) from one component to another component. The function will receive this information as a parameter then.
* And third, the App component returns code that resembles HTML. You will see how this new syntax (see **JSX** in the next section) allows you to combine JavaScript and HTML for displaying highly dynamic and interactive content in a browser.

The last line of the file, `export default App`, is JavaScript as well. It makes the App component available for other files. That's how the *src/main.jsx* file, which starts our React application, is able to import it.

Like any other JavaScript function, a function component can have implementation details between the first line of the function and the return statement. You will see this in action many times throughout this book:

{title="Code Playground",lang="javascript"}
~~~~~~~
function App() {
  // you can do something in between

  return (
    <div>
      <h1>Hello React</h1>
    </div>
  );
}
~~~~~~~

You may have noticed that we never call the `App` function ourselves. That's the job of React. When React calls the function of a component to find out what should be displayed in the browser, we say that the component **renders**. This happens for the first time when the application starts (read: initial rendering, sometimes called first render), but also whenever something changes and the component may have to display something different (read: re-rendering). So keep in mind that everything in the function runs again with every rendering. We will learn more about this later too.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_meet-the-react-component).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_setup...2026_meet-the-react-component) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_meet-the-react-component-ts).
* Change the text of the headline, save the file, and keep an eye on the browser. Afterward, add a paragraph (read: `<p>` tag) below the headline. When you are done, bring back the "Hello React" version.

### Interview Questions:

* Question: What is a function component?
  * Answer: A JavaScript function which returns what should be displayed in the browser. Its name starts with a capital letter.
* Question: Who calls the function of a component?
  * Answer: React does, whenever it renders the component.
* Question: What is the difference between the initial rendering and a re-rendering?
  * Answer: The initial rendering happens when the component is displayed for the first time. A re-rendering happens when something has changed and React calls the function again.
