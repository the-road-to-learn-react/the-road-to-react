## Inline Handler in JSX

In this section, you will learn about inline handlers as a new fundamental building block in React. At the same time, we will implement our next feature, which allows us to remove items from the list. Before you read any further, you can tackle this task yourself, because it can be solved without any knowledge about inline handlers. If you get stuck, continue to read this section for the solution. If you find a solution yourself, compare it to the solution from the book.

**Task:** The application renders a list of items and allows its users to filter the list via a search feature. Next, the application should render a button next to each list item, which allows its users to remove the item from the list.

**Optional Hints:**

* The list of items needs to become a stateful value (here: a stateful array) with useState in order to change it (e.g. removing an item) later.
* Every list item renders a button with a click handler. When a user clicks the button, the item gets removed from the list by updating the state.
* Since the stateful list resides in the App component, you need a callback handler, so that the Item component can tell the App component which item should be removed.

Let's implement this feature step by step. At the moment, the `stories` in our App component are just a variable. We can filter the rendered list with the search feature, but the `stories` themselves never change. To be able to change them, we have to make them stateful.

First, move the array out of the App component to the top of the file and rename it to `initialStories`. We moved it into the App component in the props section, because the stories will change later. But from now on, what changes is the state. The array is only its first value and never changes, so our rule of thumb from the JSX section applies again. The old `const stories = [ ... ]` in the App component is gone then. Instead, use the array as the initial state for React's useState Hook, which gives us the current state (`stories`) and the state updater function (`setStories`). This line has to stay above the `searchedStories`, because they are computed from the `stories`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useEffect, useRef, useState } from 'react';

# leanpub-start-insert
const initialStories = [
  {
    title: 'React',
    url: 'https://react.dev/',
    author: 'Jordan Walke',
    num_comments: 3,
    points: 4,
    objectID: 0,
  },
  {
    title: 'Redux',
    url: 'https://redux.js.org/',
    author: 'Dan Abramov, Andrew Clark',
    num_comments: 2,
    points: 5,
    objectID: 1,
  },
];
# leanpub-end-insert

...

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

# leanpub-start-insert
  const [stories, setStories] = useState(initialStories);
# leanpub-end-insert

  ...
}
~~~~~~~

The application behaves the same, because the `stories` are still filtered into `searchedStories` and displayed in the List component. They just come from the state now.

Second, write a handler in the App component which removes an item from the stories, and pass it as a callback handler to the List component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const [stories, setStories] = useState(initialStories);

# leanpub-start-insert
  const handleRemoveStory = (item) => {
    const newStories = stories.filter(
      (story) => item.objectID !== story.objectID
    );

    setStories(newStories);
  };
# leanpub-end-insert

  ...

  const searchedStories = stories.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1>My Hacker Stories</h1>

      ...

      <hr />

# leanpub-start-insert
      <List list={searchedStories} onRemoveItem={handleRemoveStory} />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

The handler receives the item that should be removed. We already know the `filter()` method from the search feature. This time, it keeps every story whose `objectID` is different from the `objectID` of the item. So the only story that's missing in `newStories` is the one that should be removed.

Note that the `filter()` method returns a new array and leaves the old one as it is. This is important, because you should never change an array in the state yourself (e.g. with `stories.splice()`). If you change the old array and pass it to `setStories`, it's still the same array for React. Therefore React doesn't re-render the component, and it looks as if nothing has happened.

Third, the List component gets the callback handler as a prop. It doesn't call the function, but only passes it on to the Item component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function List({ list, onRemoveItem }) {
# leanpub-end-insert
  return (
    <ul>
      {list.map((item) => (
# leanpub-start-insert
        <Item
          key={item.objectID}
          item={item}
          onRemoveItem={onRemoveItem}
        />
# leanpub-end-insert
      ))}
    </ul>
  );
}
~~~~~~~

And fourth, the Item component renders a button. When a user clicks it, a new handler calls the callback handler with the item:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function Item({ item, onRemoveItem }) {
  const handleRemoveItem = () => {
    onRemoveItem(item);
  };
# leanpub-end-insert

  return (
    <li>
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
# leanpub-start-insert
      <span>
        <button type="button" onClick={handleRemoveItem}>
          Dismiss
        </button>
      </span>
# leanpub-end-insert
    </li>
  );
}
~~~~~~~

Clear the input field, so that you can see both stories, and click one of the buttons. The story should disappear from the list. When you reload the page, it's back, because the stories only live in the state and not in the local storage.

The following drawing shows the whole round trip:

![](images/remove-item.png)

When a user clicks the button (1), the Item component calls `onRemoveItem` with its item (2). Behind this prop is the `handleRemoveStory` function from the App component, which sets the new stories (3). Because the state has changed, the App component renders again and passes the shorter list down to the List component (4).

We didn't need anything new for this feature, only state, props, a handler, and a callback handler. You may have arrived at the same or a similar solution yourself.

