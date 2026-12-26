## Data Fetching with React

We've set everything up for asynchronous data in React. However, we are still using sample data that comes from a promise which we have set up ourselves (read: a fake API). All the lessons about asynchronous React and advanced state management were preparing us for this moment: fetching data from a real remote API. In this section, we will use the [Hacker News API](https://hn.algolia.com/api) to request popular tech stories.

An **API** (Application Programming Interface) is a way for one program to talk to another one. In our case, the other program runs on a server somewhere on the internet. We send a **request** to a URL, and the server answers with a **response**. It works like opening a website, but instead of a page for humans, we get plain data for our application. You can see for yourself by opening the following URL in a new browser tab:

{title="Browser",lang="text"}
~~~~~~~
https://hn.algolia.com/api/v1/search?tags=story&query=react
~~~~~~~

Everything after the question mark tells the API what we want: stories (`tags=story`) about a certain search term (`query=react`). What comes back is much longer, but this is the part which matters for us:

{title="Browser",lang="text"}
~~~~~~~
{
  "hits": [
    {
      "title": "Relicensing React, Jest, Flow, and Immutable.js",
      "url": "https://code.facebook.com/posts/300798627056246",
      "author": "dwwoelfel",
      "num_comments": 498,
      "points": 2280,
      "objectID": "15316175",
      ...
    },
    ...
  ],
  ...
}
~~~~~~~

This format is called **JSON**. It's a text which looks like a JavaScript object, and almost every API uses it. Do you recognize the properties? That's why our sample stories have properties like `num_comments` and `objectID`. The stories are in an array called `hits`.

If you are familiar with how to fetch data in JavaScript, you can try to accomplish the following task yourself and check the book's implementation later. However, do not hesitate to continue with the book, because this is a tough task.

**Task:** The application uses asynchronous, yet fake data from a promise. Instead of using the `getAsyncStories` function, use the Hacker News API to fetch the data.

**Optional Hints:**

* Use the URL from above, which is also called an API endpoint.
* Use the browser's native `fetch()` function to perform the request. It returns a promise.
* Remove the `initialStories` variable and the `getAsyncStories` function, because the data will come from the API.
* The reducer with its actions stays the same.

We start with a great foundation for fetching asynchronous data, because everything is already in place. We only have to replace the fake API with the real one. So delete the `initialStories` array and the `getAsyncStories` function at the top of the file, and define the `API_ENDPOINT` right above the App component. In the effect, `fetch()` and a new `then()` take the place of the `getAsyncStories()` call, and the payload changes. The comments with the letters are only there for the explanation, so you don't need to type them:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
// A
const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';
# leanpub-end-insert

function App() {
  ...

  useEffect(() => {
    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    // B
    fetch(`${API_ENDPOINT}react`)
      // C
      .then((response) => response.json())
# leanpub-end-insert
      .then((result) => {
        dispatchStories({
          type: 'STORIES_FETCH_SUCCESS',
# leanpub-start-insert
          // D
          payload: result.hits,
# leanpub-end-insert
        });
      })
      .catch((error) => {
        console.error(error);
        dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
      });
  }, []);

  ...
}
~~~~~~~

Check your browser to see real stories from Hacker News. Let's go through the steps one by one:

* (A) First, the `API_ENDPOINT` is the URL without the search term at the end. It doesn't need anything from the App component, so we define it outside of it.
* (B) Second, the browser's `fetch()` function sends the request. For now, the search term is always `react`.
* (C) Third, the promise resolves with the response. The data in there is still a JSON text, so `response.json()` reads it and turns it into a JavaScript object. This takes a moment as well, hence it returns another promise, and we need a second `then()` for its result.
* (D) And fourth, this result is the object that you have seen in the browser. Its `hits` are the stories that we send as payload to our reducer.

