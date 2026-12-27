## React Controlled Components

HTML elements come with their internal state, which is not coupled to React. See for yourself by checking how your HTML input field is implemented in your Search component. While we provide essential attributes like `id` and `type` in addition to a handler (here: `props.onSearch`), we do not tell the element its value. However, it does show the correct value when a user types into it.

Now try the following: When initializing the `searchTerm` state in the App component, use `'React'` as initial state instead of an empty string. Afterward, reload the application in the browser. Can you spot the problem? Spend some time on your own figuring out what happens here and how to fix this problem.

While the list is already filtered by the new initial `searchTerm`, the HTML input field is empty. They only match again once we start typing into the input field. That's because the input field doesn't know anything about React's state (here: `searchTerm`). It only uses its handler (here: `handleSearch`) to communicate its internal state to React's state. And once a user starts typing into the input field, the HTML element keeps track of these changes itself. However, if we want to get things right, the HTML element should know about React's state. Therefore, we need to provide the current state as `value` to it. Because the element is getting longer, each of its attributes gets its own line:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const stories = [ ... ];

# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useState('React');
# leanpub-end-insert

  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      <Search search={searchTerm} onSearch={handleSearch} />
# leanpub-end-insert

      ...
    </div>
  );
}

function Search(props) {
  return (
    <div>
      <label htmlFor="search">Search: </label>
# leanpub-start-insert
      <input
        id="search"
        type="text"
        value={props.search}
        onChange={props.onSearch}
      />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

After saving the file, you may see the message `A component is changing an uncontrolled input to be controlled` in the browser's developer tools. There is no mistake in your code. The input field on the page was already there without a `value`, and now it got one. Reload the page once and the message is gone.

Now both states are synchronized. Instead of giving the HTML element the freedom of keeping track of its internal state, we let it use React's state with the element's `value` attribute. Whenever the HTML element emits a change event, the new value is written to React's state, which re-renders the components. Then the HTML element uses the recent state as `value` again.

![](images/controlled-component.png)

Earlier the HTML element did its own thing, but now we are in control of it by feeding React's state into it. The input field became a **controlled element**, and the Search component, which renders it, became a **controlled component**. Many developers use both terms for the same thing, so don't worry too much about the difference. As a React beginner, using controlled components is important, because you want to have a predictable behavior: What you see in the input field is always what is in the state. Later, there may be cases for uncontrolled components too (read: the HTML element keeps track of its own state, like it did before).

{pagebreak}

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_controlled-components).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_lifting-state...2026_controlled-components) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_controlled-components-ts).
* Read more about [controlled components in React](https://www.robinwieruch.de/react-controlled-components/).
* Remove the `onChange` attribute from the input field and reload the page. What happens when you type into it, and what does the console say? Add it again afterward.

### Interview Questions:

* Question: What is a controlled component in React?
  * Answer: A component whose form element (e.g. an input field) gets its value from React's state.
* Question: Which two attributes does a controlled input field need?
  * Answer: The `value` attribute with the current state, and the `onChange` attribute with a handler which updates the state.
* Question: How would you clear the input field in our application, for example when a user clicks a button?
  * Answer: By setting the state to an empty string with `setSearchTerm('')`. The input field shows whatever is in the state.
