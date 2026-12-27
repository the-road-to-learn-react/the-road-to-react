## React Custom Hooks

So far, we've covered the two most popular hooks in React: useState and useEffect. The former is used for values that change over time, the latter for side-effects. There are more hooks that come with React, but next we'll tackle **custom hooks**, which means creating a hook yourself.

We will use the two hooks that we already know to create a new custom hook called `useStorageState`, which keeps the component's state in sync with the browser's local storage. In our App component, we want to use it the same way as React's useState Hook. It should take an initial state and return the current state and a state updater function. The only difference is that it takes care of the local storage under the hood:

{title="Code Playground",lang="javascript"}
~~~~~~~
// with React's hook
const [searchTerm, setSearchTerm] = useState('React');

// with our custom hook
const [searchTerm, setSearchTerm] = useStorageState('React');
~~~~~~~

Let's write the hook first and use it afterward. A custom hook is just a function, so we can define it above the App component. Copy the `useState` and `useEffect` hooks from the App component into it. Then replace the fixed `'React'` with an argument called `initialState`, and return the two values that the App component needs:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useEffect, useState } from 'react';

# leanpub-start-insert
function useStorageState(initialState) {
  const [searchTerm, setSearchTerm] = useState(
    localStorage.getItem('search') ?? initialState
  );

  useEffect(() => {
    localStorage.setItem('search', searchTerm);
  }, [searchTerm]);

  return [searchTerm, setSearchTerm];
}
# leanpub-end-insert

function App() {
  ...
}
~~~~~~~

Nothing has changed in the browser, because we don't use our hook yet. So next, use it in the App component. The new line replaces the `useState` hook with the `localStorage.getItem()` in it. The whole `useEffect` hook gets deleted in the App component too, because both live in our custom hook now:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const stories = [ ... ];

# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useStorageState('React');
# leanpub-end-insert

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  ...
}
~~~~~~~

The application should work the same way as before. If you see a blank page and `useStorageState is not a function or its return value is not iterable` in the browser's console, the custom hook doesn't return the array.

We are following two conventions of React's built-in hooks here. First, the name of every hook starts with "use". And second, our hook returns its values as an array, like useState does. With array destructuring, the App component can give these values any name (e.g. `searchTerm` and `setSearchTerm`).

The first convention is more than a matter of taste, because there are rules for hooks: You can only call a hook in a function component or in another hook, and only at the top level of it, so not in a condition, in a loop, or in an event handler. Thanks to the "use" in the name, you and the linter can see where these rules apply.

Another goal of a custom hook should be reusability. At the moment, all the names in our hook are about the search, even though it could store any other text for us as well. So let's rename `searchTerm` to `value` and `setSearchTerm` to `setValue` within the custom hook:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function useStorageState(initialState) {
# leanpub-start-insert
  const [value, setValue] = useState(
# leanpub-end-insert
    localStorage.getItem('search') ?? initialState
  );

  useEffect(() => {
# leanpub-start-insert
    localStorage.setItem('search', value);
  }, [value]);

  return [value, setValue];
# leanpub-end-insert
}
~~~~~~~

There is still one problem with this custom hook: It always uses `'search'` as the key for the local storage. If we used the hook a second time in our application (e.g. for another input field), both hooks would read and write the same entry, so they would overwrite each other's values. To fix this, we have to pass in the key from the outside as well. Change the hook and its usage in the App component together before you save the file:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function useStorageState(key, initialState) {
# leanpub-end-insert
  const [value, setValue] = useState(
# leanpub-start-insert
    localStorage.getItem(key) ?? initialState
# leanpub-end-insert
  );

  useEffect(() => {
# leanpub-start-insert
    localStorage.setItem(key, value);
  }, [value, key]);
# leanpub-end-insert

  return [value, setValue];
}

function App() {
  ...

# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );
# leanpub-end-insert

  ...
}
~~~~~~~

If you forget the App component, its `'React'` becomes the key, and there is no initial state anymore. You will see a blank page and `Cannot read properties of undefined (reading 'toLowerCase')` in the console. The message points to our filter, but the mistake is in the call of the hook.

Since the key comes from the outside, the custom hook has to assume that it could change. That's why the key is in the dependency array too. Without it, the side-effect wouldn't run if only the key changed, and the value would stay under the outdated key (also called *stale*).

With the key in place, you can use this new custom hook more than once in your application. You only need to make sure that every usage gets its own key:

![](images/use-storage-state.png)

If you happen to use the same key more than once, all these hooks share one entry in the local storage. However, they don't share their state. If one of them changes, the others don't notice it until the page is reloaded. Also keep in mind that the local storage only stores texts. That's fine for our search term, but if you stored a number, you would get a text back after reloading the page.

You've just created your first custom hook. Knowing about custom hooks gives you lots of new options. A custom hook can hide implementation details that should be kept away from a component, can be used in more than one React component, can be a composition of other hooks, and can even be open-sourced as an external library. Using your favorite search engine, you'll notice there are hundreds of React hooks that you could use in your application without worrying about their implementation details.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_custom-hooks).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_side-effects...2026_custom-hooks) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_custom-hooks-ts).
* Change the key in the App component from `'search'` to `'other-search'` and search for something. Then check the local storage in the browser's developer tools. You should find both entries there. Undo your change afterward.
* Build a custom hook called `useBoolean` yourself. It takes a boolean as its initial state, and returns the current state and a function which toggles it. Compare it to the one from [this article](https://www.robinwieruch.de/react-custom-hook/), which returns a few more functions. Remove your hook afterward.
* Read more about [the rules of hooks](https://react.dev/reference/rules/rules-of-hooks).
* Optional: Read more about [using local storage with React](https://www.robinwieruch.de/local-storage-react/). Its custom hook stores more than just texts.

### Interview Questions:

* Question: What is a custom hook?
  * Answer: A function whose name starts with "use" and which calls other hooks, so that you can reuse their logic in more than one component.
* Question: Where are you allowed to call a hook?
  * Answer: Only at the top level of a function component or of another hook, so not in a condition, a loop, or an event handler.
* Question: Why does `useStorageState` need a key as an argument?
  * Answer: Every usage needs its own entry in the local storage. With a fixed key, two usages would overwrite each other's values.
* Question: Do two components share their state if they use the same custom hook?
  * Answer: No, every usage of a custom hook has its own state. Only the logic is shared.
