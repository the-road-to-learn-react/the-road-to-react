## Data Re-Fetching in React

If you played around with the application after the last section, it may have felt incomplete. We fetch the data with a fixed search term (here: `react`), so we always get stories about React, no matter what we type into the input field. The search feature can only filter the stories that are already there. That's why this kind of search is called a **client-side search**: It works with the data in the browser (read: the client) and doesn't ask the remote API again.

A **server-side search**, on the other hand, sends the search term to the server and gets back the stories which match it. Both have their use cases. A client-side search is fast, because there is no request, but it can only find what's already in the browser. A server-side search has to wait for the server, but it can search through all the stories on Hacker News. In this section, we want to change the client-side search to a server-side search. Try to tackle the following task yourself again before continuing to read the book.

**Task:** The search feature is a client-side search, because it only filters the data that's already there. Instead, it should be possible to use the search to fetch data related to the search term.

**Optional Hints:**

* The `searchedStories` can be removed, because we will receive the stories already filtered from the API.
* Use the `searchTerm` instead of the fixed `react` when fetching the data.
* Think about what should happen if the `searchTerm` is an empty string.
* Have a look at the dependency array.

There are not many steps involved to get from a client-side to a server-side search. First, delete the `searchedStories` with its `filter()` from the App component, because we will receive the stories filtered by the search term from the API. Pass the stories from the state to the List component instead:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      ...

      {stories.isLoading ? (
        <p>Loading ...</p>
      ) : (
# leanpub-start-insert
        <List list={stories.data} onRemoveItem={handleRemoveStory} />
# leanpub-end-insert
      )}
    </div>
  );
}
~~~~~~~

At this point, the search doesn't do anything anymore. Second, instead of using the fixed search term `react`, use the actual `searchTerm` from the state for the request. If the `searchTerm` is an empty string, there is nothing to search for, so we leave the function early and don't send a request:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  useEffect(() => {
# leanpub-start-insert
    if (!searchTerm) return;
# leanpub-end-insert

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    fetch(`${API_ENDPOINT}${searchTerm}`)
# leanpub-end-insert
      .then((response) => {
        ...
      })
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

Type another search term into the input field. Nothing happens, but if you reload the page, you will see the stories for this term. So there is one crucial piece missing. Can you spot it? If you can't, run `npm run lint` on the command line, which gives you a hint: `React Hook useEffect has a missing dependency: 'searchTerm'`.

The dependency array of our effect is still empty, so the effect only runs after the initial rendering. It uses the `searchTerm`, but it doesn't care when the `searchTerm` changes. If we want to run the side-effect also when the `searchTerm` changes, we have to include it in the dependency array:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  useEffect(() => {
    if (!searchTerm) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    fetch(`${API_ENDPOINT}${searchTerm}`)
      .then((response) => {
        ...
      })
      .then((result) => {
        ...
      })
      .catch((error) => {
        ...
      });
# leanpub-start-insert
  }, [searchTerm]);
# leanpub-end-insert

  ...
}
~~~~~~~

If React logs an error about the size of this array after you have saved the file, reload the page. You may know this one from the exercises about side-effects. Now every time a user types into the input field, the `searchTerm` changes, the effect runs, and we get the matching stories from the API. We've changed the client-side search to a server-side search.

What happens if you clear the input field? The effect runs, but it returns before there is a request, so the last stories stay on the page. If you reload the page with an empty input field, there are no stories at all, because nothing has been requested. That's fine for us.

And what happens if a request fails? You will see "Something went wrong ...", but the stories from the last successful request are still there below it, because the `STORIES_FETCH_FAILURE` action doesn't touch the `data`. That's fine too. Later, users will be able to load more stories, and if this fails, the ones that they already have shouldn't disappear.

There is one more thing that you will only notice with certain search terms. Search for `C#` and have a look at the stories. They don't have anything to do with C#. The problem is the `#`, because some characters have a special meaning in a URL. Everything after a `#` never reaches the server, so the API only receives the `C`. The same goes for the `&`, which separates two parameters like `tags` and `query`. JavaScript's built-in [encodeURIComponent()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent) function replaces such characters with a code that is allowed in a URL:

{title="Code Playground",lang="javascript"}
~~~~~~~
console.log(encodeURIComponent('C#'));
// C%23

console.log(encodeURIComponent('AT&T'));
// AT%26T
~~~~~~~

As a rule of thumb: Always use this function when you put something into a URL that comes from a user. In our case that's the `searchTerm`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  useEffect(() => {
    if (!searchTerm) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    fetch(`${API_ENDPOINT}${encodeURIComponent(searchTerm)}`)
# leanpub-end-insert
      .then((response) => {
        ...
      })
      .then((result) => {
        ...
      })
      .catch((error) => {
        ...
      });
  }, [searchTerm]);

  ...
}
~~~~~~~

The feature works, but it isn't perfect yet. If you type quickly, there are several requests on their way at the same time, and there is no guarantee that their responses arrive in the same order. In the following drawing, a user has already typed "Re" (1) and adds a "d" (2). The response for "Red" is fast and shows up in the list (3). The response for "Re" is slow and arrives afterward (4), so it replaces the newer stories:

![](images/race-condition.png)

Now the input field says "Red", but the list shows the stories for "Re". This is called a **race condition**, and it's a common bug in applications which fetch data. We will not fix it here, but you should know about it. Near the end of the book, there is an optional section about TanStack Query, a library for fetching data which takes care of this problem for you.

There is also a second problem: We are sending a request with every key press. If you search for "redux", that's five requests, even though you are only interested in the last one. Many APIs protect themselves against too many requests. They only allow a certain number of them in a certain time, and respond with an error if you send more. This is called [rate limiting](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429). We will take care of this problem soon.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_data-re-fetching).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_data-fetching...2026_data-re-fetching) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_data-re-fetching-ts).
* Open the *Network* tab in the browser's developer tools and type a search term letter by letter. How many requests do you see?
* Dismiss a story, then change the search term and change it back again. Is the story still gone, and why?

### Interview Questions:

* Question: What is the difference between a client-side search and a server-side search?
  * Answer: A client-side search filters the data that's already in the browser. A server-side search sends the search term to the server, which returns the matching data.
* Question: Why does the `searchTerm` belong in the dependency array of the effect?
  * Answer: Because the effect uses it for the request. Without it, the effect wouldn't run again when the `searchTerm` changes.
* Question: Why do you need `encodeURIComponent()` for a search term in a URL?
  * Answer: Some characters like `#` and `&` have a special meaning in a URL. Without the function, the server would only receive a part of the search term.
* Question: What is a race condition when fetching data?
  * Answer: Two requests are on their way at the same time, and the response of the older one arrives last. It replaces the newer data, so the user sees the wrong result.
