## React State

While you are not allowed to change React props, because they are only there to pass information from parent to child components, **React state** is there for information that changes over time (read: stateful values). These stateful values are created in a React component as state, can be passed down to child components with props as a vehicle, and can be replaced with a new value by calling a function. When state changes, the component with the state and all its descendant components will re-render (read: their component functions run again).

![](images/react-state.png)

Both concepts, props and state, have clearly defined purposes: While props are used to pass information down the component hierarchy, state is used to change information over time. Let's start with state in React with the following use case: Whenever a user types text into our HTML input field element in the Search component, the user wants to see this information (state) displayed below it. An intuitive (but not working) approach would be the following, where an assignment takes the place of the two logs and their comments in the event handler:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function Search() {
# leanpub-start-insert
  let searchTerm = '';
# leanpub-end-insert

  const handleChange = (event) => {
# leanpub-start-insert
    searchTerm = event.target.value;
# leanpub-end-insert
  };

  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" onChange={handleChange} />

# leanpub-start-insert
      <p>
        Searching for <strong>{searchTerm}</strong>.
      </p>
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

When you try this in the browser, you will see that the text does not appear below the HTML input field after typing into it. The variable changes, but React doesn't know about it, so it has no reason to render the Search component again. And even if it did, the function would run from the top and start with an empty string again. There is no error message in the browser either. But if you run `npm run lint` on the command line, you will see two warnings, `Cannot reassign variable after render completes` and `Cannot modify local variables after render completes`, with the advice to use state instead. The notes about React Compiler below them don't matter for now.

However, this approach is not too far away from the actual solution. What's missing is telling React that `searchTerm` is a stateful value. Fortunately, React offers us a function called `useState` for it. We have to import it at the top of the file, and then it replaces the variable from before:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useState } from 'react';
# leanpub-end-insert

...

function Search() {
# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useState('');
# leanpub-end-insert

  const handleChange = (event) => {
# leanpub-start-insert
    setSearchTerm(event.target.value);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

By using `useState`, we are telling React that we want to have a stateful value which changes over time. And whenever this stateful value changes, the affected components (here: Search component) will re-render to use it (here: to display the recent value). If you see a blank page instead, and the console says `useState is not defined`, the import at the top of the file is missing.

React's `useState` function takes an *initial state* as an argument. In our case it is an empty string. Calling this function returns an array with two entries: The first entry (`searchTerm`) represents the *current state*. The second entry (`setSearchTerm`) is a function to update this state. The book will refer to this function as *state updater function*. These two entries are everything we need to display the current state (read) and to update it (write).

![](images/react-usestate.png)

If you haven't seen the square brackets on the left side of an assignment before: That's JavaScript's array destructuring, a shorter way to read the entries of an array. Without it, we would need three lines instead of one:

{title="Code Playground",lang="javascript"}
~~~~~~~
const searchTermState = useState('');
const searchTerm = searchTermState[0];
const setSearchTerm = searchTermState[1];
~~~~~~~

When the user types into the input field, the input field's change event runs the event handler. The handler takes the value from the event's target and passes it to the state updater function to set the new state. Afterward, the component re-renders. The new state becomes the current state (here: `searchTerm`) and is displayed in the component's JSX.

The `useState` function is called a **React hook**. A hook is a function whose name starts with `use` and which gives a function component access to a feature of React, in this case to state. It's only one of many hooks provided by React, and this section only scratched the surface of hooks in React. You will learn more about them throughout the next sections. As for now, you should know that you can have as many `useState` hooks as you want in one or multiple components, and that state can be anything from a JavaScript string (like in this case) to a more complex data structure such as an array or object.

### When Does a Component Render?

Every component in a React application has one initial rendering followed by potential re-renderings. Usually the initial rendering happens when a React component gets displayed in the browser. Then whenever a user interacts with the application (e.g. by typing into an input field), the change is captured in React's state. This leads to a re-rendering of the component which manages the state and all its descendant components.

![](images/react-lifecycle.png)

Good to know: The current state doesn't change until the next rendering. See for yourself by adding a `console.log(searchTerm)` right after the `setSearchTerm(event.target.value)` in the event handler. When you type "Re" into the input field, you will see an empty line for the first letter and "R" for the second one. The log is always one step behind, because calling the state updater function only tells React to render the component again with a new state. The `searchTerm` variable of the rendering that's already there stays the same. Remove the log afterward.

As an exercise, put a `console.log()` into each of your components, right before the return statement. For example, the App component gets a `console.log('App renders')`, the List component gets a `console.log('List renders')` and so on. When you reload the page in the browser, all the logs should appear, each of them more than once. However, once you type into the HTML input field, only the Search component's log should appear. React only re-renders this component (and all of its potential descendant components) after its state has changed.

So why does every log appear twice, and the one of the Item component even four times? There are four, because there are two items in the list. And the doubling is no mistake in your code. It comes from Strict Mode, which we have seen around the App component in the *src/main.jsx* file. While you are developing, it lets React run every component function twice, because this makes it easier to find certain bugs. In production, there will be only one log for every rendering. Remove the logs once you are done with the exercise.

There is one last thing that might seem odd: The Search component's function runs from the top for every rendering, so you may think that `useState('')` starts with an empty string every time. However, React only uses the initial state for the initial rendering. It keeps the state in its own memory next to each component instance, and whenever the component re-renders, the `useState` hook returns the most recent state from there. Once a component isn't displayed anymore, its state is gone too.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_state).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_handler-function...2026_state) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_state-ts).
* Read more about [React's useState Hook](https://www.robinwieruch.de/react-usestate-hook/).
* Read more about [JavaScript array destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring#array_destructuring).
* Install the [React Developer Tools](https://react.dev/learn/react-developer-tools) for your browser (there is an extension for Chrome, Firefox, and Edge, but not for Safari). Then open the *Components* tab in the browser's developer tools, select the Search component, and watch its state while you type into the input field.
* Optional: Read more about [why Strict Mode renders every component twice](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-double-rendering-in-development).

### Interview Questions:

* Question: What is the difference between props and state?
  * Answer: Props are used to pass information down from a parent component to a child component. State is used for information that changes over time.
* Question: Why can't you use a normal variable instead of state in a component?
  * Answer: React doesn't know when a normal variable changes, so it doesn't render the component again. The variable would also start with its first value again whenever the component function runs.
* Question: What does `useState` return?
  * Answer: An array with two entries: the current state and the state updater function.
* Question: Which components re-render when state changes?
  * Answer: The component which manages the state and all its descendant components.
