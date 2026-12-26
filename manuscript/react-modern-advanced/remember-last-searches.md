## Remember Last Searches

**Task:** Remember the last five search terms and provide a button for each of them, so that a user can quickly move between searches. When a user clicks one of the buttons, the stories for this search term should be fetched again.

**Optional Hints:**

* You don't need an additional state for this feature. Instead, turn the `search` state, which holds the current search, into an array of all `searches`.
* The last entry in this array is the current search, so it's the one that is used to fetch the stories.
* The five entries before it can be displayed as buttons.

The following drawing shows the relation between the array and the buttons after a few searches:

![](images/last-searches.png)

First, we replace the `search` state with the `searches` state. It's an array with the initial search as its only entry. The `search` itself becomes a normal variable. The names are easy to mix up: The `searchTerm` is still the text in the input field, the `searches` are all the searches so far, and the `search` is always the last one of them. In the `searchAction` function, we don't set a new search anymore, but add it to the end of the array. Change both places before you save the file, because the `setSearch` function doesn't exist anymore:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [searches, setSearches] = useState([{ term: searchTerm }]);
  const search = searches[searches.length - 1];
# leanpub-end-insert

  ...

  const searchAction = (formData) => {
# leanpub-start-insert
    setSearches(searches.concat({ term: formData.get('search') }));
# leanpub-end-insert
  };

  ...
}
~~~~~~~

The array's built-in `concat()` method returns a new array with the new entry at its end. So we don't change the array in the state, but replace it with another one. Note that we store only the search term and not the whole URL, because our `getUrl` function can create the URL from the term whenever we need it.

If you try a few searches in the browser, nothing seems to have changed. The data fetching didn't notice our change, because there is still a `search` variable with the current search. However, all the searches before it are remembered in the state now.

Next, we want to display them. The new buttons will trigger a search as well, so let's extract the common functionality from the `searchAction` function into its own handler. The name `handleSearch` is free again, because we renamed the handler of the input field to `handleSearchInput`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleSearch = (term) => {
    setSearches(searches.concat({ term }));
  };
# leanpub-end-insert

  const searchAction = (formData) => {
# leanpub-start-insert
    handleSearch(formData.get('search'));
# leanpub-end-insert
  };

  ...
}
~~~~~~~

Then, create a new LastSearches component which renders a button for each search. A click on a button calls the callback handler with the search term. In the App component, we use it between the form and the horizontal line, and pass the `handleSearch` function to it:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <SearchForm ... />

# leanpub-start-insert
      <LastSearches lastSearches={searches} onLastSearch={handleSearch} />
# leanpub-end-insert

      <hr />

      ...
    </div>
  );
}

function SearchForm({ ... }) { ... }

function InputWithLabel({ ... }) { ... }

