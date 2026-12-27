## React DOM

In the last sections, we defined the List component (e.g. `function List() { ... }`) and used it (e.g. `<List />`). There are different words for both. The function is the **component declaration**, and you write it only *once*. What you use in JSX, `<List />`, is a React **element**. For each element, React creates an **instance** of the component (read: the component gets instantiated). So with *one* declaration you can have *multiple* instances:

{title="Code Playground",lang="javascript"}
~~~~~~~
// declaration of the App component
function App() {
  return (
    <div>
      {/* creating an instance of the List component */}
      <List />
      {/* creating another instance of the List component */}
      <List />
    </div>
  );
}

// declaration of the List component
function List() { ... }
~~~~~~~

It works the same way for HTML elements: You can use as many `<li>` elements as you want. However, at the very beginning we started with the declaration of the App component, yet never came across its instantiation. It must be somewhere, otherwise the App component and all of its descendant components (read: all the components below it) in the component hierarchy would not render.

Open the *src/main.jsx* file to see the App component's instantiation with the `<App />` element. We don't need to change anything there. The file may differ a bit from your file, but the following snippet shows all the essential aspects of it:

{title="src/main.jsx",lang="javascript"}
~~~~~~~
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
~~~~~~~

There are two libraries imported at the beginning of the file: `react` and `react-dom`. While React is used for the day-to-day business of a React developer, React DOM is usually used once in a React application to connect React to the native HTML world. DOM (Document Object Model) is the name for the HTML elements of a page as the browser makes them available to JavaScript. Below the libraries, the file imports our CSS file and the App component.

Open the *index.html* file on the side and spot the HTML element whose `id` attribute equals `"root"`. That's exactly the element where React inserts itself into the HTML to start the entire React application, beginning with the App component. Here is what happens in the JavaScript file step by step:

* First, the browser's built-in `getElementById()` method returns the HTML element that we have seen in the *index.html* file.
* Second, the `createRoot()` function takes this HTML element and returns a root object. From now on, React is in charge of everything within the HTML element.
* And third, we call `render()` on the root object with JSX as the argument. Usually that's the `<App />` element.

The App component is wrapped in another component called `StrictMode`. It comes from React and doesn't display anything. Instead, **Strict Mode** helps you to find mistakes while you are developing the application. For example, it runs the function of each component twice, so don't be surprised if you see something twice in the browser's developer tools later. This doesn't happen in production.

By the way, you don't have to pass the App component to the `render()` method. It takes any other JSX too:

{title="Code Playground",lang="javascript"}
~~~~~~~
import { createRoot } from 'react-dom/client'

const title = 'React'

createRoot(document.getElementById('root')).render(
  <h1>Hello {title}</h1>,
)
~~~~~~~

So React DOM is everything that's needed to integrate React into any website which uses HTML. If you start a React application from scratch, there is usually only one `createRoot()` call in your application. However, if you happen to work on a legacy application that used something other than React before, you may see multiple `createRoot()` calls, because only certain areas of the application are powered by React.

Anyway, do you recall the introduction about the rise of single-page applications that are powered by only a small HTML file and a larger JavaScript file? You can see how everything fits together now. One small HTML file (here: *index.html*) and one larger JavaScript file (here: your *src/main.jsx* and *src/App.jsx* files together with React, bundled by Vite for production) are transferred from the web server to the browser. The HTML file is only there to request the JavaScript file and to provide the HTML element where React inserts itself. From there, React calls all the function components in the component hierarchy, and everything that you see in the browser is rendered by JavaScript.

### Exercises:

* Right-click on the page in your browser and select *View Page Source*. That's the HTML file from the server. Vite adds a few scripts to it while you are developing. Compare it with the *Elements* tab in the browser's developer tools (in Firefox: *Inspector* tab), where you can see the HTML after React has rendered your components.
* Create two instances of the List component in your App component. Afterward, undo this change.
  * Both instances display the same stories, because they use the same `list` variable. Think about how it could be possible to give each List component its own list.
* Read more about [component, element, and instance in React](https://www.robinwieruch.de/react-element-component/). You can stop when you reach the section "React Elements in Depth".
* Optional: Read more about [what can go wrong with createRoot](https://react.dev/reference/react-dom/client/createRoot#troubleshooting).

### Interview Questions:

* Question: What is the difference between a component declaration and a component instance?
  * Answer: The declaration is the function that you write once. An instance is created by React for each element (e.g. `<List />`) that you use in JSX.
* Question: What is React DOM used for?
  * Answer: It connects React to the HTML of a website by rendering a component (usually the App component) into an HTML element.
* Question: What does Strict Mode do?
  * Answer: It helps you to find mistakes during development, for example by running the function of each component twice. It has no effect in production.