Now let's get to the inline handlers. The `handleRemoveItem` handler in the Item component does only one thing: It calls the `onRemoveItem` callback handler with the item. Can we get rid of this extra handler? The first idea could be to pass the callback handler directly to the button, like we did with the `onChange` attribute of the input field:

{title="Code Playground",lang="javascript"}
~~~~~~~
<button type="button" onClick={onRemoveItem}>
~~~~~~~

If you try it, nothing happens when you click the button, and there is no error message either. That's because React calls every event handler with the event. So the `handleRemoveStory` function receives the event instead of our item. The event has no `objectID`, so every story is kept. Since the item is missing, the second idea could be to pass it to the function:

{title="Code Playground",lang="javascript"}
~~~~~~~
<button type="button" onClick={onRemoveItem(item)}>
~~~~~~~

If you try this one, all stories in the list are gone without a single click. The browser's console shows an error that starts with "Cannot update a component (`App`) while rendering a different component (`Item`)". We already know this mistake from our first handler function: Instead of passing a function to the button, we call the function while the Item component renders. So every item removes itself right away.

What we need is a function that gets called when a user clicks the button, and which then calls `onRemoveItem` with the item. That's exactly what `handleRemoveItem` does, but we can also write this function right in the JSX. This is called an **inline handler**. Remove the `handleRemoveItem` handler from the Item component and use an arrow function for the button instead:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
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
# leanpub-start-insert
        <button type="button" onClick={() => onRemoveItem(item)}>
# leanpub-end-insert
          Dismiss
        </button>
      </span>
    </li>
  );
}
~~~~~~~

If your list is still empty from the last try, reload the page. The button works the same way as with the normal handler, because the code in the arrow function only runs when a user clicks the button. In older code, you may also see `onRemoveItem.bind(null, item)`, which does the same with [JavaScript's bind method](https://mzl.la/3ncEkBu).

While using an inline handler is more concise than using a normal event handler, it can also be more difficult to debug, because JavaScript logic may be hidden in JSX. It becomes even more verbose if the inline arrow function has more than one line and needs a block body instead of a concise body:

{title="Code Playground",lang="javascript"}
~~~~~~~
<button
  type="button"
  onClick={() => {
    // do something else

    // note: avoid using complex logic in JSX

    onRemoveItem(item);
  }}
>
  Dismiss
</button>
~~~~~~~

As a rule of thumb: It's okay to use inline handlers if they do not hide important implementation details. If an inline handler needs a block body, because there is more than one line of code executed, it's about time to extract it as a normal event handler.

### Checkpoint

We have changed the application in many places since the last checkpoint, so here is the complete *src/App.jsx* file again. If your application doesn't work as expected, compare your file with it before you continue with the next section:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useEffect, useRef, useState } from 'react';

const initialStories = [
  {
    title: 'React',
    url: 'https://react.dev/',
    author: 'Jordan Walke',
    num_comments: 3,
    points: 4,
    objectID: 0,
  },
  {
    title: 'Redux',
    url: 'https://redux.js.org/',
    author: 'Dan Abramov, Andrew Clark',
    num_comments: 2,
    points: 5,
    objectID: 1,
  },
];

function useStorageState(key, initialState) {
  const [value, setValue] = useState(
    localStorage.getItem(key) ?? initialState
  );

  useEffect(() => {
    localStorage.setItem(key, value);
  }, [value, key]);

  return [value, setValue];
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [stories, setStories] = useState(initialStories);

  const handleRemoveStory = (item) => {
    const newStories = stories.filter(
      (story) => item.objectID !== story.objectID
    );

    setStories(newStories);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const searchedStories = stories.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
        onInputChange={handleSearch}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      <hr />

      <List list={searchedStories} onRemoveItem={handleRemoveStory} />
    </div>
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

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_inline-handler).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_imperative...2026_inline-handler) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_inline-handler-ts).
* Add a button with the text "Reset" to the App component, which brings all removed stories back. Do you need an inline handler for it? Undo your changes afterward.
* Read more about how to [add](https://www.robinwieruch.de/react-add-item-to-list/), [update](https://www.robinwieruch.de/react-update-item-in-list/), and [remove](https://www.robinwieruch.de/react-remove-item-from-list/) items in a list. The first half of each article is enough for now, because the second half uses a hook called `useReducer`, which we will learn about later.
* Review [handlers, callback handlers, and inline handlers](https://www.robinwieruch.de/react-event-handler/).

### Interview Questions:

* Question: What is an inline handler?
  * Answer: An event handler that is defined right in the JSX, for example `onClick={() => onRemoveItem(item)}`.
* Question: What is the difference between `onClick={onRemoveItem(item)}` and `onClick={() => onRemoveItem(item)}`?
  * Answer: The first one calls the function while the component renders. The second one passes a function which is called when a user clicks the button.
* Question: What does the function receive if you write `onClick={onRemoveItem}`?
  * Answer: The event, because React calls every event handler with the event.
* Question: Why do we use `filter()` to remove an item from the state instead of changing the array?
  * Answer: The `filter()` method returns a new array, so React notices the change and re-renders the component. If we changed the old array and set it again, React would see the same array and do nothing.
