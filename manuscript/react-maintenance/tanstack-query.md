## TanStack Query (Advanced)

Our application does everything that we wanted, but on the way there we have left a few problems open. All of them are about a response from the API that arrives at the wrong moment:

* **The race condition:** You search for something, and then for something else. If the first response is slow, it arrives last and replaces the newer stories.
* **The late page:** You click "More" and search for something else before the next page has arrived. The page is added to the stories of the new search.
* **The page that is added twice:** You click "More" and submit the same search term again. With the next click on "More", the same page can end up in the list a second time.

You could solve all of this yourself, but then you would write more and more code which has nothing to do with your actual features. That's why many projects use a library for remote data. In this section, we will use a very popular one for React, which is called **TanStack Query**. You may also come across its old name, React Query.

This section is a side path. The sections after it continue with the code from the performance section, so commit your changes if you haven't done it yet, and create a branch (or work in a copy of your project's folder) before you start, like you have learned in the roadmap:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "Performance"
git switch -c tanstack-query
~~~~~~~

Before we solve the problems, let's see them in action. Your connection is most likely too fast for it, so we make every page after the first one wait for five seconds. This is done with the same kind of promise that we used for our sample data a long time ago:

{title="Code Playground",lang="javascript"}
~~~~~~~
const handleFetchStories = useCallback(async () => {
  if (!search.term) return;

  dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
  if (search.page > 0) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
# leanpub-end-insert

  try {
    ...
  } catch (error) {
    ...
  }
}, [search]);
~~~~~~~

Reload the page, click "More", and search for something else within the next five seconds. For example, if there are stories about React in your list, search for "Redux". The stories about Redux show up, but a few seconds later, there are more stories about React below them. That's the late page.

Next, reload the page and try the other problem: Click "More", and then "Submit" within five seconds without changing the search term. Wait until the late page is there, click "More" again, and wait once more. Now the same page is in the list twice, and the console of the browser's developer tools says `Encountered two children with the same key`. Remove the three lines when you are done.

### Queries and Query Keys

Why does this happen? So far, we have treated the stories like any other state. However, there is a difference between the stories and, let's say, the text in the input field. The text belongs to our application. The stories belong to a server, and what we have in the browser is only a copy of them. It takes some time to arrive, and it can be outdated at any moment. Our reducer doesn't know anything about that. It takes every page that arrives and puts it into the one list that it has, no matter which search the page was requested for.

TanStack Query stores such copies in a **cache** (read: a place in the memory of the browser tab), and every copy gets its own name there. Let's see how this works. First, stop the development server and install the library:

{title="Command Line",lang="text"}
~~~~~~~
npm install @tanstack/react-query
~~~~~~~

Second, create a `QueryClient`, which holds the cache, and wrap the App component in a `QueryClientProvider`. The provider makes the client available to all components below it without passing it down as a prop. It does this with React Context, which I mentioned in the roadmap:

{title="src/main.tsx",lang="javascript"}
~~~~~~~
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
# leanpub-start-insert
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
# leanpub-end-insert
import './index.css'
import App from './App.tsx'

# leanpub-start-insert
const queryClient = new QueryClient()
# leanpub-end-insert

createRoot(document.getElementById('root')!).render(
  <StrictMode>
# leanpub-start-insert
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
# leanpub-end-insert
  </StrictMode>,
)
~~~~~~~

