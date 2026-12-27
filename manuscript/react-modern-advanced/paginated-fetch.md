## Paginated Fetch

Searching for stories via the Hacker News API is only one step toward a fully functional search engine, and there are many ways to fine-tune the search. For example, there are thousands of stories about React, but so far we have only seen 20 of them. Take a closer look at the data that [the Hacker News API](https://hn.algolia.com/api) returns. In addition to the `hits`, there is information about pages:

{title="Code Playground",lang="javascript"}
~~~~~~~
{
  hits: [ ... ],
  page: 0,
  nbPages: 50,
  hitsPerPage: 20,
  ...
}
~~~~~~~

So the API doesn't return all the stories at once, but a **paginated list**. The `page` is `0` in the first response, because the API starts to count at 0, like the index of a JavaScript array. The number of pages (`nbPages`) tells us that there are 50 of them, from page 0 to page 49. If you want to have the next page, you only need to pass its number with the same search term to the API:

![](images/paginated-list.png)

There are two popular ways to display such a paginated list. If you are used to **pagination** from other applications, you may have a row of buttons from 1 to 10 in your mind. The button of the current page is highlighted, and a click on another button displays this page *instead* of the current one. By the way, users start to count at 1, so the button for page 0 would have a 1 on it.

In contrast, we will implement the feature as **infinite pagination**. There is only *one* button to fetch the next page, and the stories of this page are added to the end of the list. So all pages are displayed as *one* growing list:

![](images/pagination-types.png)

**Task:** Rather than fetching only the first page of a list, let users fetch the next pages too. Implement this as infinite pagination with a "More" button below the list.

**Optional Hints:**

* The API takes the page as another parameter at the end of the URL (e.g. `&page=1`).
* Store the `page` next to the `term` for each search. Every new search starts with the first page (`0`).
* The "More" button triggers a search with the same term and the next page (`page + 1`).
* The reducer has to know whether it should replace the stories or add the new ones to them.

Let's do this! First, every search gets a `page` next to its `term`, and the `getUrl` function adds this page to the URL. The initial search, a submitted search, and one of the last searches always start with page 0. Change all these places before you save the file. If one of them is missing, the URL ends with `&page=undefined`, and the API returns an error:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function getUrl(search) {
# leanpub-start-insert
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}&page=${search.page}`;
# leanpub-end-insert
}

function App() {
  ...

# leanpub-start-insert
  const [searches, setSearches] = useState([
    { term: searchTerm, page: 0 },
  ]);
# leanpub-end-insert

  ...

# leanpub-start-insert
  const handleSearch = (term, page) => {
# leanpub-end-insert
    setSearches(
# leanpub-start-insert
      searches
        .filter((entry) => entry.term !== term)
        .concat({ term, page })
# leanpub-end-insert
    );
  };

  const searchAction = (formData) => {
# leanpub-start-insert
    handleSearch(formData.get('search'), 0);
# leanpub-end-insert
  };

  const handleLastSearch = (term) => {
    setSearchTerm(term);

# leanpub-start-insert
    handleSearch(term, 0);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

You won't see a difference on the page, because the first page is what the API has returned all along. However, you can see it in the *Network* tab of the browser's developer tools. Open it and reload the page: The URL of the request ends with `&page=0` now.

Next, we need a button below the list and a handler for it, which searches for the same term again, but with the next page:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleMore = () => {
    handleSearch(search.term, search.page + 1);
  };
# leanpub-end-insert

  return (
    <div>
      ...

      {stories.isLoading ? (
        <p>Loading ...</p>
      ) : (
        <List list={stories.data} onRemoveItem={handleRemoveStory} />
      )}

# leanpub-start-insert
      <button type="button" onClick={handleMore}>
        More
      </button>
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

Mind the difference between `search.term` and `searchTerm` here. The former is the term of the current search, so it belongs to the stories in the list. The latter is the text in the input field, and a user may have typed something else already without submitting it. Also note that the button doesn't add anything to the last searches, because the `handleSearch` function replaces the old entry for this term.

When you click the button in the browser, you will see other stories. However, there is a bug: The next page doesn't extend the list, but completely replaces it:

![](images/concat.png)

The reason is our reducer, which always replaces the `data` with the stories from the action's payload. That's right for a new search, but wrong for the next page. So the reducer needs to know which page has arrived. For this, the payload becomes an object with the `list` and the `page`. If it's page 0, the reducer replaces the stories. For every other page, it adds them to the end of the current stories. Change the payload and the reducer together, because the old reducer would put the whole object into the `data`, and you would see a blank page with `sortedList.map is not a function` in the console:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function storiesReducer(state, action) {
  switch (action.type) {
    ...
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
# leanpub-start-insert
        data:
          action.payload.page === 0
            ? action.payload.list
            : state.data.concat(action.payload.list),
# leanpub-end-insert
      };
    ...
  }
}

...

function App() {
  ...

      dispatchStories({
        type: 'STORIES_FETCH_SUCCESS',
# leanpub-start-insert
        payload: {
          list: result.data.hits,
          page: result.data.page,
        },
# leanpub-end-insert
      });

  ...
}
~~~~~~~

Now the list grows with every click on the button.

A word of warning before you change the next line of code: When you save the *src/App.jsx* file after you have clicked "More", the last page is suddenly in the list twice, and the console says `Encountered two children with the same key`. This is not a mistake in your code. The development server replaces the file while the application is running, and React runs all effects again. So the last page is fetched again and added to the list again. Reload the page whenever this happens. Your users will never see it, because it only happens in development.

However, there is a flicker which your users will see. When fetching the next page, the whole list disappears for a moment, because we display "Loading ..." instead of it. Once the request is done, the list comes back without its sort, and the user has to scroll down to find the new stories:

![](images/flicker.png)

What we want is to always render the list, which is just empty in the beginning, and to replace the "More" button with "Loading ..." while the next page is on its way. This is a common refactoring when a single list becomes a paginated list. The List component moves out of the condition, and the button takes its place:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      ...

      {stories.isError && <p>Something went wrong ...</p>}

# leanpub-start-insert
      <List list={stories.data} onRemoveItem={handleRemoveStory} />
# leanpub-end-insert

      {stories.isLoading ? (
        <p>Loading ...</p>
      ) : (
# leanpub-start-insert
        <button type="button" onClick={handleMore}>
          More
        </button>
# leanpub-end-insert
      )}
    </div>
  );
}
~~~~~~~

This has two consequences for a new search as well. First, the old stories stay in the list until the new ones arrive, and "Loading ..." is below them, so you may have to scroll down to see it. And second, the list keeps its sort now, because the List component and its state don't disappear anymore while we are loading. So don't look for the next stories at the end of a sorted list, because they are sorted into it.

There is one thing left to do. Search for something that doesn't exist (e.g. "qwertzuiopasdf"). There are no stories, but there is a "More" button. It's also still there after the last page. Fortunately, the API tells us the number of pages. Because it starts to count at 0, the last page is `nbPages - 1`. In other words, there are more pages if `page + 1` is less than `nbPages`.

We store this information as `hasMore` in the state of our reducer. While a request is on its way, we don't know the answer yet, so `STORIES_FETCH_INIT` sets it to `false`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function storiesReducer(state, action) {
  switch (action.type) {
    case 'STORIES_FETCH_INIT':
      return {
        ...state,
        isLoading: true,
        isError: false,
# leanpub-start-insert
        hasMore: false,
# leanpub-end-insert
      };
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
        data:
          action.payload.page === 0
            ? action.payload.list
            : state.data.concat(action.payload.list),
# leanpub-start-insert
        hasMore: action.payload.hasMore,
# leanpub-end-insert
      };
    ...
  }
}
~~~~~~~

In the App component, add `hasMore` to the initial state and to the payload. Then the button gets its own condition. Because `hasMore` is always `false` while we are loading, "Loading ..." and the button still never show up at the same time:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [stories, dispatchStories] = useReducer(storiesReducer, {
    data: [],
# leanpub-start-insert
    hasMore: false,
# leanpub-end-insert
    isLoading: false,
    isError: false,
  });

  ...

        payload: {
          list: result.data.hits,
          page: result.data.page,
# leanpub-start-insert
          hasMore: result.data.page + 1 < result.data.nbPages,
# leanpub-end-insert
        },

  ...

  return (
    <div>
      ...

      <List list={stories.data} onRemoveItem={handleRemoveStory} />

# leanpub-start-insert
      {stories.isLoading && <p>Loading ...</p>}

      {stories.hasMore && (
# leanpub-end-insert
        <button type="button" onClick={handleMore}>
          More
        </button>
      )}
    </div>
  );
}
~~~~~~~

Now users can fetch one page after another until there is nothing left. If the request for the next page fails, the stories stay, and the error message is above the list, so you may have to scroll up to see it. The "More" button is gone until the user submits the search again, because `hasMore` stays `false`. When working with third-party APIs, it's always a good idea to explore what they have to offer. Every API returns different data structures and comes with different features.

Our implementation isn't perfect though. Do you remember the race condition, where a slow answer arrives after a newer one? With pages, it gets a bit worse. If a user clicks "More" and searches for something else before the next page has arrived, this page is added to the stories of the new search. And if a user submits the same search term again in this moment, a page can end up in the list twice after the next click on "More". It needs a slow connection and a quick user, but it can happen in production too. We will leave it like this, because taking care of all these cases is what libraries for data fetching are made for. You will see one of them in the TanStack Query section.

### Checkpoint

We have changed the application in many places since the last checkpoint, so here is the complete *src/App.jsx* file again. If your application doesn't work as expected, compare your file with it before you continue with the next section:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import axios from 'axios';

function storiesReducer(state, action) {
  switch (action.type) {
    case 'STORIES_FETCH_INIT':
      return {
        ...state,
        isLoading: true,
        isError: false,
        hasMore: false,
      };
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
        data:
          action.payload.page === 0
            ? action.payload.list
            : state.data.concat(action.payload.list),
        hasMore: action.payload.hasMore,
      };
    case 'STORIES_FETCH_FAILURE':
      return {
        ...state,
        isLoading: false,
        isError: true,
      };
    case 'REMOVE_STORY':
      return {
        ...state,
        data: state.data.filter(
          (story) => action.payload.objectID !== story.objectID
        ),
      };
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}

function useStorageState(key, initialState) {
  const [value, setValue] = useState(
    localStorage.getItem(key) ?? initialState
  );

  useEffect(() => {
    localStorage.setItem(key, value);
  }, [value, key]);

  return [value, setValue];
}

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

function getUrl(search) {
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}&page=${search.page}`;
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [searches, setSearches] = useState([
    { term: searchTerm, page: 0 },
  ]);
  const search = searches[searches.length - 1];
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);

  const [stories, dispatchStories] = useReducer(storiesReducer, {
    data: [],
    hasMore: false,
    isLoading: false,
    isError: false,
  });

  const handleFetchStories = useCallback(async () => {
    if (!search.term) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    try {
      const result = await axios.get(getUrl(search));

      dispatchStories({
        type: 'STORIES_FETCH_SUCCESS',
        payload: {
          list: result.data.hits,
          page: result.data.page,
          hasMore: result.data.page + 1 < result.data.nbPages,
        },
      });
    } catch (error) {
      console.error(error);
      dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
    }
  }, [search]);

  useEffect(() => {
    handleFetchStories();
  }, [handleFetchStories]);

  const handleRemoveStory = (item) => {
    dispatchStories({
      type: 'REMOVE_STORY',
      payload: item,
    });
  };

  const handleSearchInput = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSearch = (term, page) => {
    setSearches(
      searches
        .filter((entry) => entry.term !== term)
        .concat({ term, page })
    );
  };

  const searchAction = (formData) => {
    handleSearch(formData.get('search'), 0);
  };

  const handleLastSearch = (term) => {
    setSearchTerm(term);

    handleSearch(term, 0);
  };

  const handleMore = () => {
    handleSearch(search.term, search.page + 1);
  };

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <SearchForm
        searchTerm={searchTerm}
        onSearchInput={handleSearchInput}
        searchAction={searchAction}
      />

      <LastSearches
        lastSearches={lastSearches}
        onLastSearch={handleLastSearch}
      />

      <hr />

      {stories.isError && <p>Something went wrong ...</p>}

      <List list={stories.data} onRemoveItem={handleRemoveStory} />

      {stories.isLoading && <p>Loading ...</p>}

      {stories.hasMore && (
        <button type="button" onClick={handleMore}>
          More
        </button>
      )}
    </div>
  );
}

