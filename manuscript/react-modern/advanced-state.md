## React Advanced State

In the last section, we ended up with an error message and a loading indicator on the page at the same time. How could this happen? By now, there are three states for loading the stories: `stories`, `isLoading`, and `isError`. They belong together, but we update each of them on its own, and in one place we forgot one of them. With every new state and every new handler, it gets easier to forget something.

React has a second hook for state, which helps in such cases: **React's useReducer Hook**. With it, we don't spread the updates over the whole component, but keep all of them in one function, the so-called reducer. We will get there in two steps. In this section, you will learn what a reducer is, and we will use one for the `stories`. In the next section, we will add the other two states to it, and the bug will be gone.

This is one of the more difficult topics in this book, because there are a few new words at once. So don't worry if you need to read it twice.

### What Is a Reducer?

A reducer has nothing to do with React itself. It's a plain JavaScript function which takes two things, the current state and an action, and which returns a new state. Let's take a look at the smallest example that I can think of, where the state is just a number:

{title="Code Playground",lang="javascript"}
~~~~~~~
function counterReducer(state, action) {
  if (action.type === 'INCREASE') {
    return state + action.payload;
  }

  if (action.type === 'DECREASE') {
    return state - action.payload;
  }

  throw new Error('Unknown action: ' + action.type);
}

console.log(counterReducer(10, { type: 'INCREASE', payload: 5 }));
// 15

console.log(counterReducer(15, { type: 'DECREASE', payload: 1 }));
// 14
~~~~~~~

Read the first call like a sentence: The state is 10, please increase it by 5. And the reducer answers: Then the new state is 15. You can try it in the *Console* tab of your browser's developer tools and make up a few calls yourself. These are the words that you need to know:

* The **state** is the current value, before anything happens. Here it's a number, but it could be an array or an object too.
* The **action** is an object which says what should happen. You can think of it as a message to the reducer.
* The **type** of the action is its name. It's a string that you come up with yourself, usually written in capital letters.
* The **payload** of the action is the information that the reducer needs to do its job, here the number to add or to subtract. Some actions don't need one. For example, a `'RESET'` action could always return 0.
* The **reducer** is the function which knows what to do for each type of action. The name comes from the array's `reduce()` method, which also computes a new value from the current value and the next entry of the array. You don't need to know this method here.

If somebody sends an action with an unknown type, for example because of a typo, our reducer throws an error. This stops the code, and you will see the message in the console. Otherwise nothing would happen, and we would have a hard time finding the typo.

There is one rule for every reducer: It only computes the new state from the state and the action, and does nothing else. So it doesn't request any data, it doesn't write to the local storage, and it doesn't change the old state. If the state is an array, it returns a new array, as we already did when we removed a story from the list.

### React's useReducer Hook

Now let's write a reducer for our stories. In the beginning, it knows only one action, which replaces all stories with the ones from the payload. Define it below the `getAsyncStories` function, outside of the components:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function getAsyncStories() { ... }

# leanpub-start-insert
function storiesReducer(state, action) {
  switch (action.type) {
    case 'SET_STORIES':
      return action.payload;
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
# leanpub-end-insert
~~~~~~~

Most reducers use a `switch` statement instead of several if-statements, because it's easier to read once there are more actions. It compares `action.type` with the value after each `case` and runs the code below the one that matches. If there is no match, it runs the code below `default`. If you have used `switch` before, you may miss the `break` at the end of each case. We don't need it, because the `return` already leaves the function.

Nothing has changed in the browser, because we don't use the reducer yet. In the App component, replace the `useState` hook for the stories with the `useReducer` hook. This means that the `setStories` function is gone, so we have to replace it in both places where we have used it. Change all of it before you save the file:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useReducer, useRef, useState } from 'react';
# leanpub-end-insert

...

function App() {
  ...

# leanpub-start-insert
  const [stories, dispatchStories] = useReducer(storiesReducer, []);
# leanpub-end-insert
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    getAsyncStories()
      .then((result) => {
# leanpub-start-insert
        dispatchStories({
          type: 'SET_STORIES',
          payload: result.data.stories,
        });
# leanpub-end-insert
        setIsLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setIsError(true);
      });
  }, []);

  const handleRemoveStory = (item) => {
    const newStories = stories.filter(
      (story) => item.objectID !== story.objectID
    );

# leanpub-start-insert
    dispatchStories({
      type: 'SET_STORIES',
      payload: newStories,
    });
# leanpub-end-insert
  };

  ...
}
~~~~~~~

The `useReducer` hook looks similar to the `useState` hook. It takes the reducer and the initial state (here: an empty array) as arguments, and returns an array with two entries. The first entry is the current state, which we already know. The second entry is new: Instead of a state updater function, we get a **dispatch function**. To *dispatch* an action means to send it to the reducer.