Start the development server again. Nothing has changed for the user yet. From here, every component can ask for remote data with a hook from the library. In its simplest form, it looks like this (you don't need to type it):

{title="Code Playground",lang="javascript"}
~~~~~~~
const stories = useQuery({
  queryKey: ['stories', 'React'],
  queryFn: () => getStories('React', 0),
});
~~~~~~~

This is called a **query**, and it needs two things from us:

* The **query function** (`queryFn`) returns a promise with the data. How it gets the data is up to us, so we can keep axios.
* The **query key** (`queryKey`) is the name of the data in the cache. It's an array, and it should contain everything that makes this data different from other data. In our case that's the search term.

The key is the whole trick. If the response for "React" arrives late, it is stored under the key for "React", even if the user has already moved on to "Redux". It cannot end up in the wrong list, because there isn't only one list anymore, but one for each search term.

### From the Reducer to a Query

Let's use it in our application. Because our list has pages, we need the bigger sibling of `useQuery`, which is called `useInfiniteQuery`. It stores all the pages of a list under one key. The following changes belong together, so your editor will complain, and the application will be broken until we are done with all of them.

First, import the hook. Then change the `getUrl` function, so that it takes the term and the page instead of a search, and add our query function below. If the request fails, axios throws an error, and the library takes care of it:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
...
# leanpub-start-insert
import { useInfiniteQuery } from '@tanstack/react-query';
# leanpub-end-insert
import axios from 'axios';

...

# leanpub-start-insert
function getUrl(term: string, page: number) {
  return `${API_ENDPOINT}${encodeURIComponent(term)}&page=${page}`;
}

async function getStories(term: string, page: number) {
  const result = await axios.get<StoriesResponse>(getUrl(term, page));
  return result.data;
}
# leanpub-end-insert
~~~~~~~

Second, it's time to delete code. In the App component, remove the `useReducer` with its initial state, the whole `handleFetchStories` function with its `useCallback`, and the `useEffect`. One hook takes their place. The `page` in the `searches` can go too, because the library keeps track of the pages for us:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [searches, setSearches] = useState([{ term: searchTerm }]);
# leanpub-end-insert
  const search = searches[searches.length - 1];
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);

# leanpub-start-insert
  const stories = useInfiniteQuery({
    queryKey: ['stories', search.term],
    queryFn: ({ pageParam }) => getStories(search.term, pageParam),
    initialPageParam: 0,
    getNextPageParam: ({ page, nbPages }) =>
      page + 1 < nbPages ? page + 1 : undefined,
    enabled: search.term !== '',
  });
# leanpub-end-insert

  ...
}
~~~~~~~

Most of it should look familiar, because these are the rules that we have implemented ourselves before:

* The `queryKey` contains the search term. Whenever the term changes, the hook looks for another entry in the cache and requests the stories if necessary. So we don't need an effect and a dependency array anymore.
* The `queryFn` receives the number of the page that should be fetched as `pageParam`. The first one is the `initialPageParam`.
* The `getNextPageParam` function receives the last response from the API and returns the number of the next page. If there is no next page, it returns `undefined`. This was our `hasMore`.
* With `enabled`, we don't send a request for an empty search term. This was the early return in our `handleFetchStories` function.

Third, we need the list for our List component. The hook gives us `stories.data.pages`, an array with one response for each page. As long as there is no response, `stories.data` is `undefined`. That's what the `?.` is for: It only reads the `pages` if there is a `data` object, otherwise the result is `undefined`, and with `??` we fall back to an empty array. Then the array's built-in `flatMap()` method takes the `hits` of every page and puts them all into one array:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const list = (stories.data?.pages ?? [])
    .flatMap((page) => page.hits)
    .filter((story) => !dismissedIds.includes(story.objectID));
# leanpub-end-insert

  const handleRemoveStory = (item: Story) => {
# leanpub-start-insert
    setDismissedIds([...dismissedIds, item.objectID]);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

What about the "Dismiss" button? The stories are not our state anymore, so we don't remove anything from them. But which stories a user has dismissed is something that only our application knows. So we remember their identifiers in a state and filter the list with it. The `dispatchStories` call in `handleRemoveStory` is gone. Since TypeScript cannot know what will be in an array that starts empty, we tell it with `<string[]>`.

Fourth, the handlers don't need a page anymore. Remove it everywhere, and delete the `handleMore` handler. A new search should still start without dismissed stories, so we reset them in `handleSearch`:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleSearch = (term: string) => {
    setDismissedIds([]);
# leanpub-end-insert
    setSearches(
# leanpub-start-insert
      searches.filter((entry) => entry.term !== term).concat({ term })
# leanpub-end-insert
    );
  };

  const searchAction = (formData: FormData) => {
# leanpub-start-insert
    handleSearch(formData.get('search') as string);
# leanpub-end-insert
  };

  const handleLastSearch = (term: string) => {
    setSearchTerm(term);

# leanpub-start-insert
    handleSearch(term);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

Fifth, use the new values in the JSX. The names are a bit different: `isFetching` replaces our `isLoading`, `hasNextPage` replaces our `hasMore`, and `fetchNextPage` is a function that does what the name says. Only `isError` stays the same. The library's `hasNextPage` stays `true` during a request, so the button needs a second condition:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      ...

      {stories.isError && <p>Something went wrong ...</p>}

# leanpub-start-insert
      <List list={list} onRemoveItem={handleRemoveStory} />

      {stories.isFetching && <p>Loading ...</p>}

      {stories.hasNextPage && !stories.isFetching && (
        <button type="button" onClick={() => stories.fetchNextPage()}>
# leanpub-end-insert
          More
        </button>
      )}
    </div>
  );
}
~~~~~~~