# leanpub-start-insert
function LastSearches({ lastSearches, onLastSearch }) {
  return (
    <>
      {lastSearches.map((search) => (
        <button
          key={search.term}
          type="button"
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}
# leanpub-end-insert
~~~~~~~

The feature works now. Search for "React", search for "Redux", and then click one of the "React" buttons. You should see the stories about React again. However, there are a few things that we can improve. Try to solve the following tasks yourself before you continue to read.

**More Tasks:**

* (1) Do not show all the searches as buttons, but only the last five of them without the current search. Hint: The array's built-in `slice()` method returns a part of an array.
* (2) Don't show duplicated searches. If you search for the same term more than once, there is more than one button for it, and React complains about it in the console of the browser's developer tools: `Encountered two children with the same key`. Hint: Adapt the `handleSearch` function.
* (3) When a user clicks one of the buttons, the input field should show its search term too. At the moment, it still shows the last term that a user has typed.

For the first task, we create a new variable for the searches that should be displayed, and pass it to the LastSearches component. The [slice() method](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) takes a start and an end. If you use negative numbers, it counts from the end of the array. So the following line starts with the sixth entry from the end, and stops before the last one, which is the current search:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [searches, setSearches] = useState([{ term: searchTerm }]);
  const search = searches[searches.length - 1];
# leanpub-start-insert
  const lastSearches = searches.slice(-6, -1);
# leanpub-end-insert

  ...

  return (
    <div>
      ...

# leanpub-start-insert
      <LastSearches
        lastSearches={lastSearches}
        onLastSearch={handleSearch}
      />
# leanpub-end-insert

      ...
    </div>
  );
}
~~~~~~~

If there are fewer than six searches, the `slice()` method just returns the ones that are there. So when you reload the page, there is no button until you search for something else. If you search for the same term more than once, you may still see more than five buttons. That's not a mistake in the new line. React can't tell buttons with the same key apart, so it leaves old ones on the page, and the second task will fix this.

For the second task, we make sure that a search term is never in the array twice. If a user searches for a term again, we remove the old entry with the `filter()` method before we add the new one with `concat()`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const handleSearch = (term) => {
# leanpub-start-insert
    setSearches(
      searches.filter((entry) => entry.term !== term).concat({ term })
    );
# leanpub-end-insert
  };

  ...
}
~~~~~~~

In other words, we move a repeated search to the end of the array. For example, if you search for "React", "Redux", "Vite", and "Redux" again, the array has the entries "React", "Vite", and "Redux" in the end. The last entry is still the current search, and every term is unique, so we can use it as a `key`. If the term isn't in the array yet, there is nothing to remove, and it only gets added.

Because `concat()` adds a new object each time, submitting the same search term again still sends a request. That's what we want, for example if the last request has failed.

For the third task, think about the two states which are involved here: The input field displays the `searchTerm`, but the stories depend on the `searches`. So a click on one of the buttons has to update both of them. For that, we need a new handler in the App component, which we pass to the LastSearches component instead of the `handleSearch` function:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleLastSearch = (term) => {
    setSearchTerm(term);

    handleSearch(term);
  };
# leanpub-end-insert

  return (
    <div>
      ...

      <LastSearches
        lastSearches={lastSearches}
# leanpub-start-insert
        onLastSearch={handleLastSearch}
# leanpub-end-insert
      />

      ...
    </div>
  );
}
~~~~~~~

There is one last thing that's easy to miss. Clear the input field, reload the page, and then search for "Redux". You should see an empty button. That's because the local storage remembers the empty input field, so our initial search has an empty search term. We don't fetch any stories for it, so there is no reason to show a button for it either. Let's filter it out before we use the `slice()` method:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const search = searches[searches.length - 1];
# leanpub-start-insert
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);
# leanpub-end-insert

  ...
}
~~~~~~~

An empty string is treated as false by JavaScript, so the `filter()` method only keeps the entries with a search term.

This feature wasn't an easy one. You needed lots of fundamental knowledge about React, but also about JavaScript, to accomplish it. If you had no problems implementing it yourself or following the instructions, you are very well prepared for everything that comes next. If you got stuck here and there, don't worry too much about it. Maybe you even figured out another way to solve this task, and it turned out simpler than the one I showed here.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_remember-last-searches).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_reverse-sort...2026_remember-last-searches) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_remember-last-searches-ts).
* Search for a term that consists of two spaces, and then for "React". Why does an empty button show up again? Fix it with JavaScript's built-in `trim()` method, which removes the spaces around a string.
* The buttons are gone after you reload the page. Store the last searches in the local storage too. Since it only stores texts, you have to turn the array into a text with `JSON.stringify()` and back into an array with `JSON.parse()`.

### Interview Questions:

* Question: Why is `lastSearches` not a state?
  * Answer: Because it can be computed from the `searches` with every rendering.
* Question: What does `searches.slice(-6, -1)` return?
  * Answer: Up to five entries: It starts with the sixth entry from the end and stops before the last one.
* Question: Why do we use `concat()` to add an entry to an array in the state?
  * Answer: It returns a new array and leaves the old one as it is, so React notices that the state has changed.
* Question: Why does a click on one of the last searches set two states?
  * Answer: One state holds the text in the input field, the other one holds the searches for fetching the stories. Without the first one, the input field would show the wrong search term.
