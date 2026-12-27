## Memoized Functions in React

Functions that are defined in a React component are event handlers most of the time. However, because a React component is just a function itself, you can define any other function in there too. In this section, we will move the data fetching into such a function. Along the way, you will learn about **memoized functions** and React's useCallback Hook. There will be only a few new lines of code, but the reason for them takes a moment to understand.

Let's start with what we want to achieve. All the logic for the data fetching is in our effect, and it doesn't have a name. If you wanted to run it from somewhere else, for example with a button that reloads the stories, you couldn't, because only the effect has access to it. If it were a function of its own, everything in the App component could call it. The benefit: reusability.

It sounds like an easy refactoring: Move the code from the effect to a function called `handleFetchStories`, and call this function in the effect. The effect uses the function now, so the function belongs in the dependency array. However, the following version is broken. Only read it and *don't* put it into your application, because it sends requests endlessly:

{title="Code Playground",lang="javascript"}
~~~~~~~
// don't do this
// it sends an endless number of requests to the API

function App() {
  ...

  const handleFetchStories = () => {
    if (!searchTerm) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    fetch(`${API_ENDPOINT}${encodeURIComponent(searchTerm)}`)
      ...
  };

  useEffect(() => {
    handleFetchStories();
  }, [handleFetchStories]);

  ...
}
~~~~~~~

To understand what's wrong with it, we have to know what a function is for React from one rendering to the next. You already know that everything in a component runs again with every rendering. This includes the line which defines our function. So with every rendering, there is a *new* `handleFetchStories` function. It has the same code as the one before, but it's not the same function:

{title="Code Playground",lang="javascript"}
~~~~~~~
// two strings with the same text are equal
console.log('React' === 'React');
// true

// two functions with the same code are not equal
const sayHello = () => 'Hello';
const sayHelloAgain = () => 'Hello';

console.log(sayHello === sayHelloAgain);
// false
~~~~~~~

This doesn't matter for an event handler. But it matters for a dependency array, because React compares every variable in there with the one from the last rendering. For a string like the `searchTerm` that's no problem, because it only counts as changed if its text has changed. A function that is defined in the component, however, counts as changed after *every* rendering. So the effect runs after every rendering, and because the effect itself updates the state, we'd be stuck in an endless loop.

What we need is a way to tell React: Give me the same function as last time, unless there is a reason for a new one. That's what **React's useCallback Hook** does. It takes a function and a dependency array. As long as nothing in the dependency array changes, it returns the function that it remembers from an earlier rendering. "Memoized" is just another word for remembered, and no, there is no "r" missing. The following drawing shows the difference. Without `useCallback`, every rendering defines a new function, so the loop never ends (1 to 4). With `useCallback`, the function stays the same until the `searchTerm` changes:

![](images/memoized-function.png)

Now we can do the refactoring in our application. First, import `useCallback`. The import has become too long for one line, so each hook gets its own. Second, go to the effect with the data fetching and replace its first line, `useEffect(() => {`, with the one from the following snippet (A). The code in between and the last line (B) stay as they are, but they belong to `useCallback` now. And third, add a new effect below, which calls the function (C) and has it in its dependency array (D). Again, you don't need to type the comments with the letters:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
# leanpub-end-insert

...

function App() {
  ...

# leanpub-start-insert
  // A
  const handleFetchStories = useCallback(() => {
# leanpub-end-insert
    if (!searchTerm) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    fetch(`${API_ENDPOINT}${encodeURIComponent(searchTerm)}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Request failed with status code ${response.status}`
          );
        }

        return response.json();
      })
      .then((result) => {
        dispatchStories({
          type: 'STORIES_FETCH_SUCCESS',
          payload: result.hits,
        });
      })
      .catch((error) => {
        console.error(error);
        dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
      });
# leanpub-start-insert
    // B
# leanpub-end-insert
  }, [searchTerm]);

# leanpub-start-insert
  useEffect(() => {
    // C
    handleFetchStories();
    // D
  }, [handleFetchStories]);
# leanpub-end-insert

  ...
}
~~~~~~~

For a user, nothing has changed: There is one request whenever you change the search term, and no request for any other rendering, for example when you dismiss a story. That's because the function only changes when the `searchTerm` has changed (B). And the effect only runs again when the function has changed (D):

{title="Visualization",lang="text"}
~~~~~~~
1. change: searchTerm (cause: user interaction)
2. change: handleFetchStories (cause: changed searchTerm)
3. run: side-effect (cause: changed handleFetchStories)
~~~~~~~

The dependency array of `useCallback` follows the same rule as the one of `useEffect`: If the function uses a variable from props or state, the variable belongs in there. If you left out the `searchTerm`, React would always return the function from the initial rendering, so typing into the input field wouldn't have any effect. And even if you called this old function yourself, it would request the stories for the old `searchTerm`.

Why is that? You may expect that a function finds the latest `searchTerm` whenever it runs. But as you know from the section about state, the `searchTerm` variable of a rendering stays the same. The next rendering doesn't change it, but creates a new variable with the same name. And a function always uses the variable from the rendering in which it was defined. You can see this without React, if you think of each call of `render` as one rendering:

{title="Code Playground",lang="javascript"}
~~~~~~~
function render(searchTerm) {
  const handleFetchStories = () => {
    console.log(searchTerm);
  };

  return handleFetchStories;
}

const oldFunction = render('Re');
const newFunction = render('Red');

oldFunction();
// Re
newFunction();
// Red
~~~~~~~

There are two `searchTerm` variables, one for each rendering, and the old function still uses the old one. That's why the `searchTerm` belongs in the dependency array: A new search term needs a new function. The linter reminds you if you forget it.

Do we need this refactoring? Not yet, because the effect is still the only one that calls our function. If this were a real project, I would leave the code in the effect until something else needs it. That's the simplest way to avoid a function in a dependency array. We did it here because sooner or later you will come across such a function, and then you should know why your application doesn't stop sending requests, and why the console says `Maximum update depth exceeded`. So keep the version with `useCallback`, because we will continue with it.

There is also a tool called React Compiler, which takes over much of this work by remembering functions and other values for you. We will come back to it in the section about performance.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_memoized-handler).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_data-re-fetching...2026_memoized-handler) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_memoized-handler-ts).
* Use the new function a second time: Add a button with the text "Reload" to the App component, which calls `handleFetchStories` when a user clicks it. Dismiss a story and click the button. Undo your changes afterward.
* Read more about [functions in a dependency array](https://react.dev/reference/react/useCallback#preventing-an-effect-from-firing-too-often). It also shows you the version with the function in the effect.

### Interview Questions:

* Question: What does React's useCallback Hook do?
  * Answer: It remembers a function between renderings. It returns the same function until something in its dependency array changes.
* Question: Why does a function that is defined in a component count as changed after every rendering?
  * Answer: Because the component defines a new function with every rendering. For JavaScript, two functions are not equal, even if they have the same code.
* Question: What happens if such a function is in the dependency array of an effect which updates the state?
  * Answer: The effect runs after every rendering, and every state update leads to the next rendering. It's an endless loop.
* Question: How can you avoid this loop without `useCallback`?
  * Answer: By defining the function in the effect. Then it isn't a dependency anymore.
