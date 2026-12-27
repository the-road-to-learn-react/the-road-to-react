## React Side-Effects

A React component's returned output is defined by its props and state. However, a component often has to do more than just returning JSX. For example, it has to store something in the browser, request data from a remote API (read: an API on a server), measure the width and height of an HTML element, or start a timer. All of this happens outside of React and is called a **side-effect**. A side-effect can affect a component's output too, for example when the requested data arrives. These are only a few examples of side-effects in React components, and we will use one of them next.

At the moment, whenever you search for a term in our application, you will get the result. However, once you close the browser and open it again, the search term isn't there anymore. Wouldn't it be a great user experience if our application could remember the most recent search, so that the browser displays it whenever the application restarts?

Let's implement this feature by using the browser's local storage. It's a small storage where a website can save texts which are still there after the browser has been closed. Every text gets an identifier (read: a key), so that we can find it again later. First, store the search term under the key `'search'` whenever a user types into the HTML input field:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);

# leanpub-start-insert
    localStorage.setItem('search', event.target.value);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

If you type something into the input field and reload the page, the field still shows "React", because we only write to the local storage so far. But your search term is already there. You can find it in the browser's developer tools (in Chrome in the *Application* tab under *Local storage*, in Firefox and Safari in the *Storage* tab under *Local Storage*).

Second, use the stored value, if there is one, as the initial state of the `searchTerm`. Otherwise, default to our initial state (here: "React") as before:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useState(
    localStorage.getItem('search') || 'React'
  );
# leanpub-end-insert

  ...
}
~~~~~~~

Good to know: The `getItem()` method returns the stored text, or `null` if there is nothing stored under this key. [JavaScript's logical OR operator](https://mzl.la/3aXxryd) `||` returns the value on its left side if JavaScript treats this value as true. Otherwise it returns the value on its right side. Since `null` is treated as false, we get "React" as the default value when a user opens the application for the first time.

When you use the input field and reload the page now, the browser should remember the latest search term. Essentially, we synchronized the browser's local storage with React's state: We initialize the state with the value from the local storage (or a default value), and we write every new value to the local storage and to the state.

However, there is a bug hiding in the last snippet. Try it yourself: Backspace the search term until the input field is empty and all stories are displayed. Then reload the page. The input field shows "React" again, even though the most recent search was an empty field. That's because the local storage returns an empty string this time, and JavaScript treats an empty string as false, just like `null`. So the logical OR operator takes "React" once more.

What we want is the default value only if there is no stored value at all. This is what [JavaScript's nullish coalescing operator](https://mzl.la/2Z4bsU4) `??` does. It returns the right side only if the left side is `null` or `undefined`:

{title="Code Playground",lang="javascript"}
~~~~~~~
console.log(null || 'React'); // 'React'
console.log(null ?? 'React'); // 'React'

console.log('' || 'React'); // 'React'
console.log('' ?? 'React'); // ''
~~~~~~~

So let's replace the `||` operator with the `??` operator:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [searchTerm, setSearchTerm] = useState(
# leanpub-start-insert
    localStorage.getItem('search') ?? 'React'
# leanpub-end-insert
  );

  ...
}
~~~~~~~

Reload the page again: An empty input field stays empty now.

The feature is complete, but there is one flaw that may introduce bugs in the long run: The handler function should mostly be concerned with updating the state, but now it has a side-effect too. If we used the `setSearchTerm` state updater function somewhere else in our application (e.g. for a button that resets the search), we would have to update the local storage there too, and it's easy to forget it. Let's fix this by handling the side-effect in one central place and not in a specific handler. We'll use **React's useEffect Hook** to run the side-effect each time the `searchTerm` changes. Import `useEffect` next to `useState`, and remove the line with `localStorage.setItem()` from the `handleSearch` function, because the effect does this job from now on:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useState } from 'react';
# leanpub-end-insert

function App() {
  ...

  const [searchTerm, setSearchTerm] = useState(
    localStorage.getItem('search') ?? 'React'
  );

# leanpub-start-insert
  useEffect(() => {
    localStorage.setItem('search', searchTerm);
  }, [searchTerm]);
# leanpub-end-insert

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  ...
}
~~~~~~~

React's useEffect Hook takes two arguments: The first argument is a function that runs our side-effect. In our case, the side-effect stores the `searchTerm` in the browser's local storage. The second argument is a **dependency array** of variables. React always renders the component first and runs the function afterward. After the initial rendering, the function always runs. After every re-rendering, it only runs if one of the variables in the dependency array has changed. In our case, that's every time the `searchTerm` changes (e.g. when a user types into the HTML input field).

There are two more versions of the dependency array, and it's easy to mix them up. If you leave out the second argument, the function runs after every rendering of the component, no matter what has changed. If the dependency array is an empty array, the function only runs after the initial rendering, and changes are ignored from there:

![](images/effect-timing.png)

As a rule of thumb: If the function uses a variable from props or state, the variable belongs in the dependency array. If you forget one, the linter will remind you when you run `npm run lint`.

If you log something in the function, you will see the log twice when you load the page, even with an empty dependency array. You already know the reason from the logs in our components: While you are developing, Strict Mode does things twice to help you find bugs, and this includes running every effect a second time after the initial rendering. In our case, it stores the same search term twice, which doesn't do any harm. In production, the effect runs once.

Not everything needs an effect though. For example, we compute the `searchedStories` from the stories and the `searchTerm` while the component renders. There is nothing outside of React involved, so there is no side-effect and no need for `useEffect`.

In conclusion, by using the `useEffect` hook instead of managing the side-effect in the event handler, it doesn't matter anymore who changes the search term. *Whenever* and *wherever* the `searchTerm` state is updated via `setSearchTerm`, the browser's local storage will always be in sync with it.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_side-effects).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_props-handling...2026_side-effects) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_side-effects-ts).
* Give the effect's function a `console.log()` and check when the log appears: when you load the page, and when you type into the input field.
  * Replace the dependency array with an empty array. When does the log appear now, and is your search still stored? If React logs an error after you have saved the file, that's because the dependency array shouldn't change while the application is running. It's gone after you reload the page.
  * Leave out the dependency array. You won't see a difference from `[searchTerm]` yet, because the search term is the only state in our application. Undo your changes afterward.
* Read more about [React's useEffect Hook](https://www.robinwieruch.de/react-useeffect-hook/). You can stop when you reach the section "Only on Update". Because of Strict Mode, you will see some of the logs twice.
* Optional: Read more about [when you don't need an effect](https://react.dev/learn/you-might-not-need-an-effect).

### Interview Questions:

* Question: What is a side-effect in a React component?
  * Answer: Everything that reaches outside of React, for example writing to the browser's local storage, requesting data from a remote API, or starting a timer.
* Question: When does the function of a `useEffect` hook run without a dependency array, with an empty array, and with `[searchTerm]`?
  * Answer: Without an array, it runs after every rendering. With an empty array, it runs only after the initial rendering. With `[searchTerm]`, it runs after the initial rendering and whenever the `searchTerm` has changed.
* Question: Why is it better to store the search term in an effect than in the event handler?
  * Answer: The effect runs whenever the state changes, no matter where it was updated. The handler covers only one of these places.
* Question: What is the difference between `||` and `??` for a default value?
  * Answer: The `||` operator uses the default value for everything that JavaScript treats as false, so also for an empty string. The `??` operator uses it only for `null` and `undefined`.
