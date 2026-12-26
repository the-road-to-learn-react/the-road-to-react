## React Conditional Rendering

When you reload our application, the page looks as if there were no stories at all, until they suddenly show up after two seconds. In a real application, a user would see some kind of feedback (e.g. a loading spinner) while the data is loading. In this section, we want to implement such feedback. Again, you can try to implement it yourself first and check out how the book implements this task later.

**Task:** It takes some time to load the sample data from the promise. During this time, the user should see a loading indicator in its simplest form (e.g. a text which says "Loading ..."). Once the data has arrived, hide the loading indicator and show the list.

**Optional Hints:**

* In order to show a loading indicator, you need a new stateful value. A boolean called `isLoading` may be the best solution.
* The application starts to load the data as soon as it is displayed. What does this mean for the initial state of `isLoading`?
* Once the data has arrived, set the boolean to `false`.
* In JSX, show the "Loading ..." text only if `isLoading` is `true`.

In React, we speak of **conditional rendering** whenever we render different JSX based on information (e.g. state, props). Asynchronous data is a good use case for it: At first there is no data, then we are loading it, and in the end we have it at hand to display it. Sometimes loading the data fails, and we receive an error instead. So there are lots of cases for us to cover as developers.

Fortunately, one of them is already taken care of. Because the initial state is an empty array, nothing breaks when we filter and map over the list before the data is there. What's missing is the feedback for the user. So let's introduce a new stateful value which tells us whether the data is still loading:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [stories, setStories] = useState([]);
# leanpub-start-insert
  const [isLoading, setIsLoading] = useState(true);
# leanpub-end-insert

  useEffect(() => {
    getAsyncStories().then((result) => {
      setStories(result.data.stories);
# leanpub-start-insert
      setIsLoading(false);
# leanpub-end-insert
    });
  }, []);

  ...
}
~~~~~~~

The initial state is `true`, because our application loads the stories right from the start. If it started with `false`, we would have to set it to `true` in the effect, so React would render the component a second time for something that we already know at the beginning. The linter would warn you about it too.

The boolean changes at the right time now, but we don't use it yet. A straightforward approach would be a second return statement in the App component, which returns early while the data is loading:

{title="Code Playground",lang="javascript"}
~~~~~~~
function App() {
  ...

  if (isLoading) {
    return <p>Loading ...</p>;
  }

  return (
    <div>
      ...
    </div>
  );
}
~~~~~~~

If you try it, put the condition right above the last return statement, because an early return has to come after all the hooks. We already know that you must not call a hook in a condition. A hook below an early return is the same mistake, because it isn't called when the component returns early. For example, if you put the condition above the `useEffect` hook, the effect never runs, so the stories are never loaded and the page says "Loading ..." forever.

An early return is fine if there is nothing else to show. In our case, however, the headline and the input field disappear too while the data is loading. So if you have tried it, remove the condition again. Instead, we want to decide *within* the JSX whether to show the loading indicator or the List component. We can't use an if-else statement there, because only expressions are allowed in the curly braces. However, JavaScript has an expression which does the same, the [ternary operator](https://mzl.la/3vAPKCL):

{title="Code Playground",lang="javascript"}
~~~~~~~
const isLoading = true;

// condition ? value if true : value if false
const text = isLoading ? 'Loading ...' : 'Here is the list';

console.log(text);
// Loading ...
~~~~~~~

If the condition before the question mark is true, you get the value before the colon, otherwise the value after the colon. These values can be JSX as well. So let's put the List component after the colon. Because the element moves further to the right, its two props get their own lines:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      ...

      <hr />

# leanpub-start-insert
      {isLoading ? (
        <p>Loading ...</p>
      ) : (
        <List
          list={searchedStories}
          onRemoveItem={handleRemoveStory}
        />
      )}
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

Reload the page, and you should see "Loading ..." for two seconds before the list takes its place. The headline and the input field are there all the time.

Let's move on by implementing error handling for the asynchronous data too. There is no error in our simulated environment, but there could be one once we request data from a remote API, for example because the user is offline. In this case, the promise doesn't resolve, but **rejects**, and the function in `then()` never runs. Instead, a promise has a `catch()` method for it, which takes a function that receives the error. So introduce another state for the error and set it there. The `then()` method moves to its own line, so that both methods stand below each other:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
# leanpub-start-insert
  const [isError, setIsError] = useState(false);
