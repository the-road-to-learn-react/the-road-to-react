## React Props

Currently, we are using the `list` as a global variable in our project. At the beginning, we used it directly in the App component, and later in the List component. This works with one global variable, but it isn't maintainable anymore with many variables and many components in different files. By using so-called props in React, we can pass variables as information from one component to another component. Let's explore how this works.

Before using props for the first time, we'll move the `list` from the global scope into the App component and give it a more self-descriptive name: `stories`. In the JSX section, we said that a variable which doesn't need anything from within the component should be defined outside of it. We make an exception for the `stories`, because they will change later (e.g. when a user removes one of them), and everything that changes has to be managed in a component. So delete the `list` above the App component and declare the `stories` between the App component's function signature (read: the first line of the function) and its return statement. Next, we'll use **React props** to pass the `stories` to the List component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
# leanpub-start-insert
  const stories = [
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

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <Search />

      <hr />

# leanpub-start-insert
      <List list={stories} />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

The variable is called `stories` in the App component, but we assign it to an attribute called `list` when we use the List component. So the List component will receive it under the name `list`. This looks like an HTML attribute, but because List is our own component, we are free to choose the name.

If you check your browser now, you will see a blank page, and the *Console* tab in the browser's developer tools says `list is not defined`. That's expected, because the List component still uses the global `list` which isn't there anymore. The next step fixes it: Try to retrieve the `list` in the List component yourself by introducing a parameter in its function signature. If you find the solution yourself, congratulations on passing your first information from one component to another. If not, the following code snippet shows how it works:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function List(props) {
# leanpub-end-insert
  return (
    <ul>
# leanpub-start-insert
      {props.list.map((item) => (
# leanpub-end-insert
        <li key={item.objectID}>
          ...
        </li>
      ))}
    </ul>
  );
}
~~~~~~~

Everything that we pass from a parent component to a child component via the attributes in JSX can be accessed in the child component. The child component receives one parameter (`props`) in its function signature. It's an object which includes all the passed attributes as properties (short: props). That's why we have to write `props.list` here. If you name the parameter `list` instead, you get the whole object under this name, and the console says `list.map is not a function`. And if it says `Cannot read properties of undefined (reading 'map')`, the names on both sides don't match, for example `stories={stories}` in the App component and `props.list` in the List component.

Note that at this point, we could also define the `stories` directly in the List component and wouldn't need to pass them as props from the App component. However, in the future we will make use of the `stories` in the App component, so we will keep them there.

Another use case for React props is the List component and its potential child component. Previously, we couldn't extract an Item component from the List component, because we didn't know how to pass each item to the extracted Item component. With this new knowledge about React props, we can perform the component extraction and pass each item along to the List component's new child component.

Before you check the following solution, try it yourself: Extract an Item component from the List component and pass each `item` in the `map()` method's callback function to this new component. If you don't come up with a solution yourself after some time, check out how the book implements it. The whole `<li>` element moves from the List component to the Item component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List(props) {
  return (
    <ul>
      {props.list.map((item) => (
# leanpub-start-insert
        <Item key={item.objectID} item={item} />
# leanpub-end-insert
      ))}
    </ul>
  );
}

# leanpub-start-insert
function Item(props) {
  return (
    <li>
      <span>
        <a href={props.item.url}>{props.item.title}</a>
      </span>
      <span>{props.item.author}</span>
      <span>{props.item.num_comments}</span>
      <span>{props.item.points}</span>
    </li>
  );
}
# leanpub-end-insert
~~~~~~~

Don't forget the `key` which we introduced in an earlier section. It belongs to the `<Item />` element and not to the `<li>` element in the Item component, because the `<Item />` element is what we return for each item in the `map()` method.

At the end, you should see the list rendering again. The most important fact about props: You are not allowed to change them, because they should be treated as an immutable data structure (read: data that never changes once it is there). They are only used to pass information *down* the component hierarchy. Continuing this thought, information (props) *can only* be passed from a parent to a child component and not vice versa. We will learn how to overcome this limitation later. For now, we have found our vehicle to share information from top to bottom in a React component tree.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_props).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_meet-another-react-component...2026_props) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_props-ts).
* Use the List component a second time in the App component and pass a different array of items to it. When the `list` was a global variable, this wasn't possible. Remove the second List component afterward.
* Try to change a prop by adding `props.list = [];` before the List component's return statement. The page will be blank, and the console tells you why. Remove the line afterward.

### Interview Questions:

* Question: What are props in React?
  * Answer: An object with all the information that a parent component passes to a child component. The child component receives it as the parameter of its function.
* Question: In which direction can you pass information with props?
  * Answer: Only down, from a parent component to a child component.
* Question: Is a component allowed to change its props?
  * Answer: No, props are only there to be read.
* Question: The List component returns an `<Item />` element for each item in its `map()` method, and the Item component returns an `<li>` element. Which one of them needs the `key`?
  * Answer: The `<Item />` element, because it's the one that is returned in the `map()` method.