As with the `App` function, we never call the `storiesReducer` ourselves. That's the job of React. We only call `dispatchStories` with an action. Then React calls our reducer with the current stories and this action, takes whatever the reducer returns as the new state, and renders the component again. The dispatch function itself returns nothing. As with `useState`, you get the new stories with the next rendering.

If you see "Something went wrong ..." now, there may still be an old `setStories` in your effect. If nothing happens when you dismiss a story, there may be one in the handler. In both cases, the console says `setStories is not defined`.

The application works the same way, but we haven't gained anything yet. A reducer which only sets the stories does the same as the state updater function from `useState`, just with more code. It gets interesting with the second action. At the moment, the `handleRemoveStory` handler computes the new stories itself. This is something the reducer can do for us, because it knows the current stories already. So let's add another case to it:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function storiesReducer(state, action) {
  switch (action.type) {
    case 'SET_STORIES':
      return action.payload;
# leanpub-start-insert
    case 'REMOVE_STORY':
      return state.filter(
        (story) => action.payload.objectID !== story.objectID
      );
# leanpub-end-insert
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
~~~~~~~

It's the same `filter()` as in the handler. Only the names are different: The current stories are called `state` in the reducer, and the item that should be removed is the `payload` of the action. In the handler, we can delete the `newStories` with the `filter()` now and dispatch the new action with the item instead:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const handleRemoveStory = (item) => {
# leanpub-start-insert
    dispatchStories({
      type: 'REMOVE_STORY',
      payload: item,
    });
# leanpub-end-insert
  };

  ...
}
~~~~~~~

Clear the input field and dismiss the "Redux" story. The following drawing shows what happens after the click:

![](images/reducer.png)

The App component dispatches the action (1). React calls our reducer with the current stories and the action (2). The reducer returns a new array without the story that should be removed (3). And with this new state, the App component renders again (4).

Do you remember the difference between imperative and declarative programming? Before, the handler had to know *how* a story is removed. Now it only says *what* should happen, and everything else is hidden in the reducer.

Let's see what happens if there is a typo in the type. Change `'REMOVE_STORY'` in the handler to `'REMOVE_STORIES'` and dismiss a story. The page will be blank, and the console tells you the reason: `Unknown action: REMOVE_STORIES`. That's what the error in the `default` case is good for. Undo the typo, and everything should work again.

If you are using TypeScript, leave out the `default` case, like the author's version does. TypeScript knows all the actions, so it reports such a typo itself, and it complains about `action.type` in the `default` case. The TypeScript section explains why.

The page looks the same, but there are more lines of code than before. So was it worth it? For a simple list like ours, `useState` would have been fine as well. However, there are two things that we have gained:

* All the ways in which the stories can change are in one place, and each of them has a name. If there is ever something wrong with the stories, you know where to look for it.
* The reducer is a plain function. You can understand it and try it out without React, like we did with the counter.

As a rule of thumb: Use `useState` for simple values which change on their own, like our search term. Consider `useReducer` when there are several ways to change a state, or when several states have to change together. The latter is exactly what we need for our bug, and we will fix it in the next section.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_advanced-state).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_conditional-rendering...2026_advanced-state) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_advanced-state-ts).
* Copy the `counterReducer` into the console and add a `'RESET'` action which returns 0. Does it need a payload?
* Add a button with the text "Remove all" to the App component. When a user clicks it, dispatch a new action which removes all stories. Undo your changes afterward.
* Define the action types as variables at the top of the file (e.g. `const REMOVE_STORY = 'REMOVE_STORY';`) and use them in the reducer and for dispatching the actions. What happens now if there is a typo in one of them, and what does the console say? Undo your changes afterward.
* Read more about [reducers in JavaScript](https://www.robinwieruch.de/javascript-reducer/) and afterward about [useReducer in React](https://www.robinwieruch.de/react-usereducer-hook/). For an unknown action, the reducers in these articles return the current state instead of throwing an error. You will see both versions in other projects. This book throws an error, because it makes a typo visible.

### Interview Questions:

* Question: What is a reducer?
  * Answer: A function that takes the current state and an action, and returns a new state.
* Question: What are the type and the payload of an action?
  * Answer: The type is the name of the action, so it says what should happen. The payload is the information that the reducer needs for it.
* Question: Who calls the reducer when you use `useReducer`?
  * Answer: React does, after you have dispatched an action with the dispatch function. It passes the current state and the action to the reducer.
* Question: When would you use `useReducer` instead of `useState`?
  * Answer: When there are several ways to change a state, or when several states have to change together.