And finally, clean up. Delete the *src/stories-reducer.ts* file and its test, the *src/stories-reducer.test.ts* file. In the App component's file, remove the import of the `storiesReducer`, the `Search` type, and all hooks from React except for `useState`:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useState } from 'react';
# leanpub-end-insert
import type { ChangeEvent } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
# leanpub-start-insert
import type { Story } from './types';
# leanpub-end-insert
import { useStorageState } from './use-storage-state';

...
~~~~~~~

The `Search` type itself loses its `page`, so there is only the `term` left:

{title="src/types.ts",lang="javascript"}
~~~~~~~
...

export type Search = {
  term: string;
};
~~~~~~~

Reload the page, and you should see your stories again. If the page is blank, and the console says `No QueryClient set, use QueryClientProvider to set one`, go back to the *src/main.tsx* file and check the provider.

### Checkpoint

We have changed a lot at once, so here is the complete *src/App.tsx* file. Your editor shouldn't complain about it anymore. If your application doesn't work as expected, compare your file with it before you continue:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
import type { Story } from './types';
import { useStorageState } from './use-storage-state';

type StoriesResponse = {
  hits: Story[];
  page: number;
  nbPages: number;
};

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

function getUrl(term: string, page: number) {
  return `${API_ENDPOINT}${encodeURIComponent(term)}&page=${page}`;
}

async function getStories(term: string, page: number) {
  const result = await axios.get<StoriesResponse>(getUrl(term, page));
  return result.data;
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [searches, setSearches] = useState([{ term: searchTerm }]);
  const search = searches[searches.length - 1];
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);

  const stories = useInfiniteQuery({
    queryKey: ['stories', search.term],
    queryFn: ({ pageParam }) => getStories(search.term, pageParam),
    initialPageParam: 0,
    getNextPageParam: ({ page, nbPages }) =>
      page + 1 < nbPages ? page + 1 : undefined,
    enabled: search.term !== '',
  });

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const list = (stories.data?.pages ?? [])
    .flatMap((page) => page.hits)
    .filter((story) => !dismissedIds.includes(story.objectID));

  const handleRemoveStory = (item: Story) => {
    setDismissedIds([...dismissedIds, item.objectID]);
  };

  const handleSearchInput = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTerm(event.target.value);
  };

  const handleSearch = (term: string) => {
    setDismissedIds([]);
    setSearches(
      searches.filter((entry) => entry.term !== term).concat({ term })
    );
  };

  const searchAction = (formData: FormData) => {
    handleSearch(formData.get('search') as string);
  };

  const handleLastSearch = (term: string) => {
    setSearchTerm(term);

    handleSearch(term);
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

      <List list={list} onRemoveItem={handleRemoveStory} />

      {stories.isFetching && <p>Loading ...</p>}

      {stories.hasNextPage && !stories.isFetching && (
        <button type="button" onClick={() => stories.fetchNextPage()}>
          More
        </button>
      )}
    </div>
  );
}

export default App;
~~~~~~~

### The Cache at Work

Play around with the application, and you will notice what the cache does. If you search for something new, the list is empty until the first stories arrive, because there is nothing under this key yet. If you go back to one of your last searches, its stories are there at once, including all the pages that you have loaded before. Meanwhile, the library requests them again in the background, because they may be outdated.

