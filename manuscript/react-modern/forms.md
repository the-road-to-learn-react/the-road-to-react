## Forms in React

There is hardly any modern application without forms. A form is just a vehicle to submit data from various input controls (e.g. input field, checkbox, radio button, slider) with a button. Earlier we introduced a button to fetch data explicitly. Now we'll put this button, the input field for the search term, and its label into a proper HTML form.

Forms aren't much different in React's JSX than in HTML. We will implement ours in two versions: first with an event handler, which works in every version of React, and afterward with an action, which is the newer way. The second version is the one that we will keep.

Let's start with the form itself. Wrap the input field and the button into an HTML form element. The `handleSearchSubmit` handler moves from the button's `onClick` attribute to the form's `onSubmit` attribute, and the button's `type` changes from `button` to `submit`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      <form onSubmit={handleSearchSubmit}>
# leanpub-end-insert
        <InputWithLabel
          id="search"
          value={searchTerm}
          isFocused
          onInputChange={handleSearchInput}
        >
          <strong>Search:</strong>
        </InputWithLabel>

# leanpub-start-insert
        <button type="submit" disabled={!searchTerm}>
          Submit
        </button>
      </form>
# leanpub-end-insert

      <hr />

      ...
    </div>
  );
}
~~~~~~~

A button with the type `submit` submits the form that surrounds it. So it's not the button anymore which has the handler, but the form. And there is a second way to submit a form: pressing the "Enter" key in the input field. Give it a try and keep an eye on the page.

Did you notice it? The search seems to work, but the whole page reloads. You can also tell by the URL in the address bar, which has a `?` at the end now. That's the native behavior of an HTML form: The browser sends the data to a server and loads the page again. We only see the right stories, because the search term comes back from the local storage. However, in a React application we want to take care of what happens next ourselves. We already mentioned the solution when we talked about event handlers. It's the event's `preventDefault()` method:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleSearchSubmit = (event) => {
    event.preventDefault();
# leanpub-end-insert

    setSearch({ term: searchTerm });
  };

  ...
}
~~~~~~~

Now you can search with the button and with the "Enter" key, and the page doesn't reload anymore. That's convenient for everyone, and even more so for people who don't use a mouse.

Next, we will move the whole form into a new SearchForm component. If you want to go ahead yourself, do not hesitate. This is how the form can be extracted into its own component. It receives the search term and both handlers as props:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() { ... }

# leanpub-start-insert
function SearchForm({ searchTerm, onSearchInput, onSearchSubmit }) {
  return (
    <form onSubmit={onSearchSubmit}>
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
# leanpub-end-insert

function InputWithLabel({ ... }) { ... }
~~~~~~~

In the App component, delete the form with everything in it and use the new component in its place. The App component still manages the state, because it needs the submitted search for fetching the data:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      <SearchForm
        searchTerm={searchTerm}
        onSearchInput={handleSearchInput}
        onSearchSubmit={handleSearchSubmit}
      />
# leanpub-end-insert

      <hr />

      ...
    </div>
  );
}
~~~~~~~

That's a form in React with an event handler: The input field and the button are in a form element, the button has the type `submit`, and the form's `onSubmit` handler takes care of the rest. You will see this version in many React projects.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_forms-onsubmit).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_async-await...2026_forms-onsubmit) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_forms-onsubmit-ts).
* Read more about [preventDefault for events in React](https://www.robinwieruch.de/react-preventdefault/).
* Change the button's `type` back to `button`. What happens when you click it, and what happens when you press "Enter"? The browser still submits a form with only one input field when you press "Enter", even without a submit button. Undo your change afterward.

## Forms with Actions

In HTML, a form can have an `action` attribute with the URL of the server which should receive the form's data. Since version 19, React allows us to pass a function to this attribute instead. This function is called an **action**, and React runs it when a user submits the form. Don't confuse it with the actions that we dispatch to our reducer. They only share the name.

What's the benefit of it? React calls the function with the data of the form. With `onSubmit`, our handler had to get the search term from the state. An action gets everything that a user has entered from the form itself. With one input field, that's not a big difference. But imagine a form with ten of them. In addition, React prevents the native browser behavior for us, so there is no `preventDefault()` that you could forget.

The form's data only includes input fields which have a name, and ours doesn't have one yet. So first, give the input field a `name` attribute in the InputWithLabel component. We can use the `id` for it, which is `search` in our case:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }) {
  ...

  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
      <input
        ref={inputRef}
        id={id}
# leanpub-start-insert
        name={id}
# leanpub-end-insert
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

Second, replace the whole `handleSearchSubmit` handler in the App component with a function called `searchAction`, and pass it to the SearchForm component instead of the `onSearchSubmit` prop. There is no `handle` or `on` in the names this time, because actions usually end with "Action", the function as well as the prop. Continue with the SearchForm component below before you save the file, because both components have to match:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const searchAction = (formData) => {
    setSearch({ term: formData.get('search') });
  };
# leanpub-end-insert

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <SearchForm
        searchTerm={searchTerm}
        onSearchInput={handleSearchInput}
# leanpub-start-insert
        searchAction={searchAction}
# leanpub-end-insert
      />

      ...
    </div>
  );
}
~~~~~~~

