## Async/Await in React

You will work with asynchronous data all the time, because in a real-world application there is almost always a remote API that gives you the data. In our React application, we have used promises with `then()` and `catch()` for it. However, in modern JavaScript (and therefore React), it's more popular to use **async/await**. It works with the same promises, but the code is easier to read.

If you are already familiar with async/await, or if you want to explore [its usage](https://mzl.la/3AWyWaw) yourself, go ahead and change the code from then/catch to async/await. Without the `catch()`, you need another way to handle errors, which is a try/catch block.

Let's do it step by step and start without the error handling. In the `handleFetchStories` function, delete everything from `axios` to the end of the `catch()`, and replace it with the following lines. Don't miss the `async` in the first line:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleFetchStories = useCallback(async () => {
# leanpub-end-insert
    if (!search.term) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    const result = await axios.get(getUrl(search));

    dispatchStories({
      type: 'STORIES_FETCH_SUCCESS',
      payload: result.data.hits,
    });
# leanpub-end-insert
  }, [search]);

  ...
}
~~~~~~~

The `await` keyword in front of a promise waits until the promise resolves, and then gives you its result. So instead of passing a function to `then()`, we can assign the result to a variable and use it in the next line. Everything reads from top to bottom, like synchronous code. A function which uses `await` needs the `async` keyword in front of it.

Only this one function waits. The rest of the application continues to work in the meantime, so you can still type into the input field while the stories are loading.

The stories should show up again. However, there is nothing which handles an error at the moment. If a request fails now, the page says "Loading ..." forever, because the reducer never hears about the failure. To get the error handling back, wrap the code in a `try` block and add a `catch` block. If something goes wrong in the `try` block, the code jumps right into the `catch` block:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const handleFetchStories = useCallback(async () => {
    if (!search.term) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    try {
# leanpub-end-insert
      const result = await axios.get(getUrl(search));

      dispatchStories({
        type: 'STORIES_FETCH_SUCCESS',
        payload: result.data.hits,
      });
# leanpub-start-insert
    } catch (error) {
      console.error(error);
      dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
    }
# leanpub-end-insert
  }, [search]);

  ...
}
~~~~~~~

If you see "Something went wrong ..." although the request was successful, and the console says `Cannot read properties of undefined (reading 'hits')`, check whether you forgot the `await`. Without it, `result` is the promise itself and not the response.

Why didn't we make the function of the `useEffect` hook `async`? That's not allowed, because an `async` function always returns a promise, and React doesn't expect a promise from an effect. If you try it and reload the page, it will be blank, and the console says `destroy is not a function`. So whenever you want to use `await` in an effect, put it into a function of its own, like our `handleFetchStories`, and call this function in the effect.

Async/await with try/catch is often more readable than then/catch, because there are no callback functions, and the code runs in the order in which you read it. However, using then/catch is fine too. In the end, the whole team working on a project should agree on one syntax.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_async-await).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_third-party-libraries...2026_async-await) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_async-await-ts).
* Optional: Read more about [data fetching in React with hooks](https://www.robinwieruch.de/react-hooks-fetch-data/). The code is written in TypeScript, but you should recognize a lot of our application in there.
* Make the request fail by adding `page=x&` to the `API_ENDPOINT`, like in the last section. What do you see with the try/catch block, and what do you see without it? Undo your changes afterward.
* Use `fetch()` with async/await instead of axios. You will need `await` twice, and don't forget to check `response.ok`. Undo your changes afterward.

### Interview Questions:

* Question: What does the `await` keyword do?
  * Answer: It waits until a promise resolves and gives you its result. The function around it needs the `async` keyword.
* Question: How do you handle errors with async/await?
  * Answer: With a try/catch block. If the promise rejects, the code jumps from the `try` block into the `catch` block.
* Question: Does `await` block the whole application?
  * Answer: No, only the `async` function waits. The user can still interact with the application.
* Question: Why can't you pass an `async` function to `useEffect`?
  * Answer: Because an `async` function returns a promise, and React doesn't expect a promise from an effect. Define an `async` function and call it in the effect instead.