However, one thing doesn't work anymore: Click "Submit" without changing the search term. There is no request, because the key is still the same. We need to tell the library that the user wants to have fresh data for this key:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
...
# leanpub-start-insert
import {
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
# leanpub-end-insert
import axios from 'axios';

...

function App() {
  ...

# leanpub-start-insert
  const queryClient = useQueryClient();

# leanpub-end-insert
  const stories = useInfiniteQuery({
    ...
  });

  ...

  const handleSearch = (term: string) => {
    setDismissedIds([]);
# leanpub-start-insert
    queryClient.invalidateQueries({ queryKey: ['stories', term] });
# leanpub-end-insert
    setSearches(
      searches.filter((entry) => entry.term !== term).concat({ term })
    );
  };

  ...
}
~~~~~~~

The `useQueryClient` hook gives us the client that we have created in the *src/main.tsx* file. Its `invalidateQueries` function marks the data for a key as outdated, and if this data is on the page right now, it is requested again. For a list with three pages, you will see three requests, one after another.

### Are the Problems Gone?

Let's repeat our experiment. The delay belongs in the query function this time:

{title="Code Playground",lang="javascript"}
~~~~~~~
async function getStories(term: string, page: number) {
# leanpub-start-insert
  if (page > 0) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
# leanpub-end-insert

  const result = await axios.get<StoriesResponse>(getUrl(term, page));
  return result.data;
}
~~~~~~~

Reload the page, click "More", and search for something else within five seconds. No matter how long you wait, the list only shows the stories for your new search. So what happened to the late page? Click the button of your last search, and there it is, in the list where it belongs.

Now the second experiment: Click "More", and then "Submit" within five seconds. The library doesn't wait for the late page anymore, but starts again with everything that was in the list, which is only the first page. Click "More" again, wait, and the next page is in the list exactly once.

The race condition is gone for the same reasons. The responses for two search terms have two different keys, and if you submit the same term twice, the first response is ignored. You will see for yourself in the exercises. Remove the delay when you are done.

To be fair, there is one case that no library can solve for us. Let's say a story moves from the first to the second page on the server, because other stories have become more popular in the meantime. If you click "More" after that, this story is on both pages, and therefore twice in the list. That has nothing to do with a slow connection. It's the nature of an API which counts pages.

### Defaults You Should Know

TanStack Query does a few things without being asked. That's convenient, but it can be confusing if you don't know about them.

**It requests data again when you come back.** Open the *Network* tab in the browser's developer tools, switch to another browser tab, and come back. The library assumes that the data could be outdated, so it requests all the pages of the current list again. For a moment, you see "Loading ..." instead of the "More" button.

**It doesn't give up at once.** Add an `x` after `.com` in the `API_ENDPOINT`, so that the server doesn't exist, and reload the page. It takes about seven seconds until "Something went wrong ..." shows up. The library tries a failed request three more times, and waits one, two, and four seconds in between. Most of the time this is what you want, because many errors are gone after a moment. Remove the `x` again.

**It doesn't log errors.** In our old code, we logged every error in the `catch` block. Now you see the failed requests in the console, because the browser logs them, but nothing about a mistake in our own code. A typo in the `getStories` function would only lead to "Something went wrong ..." after seven seconds, without any hint. So let's log the errors of all queries in one place, where we create the client:

{title="src/main.tsx",lang="javascript"}
~~~~~~~
...
# leanpub-start-insert
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
# leanpub-end-insert

...

# leanpub-start-insert
const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (error) => console.error(error) }),
})
# leanpub-end-insert

...
~~~~~~~

**It waits when you are offline.** Without a connection, the library doesn't even try to send a request. It pauses the query and continues once the connection is back. In the meantime, there is neither an error nor "Loading ...", so the user would see nothing at all. But the library tells us about it with `isPaused`:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

      {stories.isError && <p>Something went wrong ...</p>}

# leanpub-start-insert
      {stories.isPaused && <p>You are offline.</p>}
# leanpub-end-insert

      <List list={list} onRemoveItem={handleRemoveStory} />

  ...
}
~~~~~~~

To try it, load the page, select *Offline* in the *Network* tab (you will find it in the menu which says *No throttling*), and search for something new. Once you select *No throttling* again, the stories arrive on their own. If your browser doesn't have this menu, turn your internet connection off and on instead.

### Testing with TanStack Query

Our tests should confirm that the application still does what it did before. Run them with `npm test`. All the tests for the App component fail with a message that you may know by now: `No QueryClient set, use QueryClientProvider to set one`. The tests render the App component without the *src/main.tsx* file, so there is no provider.

We could put a provider into every test. It's less work to write a function which renders the App component with a provider around it:

{title="src/App.test.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
# leanpub-end-insert
import { render, screen } from '@testing-library/react';

...

# leanpub-start-insert
const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
};
# leanpub-end-insert

describe('App', () => {
  it('fetches stories and renders them', async () => {
    mockPage([storyOne, storyTwo], 0, 1);

# leanpub-start-insert
    renderApp();
# leanpub-end-insert

    ...
  });

  ...
});
~~~~~~~

