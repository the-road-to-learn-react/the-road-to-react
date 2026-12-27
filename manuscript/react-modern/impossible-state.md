## React Impossible States

There is nothing wrong with multiple `useState` hooks in one React component. However, be careful once you see multiple state updater functions in a row, because they usually belong together, and it's easy to forget one of them. This is exactly what happened to us with the error message. Let's bring back the fake error, so that we can see the bug again:

{title="Code Playground",lang="javascript"}
~~~~~~~
function getAsyncStories() {
  return new Promise((resolve, reject) =>
    setTimeout(() => reject(new Error('Fake error')), 2000)
  );
}
~~~~~~~

Reload the page. After two seconds, "Something went wrong ..." shows up, but "Loading ..." doesn't go away. When the promise rejects, the `catch()` method sets `isError` to `true`, but `isLoading` is never set back to `false`. For the user this makes no sense: Either the request has failed or it's still loading, but not both. That's why it is called an **impossible state**:

![](images/impossible-state.png)

There are four combinations of the two booleans, but only three of them are valid. The one on the lower right should never happen, yet nothing in our code prevents it. Impossible states are not easy to spot, because most of the time everything works. In our case, you only see it when there is an error.

You could fix this bug with one more line, a `setIsLoading(false)` in the `catch()` method. Go ahead and try it, but undo it afterward. It works, but you would have to think of it every time you work on this code. It's better if the three states can only change together. So we will let the reducer that we already have manage all of them as one object, which looks like this in the beginning: `{ data: [], isLoading: false, isError: false }`.