# leanpub-end-insert

  useEffect(() => {
# leanpub-start-insert
    getAsyncStories()
      .then((result) => {
        setStories(result.data.stories);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setIsError(true);
      });
# leanpub-end-insert
  }, []);

  ...
}
~~~~~~~

The `console.error()` is there for us as developers. The `catch()` method doesn't only receive errors from the server, but also our own mistakes from the function in `then()` (e.g. a typo). Without the log, we would never find out about them.

Next, give the user feedback in case something goes wrong. This time, it's either rendering something or nothing. We could use a ternary operator where one side is `null`, because React doesn't display anything for `null`. However, there is a shorter way with JavaScript's logical `&&` operator:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      ...

      <hr />

# leanpub-start-insert
      {isError && <p>Something went wrong ...</p>}
# leanpub-end-insert

      {isLoading ? (
        <p>Loading ...</p>
      ) : (
        ...
      )}
    </div>
  );
}
~~~~~~~

In JavaScript, `true && 'Hello World'` always evaluates to `'Hello World'`, and `false && 'Hello World'` always evaluates to `false`. In React, we can use this behavior to our advantage. If the condition is true, the expression after the `&&` operator will be displayed. If the condition is false, React gets `false` and displays nothing. So `condition && JSX` is the short version of `condition ? JSX : null`.

There is one trap: Only use a boolean before the `&&` operator. For example, `{stories.length && <p>There are stories.</p>}` displays a `0` on the page if the array is empty, because JavaScript returns the number and React displays numbers. With `stories.length > 0` as the condition, there is a boolean again.

At the moment, our error message never shows up. So let's fake an error by rejecting the promise. The function that we pass to `new Promise()` receives a second function for it, which is called `reject`. Change the `getAsyncStories` function for a moment:

{title="Code Playground",lang="javascript"}
~~~~~~~
function getAsyncStories() {
  return new Promise((resolve, reject) =>
    setTimeout(() => reject(new Error('Fake error')), 2000)
  );
}
~~~~~~~

Reload the page. After two seconds, you should see "Something went wrong ..." there and `Error: Fake error` in the console of the browser's developer tools. Because of Strict Mode, the log appears twice. But have a closer look at the page: Below the error message, it still says "Loading ...", and it will stay there forever. You did nothing wrong. There is a bug in the code from this section, and I left it there on purpose, because it's a typical one. Can you spot it? We will come back to it in the next two sections and fix it properly, so you don't need to change anything yet.

Before you continue, undo the fake error, so that the `getAsyncStories` function resolves with the stories again.

Conditional rendering is not just for asynchronous data though. The simplest example is a boolean state that's toggled with a button: If the boolean is `true`, render something. If it's `false`, don't render anything. It's yet another tool in React that makes your application more dynamic, and you will need it in almost every component that deals with data.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_conditional-rendering).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_asynchronous-data...2026_conditional-rendering) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_conditional-rendering-ts).
* Add a button to the App component which hides the list, and shows it again with the next click. Undo your changes afterward.
* If you search for something that doesn't exist, the page is empty below the horizontal line. Show the text "No stories found." in this case, but not while the stories are loading. Undo your changes afterward.
* Read more about [conditional rendering in React](https://www.robinwieruch.de/conditional-rendering-react/). You can stop when you reach the section "Conditional Rendering with HOC".

### Interview Questions:

* Question: What is conditional rendering in React?
  * Answer: Rendering different JSX based on information like state or props.
* Question: When do you use the ternary operator in JSX, and when the `&&` operator?
  * Answer: The ternary operator when you want to render one thing or another, the `&&` operator when you want to render one thing or nothing.
* Question: Where can you place an early return in a component?
  * Answer: Only below all hooks, because every hook has to be called with every rendering.
* Question: What would happen if the initial state of `stories` was `null` instead of an empty array?
  * Answer: The initial rendering would fail with an error and the page would be blank, because the App component calls the `filter()` method on the `stories`.