And third, use the new prop in the SearchForm component. The form's `action` attribute replaces the `onSubmit` attribute:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function SearchForm({ searchTerm, onSearchInput, searchAction }) {
# leanpub-end-insert
  return (
# leanpub-start-insert
    <form action={searchAction}>
# leanpub-end-insert
      ...
    </form>
  );
}
~~~~~~~

When a user submits the form, React collects the values of all input fields with a name in a `FormData` object and passes it to our action. This object comes from the browser, and its `get()` method returns the value for a name. If nothing happens when you submit the form, and the console is empty too, compare the `name` of the input field with the one in `formData.get('search')`. If they don't match, there is no value, and our check for an empty term stops the request.

The application should behave the same: You can still search with the button and with the "Enter" key. Note that React resets the input fields of a form after its action has run. Ours keeps its text, because it's a controlled element, so its value comes from React's state.

So which version should you use? React recommends the action for new code, but `onSubmit` is not outdated. It gives you access to the event, and you will find it in many existing applications. For the rest of this book, we will continue with the action.

### Checkpoint

A lot has happened since the last checkpoint, so here is the complete *src/App.jsx* file again. Your functions may be in a different order, which is fine. But if your application doesn't work as expected, compare your file with it before you continue with the next section:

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
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}`;
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [search, setSearch] = useState({ term: searchTerm });

  const [stories, dispatchStories] = useReducer(storiesReducer, {
    data: [],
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
        payload: result.data.hits,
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

  const searchAction = (formData) => {
    setSearch({ term: formData.get('search') });
  };

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <SearchForm
        searchTerm={searchTerm}
        onSearchInput={handleSearchInput}
        searchAction={searchAction}
      />

      <hr />

      {stories.isError && <p>Something went wrong ...</p>}

      {stories.isLoading ? (
        <p>Loading ...</p>
      ) : (
        <List list={stories.data} onRemoveItem={handleRemoveStory} />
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

function List({ list, onRemoveItem }) {
  return (
    <ul>
      {list.map((item) => (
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

This is the end of the fundamentals. Take a moment to scroll through the file. In the beginning, there was only a component with a headline. By now, it's an application which gets real data from a remote API, and you have typed every line of it yourself. It doesn't look like much yet, and there are still a few features missing, for example sorting the stories or getting more than 20 of them. The next section shows you where the road goes from here.

{pagebreak}

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_forms-actions).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_forms-onsubmit...2026_forms-actions) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_forms-actions-ts).
* Read more about [form actions](https://react.dev/reference/react-dom/components/form#handle-form-submission-with-an-action-prop). You can stop when you reach the section about Server Functions.
* Read more about [forms in React](https://www.robinwieruch.de/react-form/). The article uses `onSubmit` for its forms.
* Optional: Read more about [form data in React](https://www.robinwieruch.de/react-form-data/) and about [showing a loading state for a form](https://www.robinwieruch.de/react-form-loading-pending-action/). Both articles use TypeScript.
* Submit a search. Then remove the `value` and `onChange` attributes from the input field in the InputWithLabel component, reload the page, and submit another one. What happens to your text? Undo your changes afterward.

### Interview Questions:

* Question: Why do you need `preventDefault()` in an `onSubmit` handler?
  * Answer: Because the browser reloads the page when a form is submitted. The method prevents this native behavior.
* Question: Why should an input field and its button be in a form element?
  * Answer: Because a user can submit the form with the button or by pressing the "Enter" key in the input field, and both do the same.
* Question: What does a form action receive as an argument?
  * Answer: A `FormData` object with the values of all input fields which have a `name` attribute. You can read a value with `formData.get('search')`.
* Question: What is the difference between `onSubmit` and `action` in React?
  * Answer: An `onSubmit` handler receives the event and has to prevent the native browser behavior itself. An action receives the form's data, and React prevents the native behavior.
