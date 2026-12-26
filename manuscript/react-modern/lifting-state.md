## Lifting State in React

In this section, we are confronted with the following task: Use the stateful `searchTerm` from the Search component to filter the `stories` by their `title` property in the App component before they are passed as props to the List component. So far, we have learned how to pass information down with props and how to pass information up with callback handlers. However, if you look at the callback handler in the App component, it's not obvious how to get from the `handleSearch` handler to a filtered list of `stories`.

One solution could be to establish another state in the App component which captures the arriving `searchTerm` and then uses it for filtering the `stories` before they are passed to the List component as props. However, this is a bad practice, because it adds duplication: The `searchTerm` would have a state in the Search component and in the App component then. So think about it another way: If the App component is interested in the `searchTerm` state to filter the `stories`, why not create the state in the App component instead of in the Search component in the first place?

We will move the `useState` hook from the Search component to the App component, use the state updater function in the callback handler, and pass the callback handler directly to the input field in the Search component. Then, whenever a user types into the input field, the state in the App component will update. Afterward, we will use the new state in the App component to `filter()` the `stories` before they are passed to the List component.

The following implementation demonstrates the first part of it. In the App component, the state updater function replaces the `console.log()`. In the Search component, there is more to delete than to add: The line with the `useState` hook, the whole `handleChange` function, and the paragraph with "Searching for ..." go away:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const stories = [ ... ];

# leanpub-start-insert
  const [searchTerm, setSearchTerm] = useState('');
# leanpub-end-insert

  const handleSearch = (event) => {
# leanpub-start-insert
    setSearchTerm(event.target.value);
# leanpub-end-insert
  };

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <Search onSearch={handleSearch} />

      <hr />

      <List list={stories} />
    </div>
  );
}

function Search(props) {
  return (
    <div>
      <label htmlFor="search">Search: </label>
# leanpub-start-insert
      <input id="search" type="text" onChange={props.onSearch} />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

If you type into the input field now, you will not see any change on the page. That's fine for the moment, because we don't use the new state yet. The linter tells you the same if you run it: `'searchTerm' is declared but never used`. However, if you see a blank page, and the console says `searchTerm is not defined`, the paragraph with "Searching for ..." is still there in your Search component.

We learned about the callback handler previously, because it helps us to keep an open communication channel from child component (here: Search component) to parent component (here: App component). Now, the Search component doesn't manage the state anymore, but only passes up the event to the App component via a callback handler whenever a user types into the HTML input field. From there, the App component updates its state. The process of moving state from one component to another, like we did in the last code snippet, is called **lifting state**.

![](images/component-communication.png)

Rule of thumb: Manage state in the component where every component that's interested in it is either this component itself (e.g. App component, which uses the information directly from state) or a component below it (e.g. Search and List components, which get the information from props). If a component below needs to use the state (e.g. to display it), pass it down as props. If a component below needs to update the state (e.g. Search), pass a callback handler down to it. By calling it, this component can update the state above in the parent component.

Finally, by managing the search state in the App component, we can filter the `stories` with the stateful `searchTerm` before passing them as the `list` prop to the List component. Try it yourself by using the array's built-in `filter()` method in combination with the `stories` and the `searchTerm` before consulting the following implementation:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  const stories = [ ... ];

  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

# leanpub-start-insert
  const searchedStories = stories.filter((story) =>
    story.title.includes(searchTerm)
  );
# leanpub-end-insert

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <Search onSearch={handleSearch} />

      <hr />

# leanpub-start-insert
      <List list={searchedStories} />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

Here, the [JavaScript array's built-in filter method](https://mzl.la/3BYFAOR) is used to create a new filtered array. The `filter()` method takes a function as an argument, which receives each item in the array and returns `true` or `false`. In our case, the string's built-in `includes()` method checks whether the `searchTerm` is part of the story's `title`. An empty string is part of every string, so you see both stories before you type anything. If the function returns `true`, meaning the condition is met, the item stays in the newly created array. If the function returns `false`, it's left out:

{title="Code Playground",lang="javascript"}
~~~~~~~
const words = [
  'spray',
  'limit',
  'elite',
  'exuberant',
  'destruction',
  'present'
];

const filteredWords = words.filter((word) => word.length > 6);

console.log(filteredWords);
// ["exuberant", "destruction", "present"]
~~~~~~~

There are many ways to write the function for the `filter()` method, and it's not always simple to keep a good balance between readability and conciseness. However, I feel like keeping it concise whenever possible keeps it readable most of the time as well. If you prefer the version with curly braces, don't forget the return statement. Without it, the function doesn't return `true` for any story, so your list will be empty, and there will be no error message.

Notice that `searchedStories` is a normal variable and not state. The App component computes it again with every rendering, and because a new `searchTerm` leads to a new rendering, the filtered list is always up to date. So whenever you can compute something from the props and state that you already have, you don't need another state for it.

What's not working very well yet: The `filter()` method checks whether the `searchTerm` is part of the `title` property of each story, but it's case-sensitive. If we search for "react", the "React" story isn't found. Try to fix this problem yourself by making the `filter()` method's condition case-insensitive with the pure force of JavaScript. The following code snippet shows you how to achieve it by lowercasing the `searchTerm` and the `title` of the story:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const searchedStories = stories.filter((story) =>
# leanpub-start-insert
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
# leanpub-end-insert
  );

  ...
}
~~~~~~~

Now you should be able to search for "eact", "React", or "react" and see one of the two stories. Congratulations, you have just added the first real interactive feature to your application. It uses state to derive a filtered list of stories, and props to pass a callback handler to the Search component. The next drawing shows all the steps from the key press to the filtered list:

![](images/state-where.png)

Knowing where to put state turns out to be an important skill in every React developer's career. State should always be managed in a place where all components which depend on it can read it (via props) and update it (via a callback handler). These are the component which manages the state and all its descendant components.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_lifting-state).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_callback-handlers...2026_lifting-state) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_lifting-state-ts).
* Read more about [lifting state in React](https://www.robinwieruch.de/react-lift-state/).
* Display the `searchTerm` again, first in the App component and then in the Search component. Where does each of them get it from? Remove it afterward.
* Put a `console.log()` into each of your components again. Which components re-render now when you type into the input field, and why? Remove the logs afterward.

### Interview Questions:

* Question: What does lifting state mean?
  * Answer: Moving state from a component up to a parent component, so that other components can use it too.
* Question: In which component should you manage state?
  * Answer: In the component where all other components that are interested in the state are below it. They receive the state as props.
* Question: How can a child component update the state of its parent component?
  * Answer: The parent component passes a callback handler as a prop to it. The child component calls it, and the callback handler uses the state updater function in the parent component.
* Question: Why is `searchedStories` not managed as state?
  * Answer: Because it can be computed from the `stories` and the `searchTerm` with every rendering.
