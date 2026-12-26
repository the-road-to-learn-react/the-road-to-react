## Explicit Data Fetching with React

Fetching the data each time someone types into the input field isn't optimal. Most of the responses are for unfinished search terms which nobody is interested in, and sooner or later the API may respond with an error because of its rate limiting. To solve this problem, we will change the data fetching from implicit to explicit. In other words, the application will only fetch data if someone clicks a button.

**Task:** The server-side search runs every time a user types into the input field. The new implementation should only run a search when a user clicks a submit button. As long as the button is not clicked, the search term can change, but there is no request.

**Optional Hints:**

* Add a button element to submit the search.
* Create a second state for the submitted search.
* The button's event handler sets the submitted search by using the current search term.
* The side-effect should only fetch the data when the submitted search changes.

What's important for this feature is that we need two states. **The `searchTerm` is the text in the input field, and the `search` is what a user has submitted.** The former changes with every key press, the latter only with a click on the button. Until now, the `searchTerm` had both jobs. Let's start with the new state. In the beginning, there should be a search for the term from the local storage as before, so we use the `searchTerm` for its initial state. Since there will be two handlers soon, rename `handleSearch` to `handleSearchInput`, also in the JSX, and add a `handleSearchSubmit` handler, which sets the submitted search:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

# leanpub-start-insert
  const [search, setSearch] = useState({ term: searchTerm });
# leanpub-end-insert

  ...

# leanpub-start-insert
  const handleSearchInput = (event) => {
# leanpub-end-insert
    setSearchTerm(event.target.value);
  };

# leanpub-start-insert
  const handleSearchSubmit = () => {
    setSearch({ term: searchTerm });
  };
# leanpub-end-insert

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
# leanpub-start-insert
        onInputChange={handleSearchInput}
# leanpub-end-insert
      >
        <strong>Search:</strong>
      </InputWithLabel>

      ...
    </div>
  );
}
~~~~~~~

You may wonder why the search is an object with a `term` and not just a string. We will get to it at the end of this section. Second, create a new button element below the input field which submits the search. If there is no search term, the button is disabled, so that users cannot submit an empty search:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <InputWithLabel ... >
        <strong>Search:</strong>
      </InputWithLabel>

# leanpub-start-insert
      <button
        type="button"
        disabled={!searchTerm}
        onClick={handleSearchSubmit}
      >
        Submit
      </button>
# leanpub-end-insert

      <hr />

      ...
    </div>
  );
}
~~~~~~~

The button is there, but it doesn't make a difference yet, because typing into the input field still sends the requests. So third, the data fetching has to use the submitted `search` instead of the `searchTerm`. The URL gets longer with every section, so we move it to a function called `getUrl` outside of the App component. All three places with the `searchTerm` in `handleFetchStories` change:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

# leanpub-start-insert
function getUrl(search) {
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}`;
}
# leanpub-end-insert

function App() {
  ...

  const handleFetchStories = useCallback(() => {
# leanpub-start-insert
    if (!search.term) return;
# leanpub-end-insert

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    fetch(getUrl(search))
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
# leanpub-start-insert
  }, [search]);
# leanpub-end-insert

  useEffect(() => {
    handleFetchStories();
  }, [handleFetchStories]);

  ...
}
~~~~~~~

Now you can type whatever you want into the input field without a single request. The `search` only changes when you click the button, and from there it's the same chain as in the last section:

{title="Visualization",lang="text"}
~~~~~~~
1. change: search (cause: click on the button)
2. change: handleFetchStories (cause: changed search)
3. run: side-effect (cause: changed handleFetchStories)
~~~~~~~

We still need the check for an empty term, because someone could clear the input field and reload the page. Then the application starts with an empty search.

Couldn't the button's handler just call the function for the data fetching? It could, but then there would be two places which start a request: the effect for the first search and the handler for all the others. With the `search` as state, there is only one: Whenever the search changes, the effect fetches the stories for it.

This leaves the question of why the `search` is an object. Let's assume it was a string. The state is `'React'`, you click the button without changing the input field, and the handler sets the state to `'React'` again. For React nothing has changed, so there is no re-rendering, no side-effect, and no request. This sounds reasonable, until a request fails: You see "Something went wrong ...", you click the button to try it again, and nothing happens.

With an object, it's different. You have learned in the last section that two functions with the same code are not equal. The same is true for two objects with the same properties:

{title="Code Playground",lang="javascript"}
~~~~~~~
console.log('React' === 'React');
// true

console.log({ term: 'React' } === { term: 'React' });
// false
~~~~~~~

The handler creates a new object with every click. That's always a new state for React, so every click on the button sends a request, even if the term is the same. This is also why we pass the whole `search` object to the `getUrl` function and not only its `term`: The request belongs to the search that a user has submitted, not to its text. So keep it this way.

One thing is still inconvenient: When you press the "Enter" key in the input field, nothing happens. We will take care of it when we get to forms.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_explicit-data-fetching).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_memoized-handler...2026_explicit-data-fetching) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_explicit-data-fetching-ts).
* Dismiss a story and click the button without changing the search term. Why is the story back?
* Type a new search term into the input field, but don't click the button. Then reload the page. Which stories do you see, and why? Hint: The local storage remembers the text in the input field, not the submitted search.

### Interview Questions:

* Question: Why do we need two states, `searchTerm` and `search`?
  * Answer: The `searchTerm` is the text in the input field and changes with every key press. The `search` is what a user has submitted, and only this one leads to a request.
* Question: Why is the `search` an object and not a string?
  * Answer: Every click on the button creates a new object, which is a new state for React. With a string, submitting the same term again (e.g. after an error) wouldn't do anything.
* Question: Why does `useState` manage the `search` and not our custom hook `useStorageState`?
  * Answer: We don't need to store it, because its initial state comes from the `searchTerm`, which is already in the local storage.
* Question: The button is disabled if there is no search term. Why do we still check for an empty term before fetching the data?
  * Answer: Because the application could start with an empty term from the local storage. In this case, nobody has clicked the button.