function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
    <form action={searchAction}>
      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
        onInputChange={onSearchInput}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      <button type="submit" disabled={!searchTerm}>
        Submit
      </button>
    </form>
  );
}

function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
  isFocused,
  children,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}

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

const SORTS = {
  NONE: (list) => list,
  TITLE: (list) =>
    list.toSorted((a, b) => a.title.localeCompare(b.title)),
  AUTHOR: (list) =>
    list.toSorted((a, b) => a.author.localeCompare(b.author)),
  COMMENT: (list) =>
    list.toSorted((a, b) => b.num_comments - a.num_comments),
  POINT: (list) => list.toSorted((a, b) => b.points - a.points),
};

function List({ list, onRemoveItem }) {
  const [sort, setSort] = useState({
    sortKey: 'NONE',
    isReverse: false,
  });

  const handleSort = (sortKey) => {
    const isReverse = sort.sortKey === sortKey && !sort.isReverse;

    setSort({ sortKey, isReverse });
  };

  const sortFunction = SORTS[sort.sortKey];
  const sortedList = sort.isReverse
    ? sortFunction(list).toReversed()
    : sortFunction(list);

  return (
    <ul>
      <li>
        <span>
          <button type="button" onClick={() => handleSort('TITLE')}>
            Title
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('AUTHOR')}>
            Author
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('COMMENT')}>
            Comments
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('POINT')}>
            Points
          </button>
        </span>
        <span>Actions</span>
      </li>

      {sortedList.map((item) => (
        <Item
          key={item.objectID}
          item={item}
          onRemoveItem={onRemoveItem}
        />
      ))}
    </ul>
  );
}