Replace `render(<App />)` with `renderApp()` in all the other tests of this file too. There are two details in this function. Every test gets its own client, because otherwise the stories of one test would still be in the cache of the next one. And we switch off the retries with `retry: false`. Otherwise the test for the error message would fail, because it only waits one second for the message.

This test needs another change. It checks whether the error is logged, but the log has moved to the *src/main.tsx* file, which is not a part of our tests. So remove the `consoleError` with its `spyOn`, the line at the end which uses it, and the variable for the error:

{title="src/App.test.tsx",lang="javascript"}
~~~~~~~
it('shows an error message when the request fails', async () => {
# leanpub-start-insert
  vi.mocked(axios.get).mockRejectedValueOnce(
    new Error('Network Error')
  );
# leanpub-end-insert

  renderApp();

  expect(
    await screen.findByText('Something went wrong ...')
  ).toBeInTheDocument();
  expect(screen.queryByText('Loading ...')).not.toBeInTheDocument();
});
~~~~~~~

All tests are green again. We have replaced the whole data fetching, but we barely had to touch what the tests check. That's the benefit of tests which look at the application like a user does. Only the tests for the reducer are gone, because they knew about the implementation.

One of our earlier problems isn't covered yet: submitting the same term again. Add a test for it below the test which searches with "Submit":

{title="src/App.test.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
it('submits the same term again', async () => {
  const user = userEvent.setup();
  mockPage([storyOne], 0, 1);
  mockPage([storyTwo], 0, 1);

  renderApp();
  await screen.findByText('React');

  await user.click(screen.getByRole('button', { name: 'Submit' }));

  expect(await screen.findByText('Redux')).toBeInTheDocument();
});
# leanpub-end-insert
~~~~~~~

Now `npm test` is happy, but `npm run build` is not. The tests don't care about types, while the build does, and it complains about the `page` in the *src/last-searches.test.tsx* file. Remove it there:

{title="src/last-searches.test.tsx",lang="javascript"}
~~~~~~~
render(
  <LastSearches
# leanpub-start-insert
    lastSearches={[{ term: 'React' }, { term: 'Redux' }]}
# leanpub-end-insert
    onLastSearch={handleLastSearch}
  />
);
~~~~~~~

### Is It Worth It?

We got rid of the reducer with its tests, the effect, and the memoized function, and the three problems are gone too. In return, there is one more dependency, the JavaScript file for our users has become about 10 kB larger (compressed, from 94 to 103 kB), and you have to know the defaults. For an application with a single request, an effect is fine. If there are many components which need remote data, a library like this one pays off quickly.

Either way, it was not a waste of time to do it by hand first. Now you know what the library does for you, because you have written most of it yourself.

The next section continues with the code from before this side path. So stop the development server, commit your changes, go back to the branch that you came from, and let npm remove the library again:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "TanStack Query"
git switch -
npm install
~~~~~~~

Start the development server again afterward. If you prefer the version with TanStack Query, you can keep it, because the remaining sections work with it too. In this case, run `git merge tanstack-query` and `npm install` after the commands from above. The first one brings the changes from the side path to your own branch. If you don't use Git, go back to your original folder, or just stay in the copy if you want to keep TanStack Query.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_tanstack-query).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_performance...2026_tanstack-query) from this section.
* Read more about [the important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) of TanStack Query.
* See for yourself that the race condition is gone: Make only the request for "Redux" wait for five seconds, search for "Redux", and then for "Vite". Which stories do you see after five seconds? Undo your change afterward.
* Add `refetchOnWindowFocus: false` to the options of the query. What happens now when you come back from another browser tab? Undo your change afterward.
* Optional: Read more about [the alternatives to data fetching in effects](https://react.dev/reference/react/useEffect#what-are-good-alternatives-to-data-fetching-in-effects) in React's documentation.

### Interview Questions:

* Question: What is a query key?
  * Answer: The name of the data in the cache. It should contain everything that makes this data different from other data, for example the search term.
* Question: Why can't a late response end up in the wrong list anymore?
  * Answer: Every response is stored under the key that it was requested for. A component only shows the data for its current key.
* Question: Why are the dismissed stories a state of our own, while the stories themselves are not?
  * Answer: The stories belong to the server, and we only have a copy of them. Which stories a user has dismissed is only known to our application.
* Question: Why does it take a few seconds until TanStack Query reports an error?
  * Answer: Because it tries a failed request three more times by default, and waits longer after every attempt.
