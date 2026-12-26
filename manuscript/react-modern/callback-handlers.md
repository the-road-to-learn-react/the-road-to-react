## Callback Handlers in JSX

While props are passed down as information from parent to child components, state can be used to change information over time. However, we don't have all the pieces yet to make our components talk to each other. When using props as a vehicle to transport information, we can only talk to descendant components. When using state, we can make information stateful, but this information can also only be passed down by using props.

For example, at the moment, the Search component does not share its state with other components, so it's only used (here: displayed) and updated by the Search component. That's fine for displaying the most recent state in the Search component. However, in the end we want to use this state somewhere else: The App component should use it to filter the `stories` by `searchTerm` before they get passed to the List component. We know that we can communicate to a child component via props, but we do not know how to communicate the state up to a parent component (here: from Search to App component).

There is no way to pass props up the component tree. However, props can be anything, even a function. That's the idea behind a **callback handler**: An event handler is defined in one component (A), is passed as a function in props to another component (B), is called there (C), and *calls back* to the place where it was defined (D). Follow the letters in the comments from A to D when you read the next code snippet. They are only there for this explanation, so you don't need to type them:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const stories = [ ... ];

# leanpub-start-insert
  // A
  const handleSearch = (event) => {
    // D
    console.log(event.target.value);
  };
# leanpub-end-insert

  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      {/* B */}
      <Search onSearch={handleSearch} />
# leanpub-end-insert

      <hr />

      <List list={stories} />
    </div>
  );
}

# leanpub-start-insert
function Search(props) {
# leanpub-end-insert
  const [searchTerm, setSearchTerm] = useState('');

  const handleChange = (event) => {
    setSearchTerm(event.target.value);

# leanpub-start-insert
    // C
    props.onSearch(event);
# leanpub-end-insert
  };

  return ( ... );
}
~~~~~~~

Whenever a user types into the input field now, the function that is passed down from the App component to the Search component runs. You can see it in the browser's developer tools, where the App component logs the value of the input field for every key press. This way, the App component gets to know when a user types into the input field in the Search component. The page itself looks the same as before, because the App component doesn't use this value yet.

![](images/callback-handler-sequence.png)

The letters in the drawing are the same as in the comments. The solid arrow is a prop that is passed down, and the dashed arrow is a call of a function. You will see both arrows again in the drawings of the next sections.

The concept of the callback handler in a nutshell: We pass a function from a parent component (App) to a child component (Search) via props. We call this function in the child component (Search), but have the actual implementation of the called function in the parent component (App). In other words, when an (event) handler is passed as props from a parent component to its child component, it becomes a callback handler. React props are always passed down the component tree, but functions that are passed down as callback handlers in props can be used to communicate up the component tree.

You may have noticed the two names for the same function. It's a common convention that the function's name starts with `handle` (here: `handleSearch`) where it is defined, and that the name of the prop starts with `on` (here: `onSearch`), like the `onChange` attribute of the input field.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_callback-handlers).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_state...2026_callback-handlers) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_callback-handlers-ts).
* Revisit the concepts of [(event) handler and callback handler](https://www.robinwieruch.de/react-event-handler/) as many times as you need. This time you can read the article to the end.

### Interview Questions:

* Question: What is a callback handler in React?
  * Answer: A function that a parent component passes to a child component as a prop, so that the child component can call it.
* Question: Props can only be passed down. So how can a child component send information to its parent component?
  * Answer: It calls a callback handler and passes the information as an argument. The implementation of this function is in the parent component.
* Question: What happens in our application between the key press in the input field and the log of the App component?
  * Answer: The input field's change event runs `handleChange` in the Search component. It calls `props.onSearch` with the event, which is the `handleSearch` function from the App component.