function Item({ item, onRemoveItem }) {
  return (
    <li>
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
        <button type="button" onClick={() => onRemoveItem(item)}>
          Dismiss
        </button>
      </span>
    </li>
  );
}

export default App;
~~~~~~~

The file has become quite long, hasn't it? In the next section, we will do something about it.

{pagebreak}

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_paginated-fetch).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_remember-last-searches...2026_paginated-fetch) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_paginated-fetch-ts).
* Revisit the [Hacker News API documentation](https://hn.algolia.com/api): Is there a way to fetch more stories per page by adding another parameter to the URL?
* Show the user a message if there are no stories for a search term. Make sure that it doesn't show up while the stories are loading.
* How would you implement a normal pagination with a row of buttons, where each button fetches and displays only one page of the list?
* Optional: Instead of having a "More" button, how would you implement an infinite scroll, which fetches the next page once a user reaches the end of the list? The browser comes with the [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) for it.

### Interview Questions:

* Question: What is the difference between pagination and infinite pagination?
  * Answer: With pagination, the user sees one page at a time and moves between the pages. With infinite pagination, every new page is added to the end of the list.
* Question: Why does the reducer need to know the page?
  * Answer: The first page belongs to a new search, so it replaces the stories. Every other page is added to them.
* Question: How do we know that there are no more pages?
  * Answer: The API returns the number of pages. Since it starts to count at 0, there are more pages as long as `page + 1` is less than this number.
* Question: Why does "More" use the term from the current search and not the text in the input field?
  * Answer: A user may have typed something else without submitting it. Then the next page would belong to other stories than the ones in the list.