In step B, we used [JavaScript's template literals](https://mzl.la/3jlcVfn) to put two strings together. Instead of quotes, there are backticks around the string, and every JavaScript expression in `${}` gets replaced by its value. If you use normal quotes by mistake, nothing gets replaced. Then the page says "Something went wrong ...", and the console `Unexpected token '<', "<!doctype "... is not valid JSON`. Template literals are an alternative to the `+` operator:

{title="Code Playground",lang="javascript"}
~~~~~~~
const greeting = 'Hello';

// + operator
const welcome = greeting + ' React';
console.log(welcome);
// Hello React

// template literals
const anotherWelcome = `${greeting} React`;
console.log(anotherWelcome);
// Hello React
~~~~~~~

Since our sample stories had the same properties as the real ones, we didn't need to change anything in the Item component. You can also still filter the stories with the search feature. If your list is empty, there is probably an old search term in the input field, so clear it. Don't be surprised if you find a story about a nuclear reactor in there. The API doesn't know that we mean the library.

If you open the *Network* tab in the browser's developer tools and reload the page, you will find two requests. That's Strict Mode again, and there is only one request in production.

There is one thing that you should *not* try out this time: removing the empty dependency array. Without it, the effect would run after every rendering. The effect updates the state, the new state leads to the next rendering, and the next rendering runs the effect again. Within a few seconds, your browser would send thousands of requests to an API which others offer to us for free. So always double-check the dependency array when there is a request in your effect.

What's not working yet: errors. We already have an error message in place, so let's see whether it shows up. Add `page=x&` to the endpoint, which makes no sense to the API, because it expects a number there:

{title="Code Playground",lang="javascript"}
~~~~~~~
const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?page=x&tags=story&query=';
~~~~~~~

Reload the page. Instead of "Something went wrong ...", you will see a blank page, and the console says `Cannot read properties of undefined (reading 'filter')`. The reason: The promise from `fetch()` only rejects if there is no response at all, for example because you are offline. Here the server did respond, only not with stories, but with an error. So our `catch()` doesn't run, there are no `hits` in the result, and the App component tries to filter `undefined`.

However, every response comes with a status code. You may know 404 from pages which don't exist. The `ok` property of the response is `true` if the status code stands for a success. Otherwise we throw an error ourselves, which brings us to the `catch()`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  useEffect(() => {
    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    fetch(`${API_ENDPOINT}react`)
# leanpub-start-insert
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Request failed with status code ${response.status}`
          );
        }

        return response.json();
      })
# leanpub-end-insert
      .then((result) => {
        ...
      })
      .catch((error) => {
        ...
      });
  }, []);

  ...
}
~~~~~~~

After reloading the page, you should see "Something went wrong ..." on the page and `Error: Request failed with status code 400` in the console. That's what we want to see for a failed request. Remove `page=x&` from the endpoint again, and the stories are back. If they aren't, and the console says `Cannot read properties of undefined (reading 'hits')`, the `return` in front of `response.json()` is missing. The arrow function needs it, because it has a block body now.

By the way, `tags=story` is there for a reason. Without it, the API returns comments as well, and they don't have a title. You wouldn't notice it for `react`, but for other search terms there would be empty rows in our list. And that's what we will do next: search for other terms.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_data-fetching).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_impossible-state...2026_data-fetching) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_data-fetching-ts).
* Read more about [the fetch function](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch). You can stop when you reach the section "Making a request".
* Browse through [Hacker News](https://news.ycombinator.com) and its [API](https://hn.algolia.com/api). Change the search term in the URL that you have opened in the browser tab and see what comes back.
* Disconnect your computer from the internet and reload the application. What do you see on the page and in the console? The application itself still starts, because the development server runs on your machine.

### Interview Questions:

* Question: What does `response.json()` do?
  * Answer: It reads the JSON text of the response and turns it into a JavaScript object. It returns a promise, so you need another `then()` for the result.
* Question: Does the promise from `fetch()` reject if the server responds with an error like 404?
  * Answer: No, it only rejects if there is no response, for example because of a network error. For everything else, you have to check `response.ok`.
* Question: Why does our effect for fetching the data have an empty dependency array?
  * Answer: Because the request should only be sent after the initial rendering. Without the array, the effect would run after every rendering, and since it updates the state, it would send requests endlessly.
* Question: Why do you see two requests during development?
  * Answer: Because Strict Mode runs every effect twice. In production, there is only one request.