The stories will be the `data` property of this object. This means that the reducer has to return such an object for every action. Before we do this, you need to know one JavaScript feature, the [spread operator](https://mzl.la/3jetIkn). You have seen it before if you have read the optional part about props handling. It copies all the properties of an object into a new object:

{title="Code Playground",lang="javascript"}
~~~~~~~
const state = { data: ['React'], isLoading: true, isError: false };

const newState = {
  ...state,
  isLoading: false,
  isError: true,
};

console.log(newState);
// { data: ['React'], isLoading: false, isError: true }
~~~~~~~

Read it like this: Take everything from the old state, but with these new values for `isLoading` and `isError`. The order matters, because if a property is there twice, the last one wins. The old object doesn't change, which is exactly what we need for a reducer. By the way, the three dots in `...state` are real JavaScript that you have to type. When the three dots stand alone in a code snippet, they are still the placeholder for code that didn't change.

Now we can rewrite the reducer. The `SET_STORIES` action goes away. Instead, there are three new actions for the three things that can happen when we request data: It starts (`STORIES_FETCH_INIT`), it succeeds (`STORIES_FETCH_SUCCESS`), or it fails (`STORIES_FETCH_FAILURE`). To *fetch* data is just another word for requesting it. The `REMOVE_STORY` action stays, but it has to filter `state.data` now. Continue with the App component below before you check the browser, because the reducer and the App component have to match:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function storiesReducer(state, action) {
  switch (action.type) {
# leanpub-start-insert
    case 'STORIES_FETCH_INIT':
      return {
        ...state,
        isLoading: true,
        isError: false,
      };
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
        data: action.payload,
      };
    case 'STORIES_FETCH_FAILURE':
      return {
        ...state,
        isLoading: false,
        isError: true,
      };
# leanpub-end-insert
    case 'REMOVE_STORY':
# leanpub-start-insert
      return {
        ...state,
        data: state.data.filter(
          (story) => action.payload.objectID !== story.objectID
        ),
      };
# leanpub-end-insert
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
~~~~~~~

Compare the three new cases with the drawing. Each of them sets both booleans at once, and none of them sets both to `true`. That's how we get rid of the impossible state: When something fails, the loading indicator is switched off in the same step, and we don't have to think of it anymore.

In the App component, the two `useState` hooks for `isLoading` and `isError` go away, and with them the `setIsLoading(false)` and the `setIsError(true)` in the effect. We dispatch the new actions instead. And wherever we have used the three states, we read them from the `stories` object now. Change all of this in one go:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [stories, dispatchStories] = useReducer(storiesReducer, {
    data: [],
    isLoading: false,
    isError: false,
  });
# leanpub-end-insert

  useEffect(() => {
# leanpub-start-insert
    dispatchStories({ type: 'STORIES_FETCH_INIT' });
# leanpub-end-insert

    getAsyncStories()
      .then((result) => {
        dispatchStories({
# leanpub-start-insert
          type: 'STORIES_FETCH_SUCCESS',
# leanpub-end-insert
          payload: result.data.stories,
        });
      })
      .catch((error) => {
        console.error(error);
# leanpub-start-insert
        dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
# leanpub-end-insert
      });
  }, []);

  ...

# leanpub-start-insert
  const searchedStories = stories.data.filter((story) =>
# leanpub-end-insert
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      ...

# leanpub-start-insert
      {stories.isError && <p>Something went wrong ...</p>}

      {stories.isLoading ? (
# leanpub-end-insert
        <p>Loading ...</p>
      ) : (
        <List
          list={searchedStories}
          onRemoveItem={handleRemoveStory}
        />
      )}
    </div>
  );
}
~~~~~~~

The name `stories` stands for everything about the stories now, and the list itself is `stories.data`. If you see a blank page and the console says `stories.filter is not a function`, the `.data` is missing in front of the `filter()` method.

You may have noticed that `isLoading` starts with `false` now, and that `STORIES_FETCH_INIT` sets it to `true` in the effect. Isn't this what we wanted to avoid in the section about conditional rendering? Yes, and it still costs one additional rendering at the beginning. We accept it, because soon we will request stories more than once, and then every request has to start with this action: It switches the loading indicator on and an old error off.

Let's see whether it works. The fake error should still be in place, so reload the page. First you see "Loading ...", and after two seconds you see "Something went wrong ..." and nothing else. The impossible state is gone.

Now undo the fake error for the last time, so that the `getAsyncStories` function resolves with the stories again:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function getAsyncStories() {
  return new Promise((resolve) =>
    setTimeout(
      () => resolve({ data: { stories: initialStories } }),
      2000
    )
  );
}
~~~~~~~

Reload the page once more and check that everything works: "Loading ..." shows up first, then the list, and you can still search for a story and dismiss it. If the page turns blank when the application starts, check whether you forgot a `...state` in the reducer. Without it, the new state has no `data` anymore, and the console says `Cannot read properties of undefined (reading 'filter')`.

That's what we have gained: The state object managed by the reducer holds everything related to loading the stories, including the loading and error states, and the App component only says what happened. We didn't get rid of impossible states entirely, because you could still write a case in the reducer which sets both booleans to `true`. However, there is only one place left where this mistake can happen, and all the cases are next to each other there.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_impossible-state).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_advanced-state...2026_impossible-state) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_impossible-state-ts).
* Add a `console.log(state, action)` as the first line of the reducer and reload the page. Which actions do you see, and what does the state look like before each of them? Because of Strict Mode, you will see more logs than you expect. Remove the log afterward.
* Optional: Replace `isLoading` and `isError` with one property called `status`, which is either `'idle'`, `'loading'`, `'success'`, or `'error'`. Is an impossible state still possible? Undo your changes afterward.
* Read more about [when to use useState or useReducer in React](https://www.robinwieruch.de/react-usereducer-vs-usestate/). You can stop when you reach the section "Trigger of the State Change".
* Read more about [choosing the state structure](https://react.dev/learn/choosing-the-state-structure). The section "Avoid contradictions in state" shows the same problem with a form.

### Interview Questions:

* Question: What is an impossible state?
  * Answer: A combination of states that should never happen, for example an error message and a loading indicator at the same time.
* Question: How does a reducer help to avoid impossible states?
  * Answer: States that belong together are in one object, and every action changes them together in one place.
* Question: What does `{ ...state, isLoading: false }` do?
  * Answer: It creates a new object with all the properties of `state`, but with `false` for `isLoading`. The old object doesn't change.
* Question: Why does `isLoading` start with `false` in the reducer's initial state?
  * Answer: Because nothing is loading before the first request. The `STORIES_FETCH_INIT` action sets it to `true`. This costs one additional rendering, but every later request needs the action too.
