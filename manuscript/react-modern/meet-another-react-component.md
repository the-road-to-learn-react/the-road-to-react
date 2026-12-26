## Meet Another React Component

Components are the foundation of every React application. With a growing React project, you will get more and more components to manage. Each component encapsulates a piece of functionality (e.g. rendering a list of items). So far we've only been using the App component. In the long run, this would end up in one component which is very large and difficult to understand. So instead of making one component larger and more complex over time, we'll split it into multiple components. Therefore, we'll start with a new List component which extracts the list from the App component. Copy the whole `<ul>` element with everything in it from the App component to a new function between the App component and the last line of the file:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
const list = [ ... ];

function App() { ... }

# leanpub-start-insert
function List() {
  return (
    <ul>
      {list.map((item) => (
        <li key={item.objectID}>
          <span>
            <a href={item.url}>{item.title}</a>
          </span>
          <span>{item.author}</span>
          <span>{item.num_comments}</span>
          <span>{item.points}</span>
        </li>
      ))}
    </ul>
  );
}
# leanpub-end-insert

export default App;
~~~~~~~

Nothing changes in the browser yet, because nobody uses the new List component. In the App component, delete the `<ul>` element with everything in it and use the List component in its place:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  return (
    <div>
      <h1>My Hacker Stories</h1>

      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />

      <hr />

# leanpub-start-insert
      <List />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

The browser should show the same list as before. You've just created your first React component on your own. It's used like an HTML element, but its name starts with a capital letter. That's how React knows the difference: If you use `<list />` instead, React assumes that it's an HTML element, your list disappears, and there will be a message about it in the browser's developer tools.

With this example in mind, we can see how each component takes care of one task in a larger React project. Extracting a component is something that you will do very often as a React developer, because components tend to grow in size and complexity. Go ahead and extract the label and input elements from the App component into their own Search component. The following code snippet shows how the book would solve this task. Again, the elements are deleted from the App component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      <Search />
# leanpub-end-insert

      <hr />

      <List />
    </div>
  );
}

# leanpub-start-insert
function Search() {
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
}
# leanpub-end-insert

function List() { ... }
~~~~~~~

Did you see an error message which says `Adjacent JSX elements must be wrapped in an enclosing tag`? A component has to return one outermost element. For the List component that's the `<ul>` element, but in the Search component there are two elements next to each other. That's why the book wraps them in a `<div>` element. The error message suggests something else, a so-called fragment, which we will get to know in a later section.

Also note that the App component uses the Search and List components, although they are defined below it. That's possible because the function of a component only runs when React renders it, and by then the whole file has been read.

Now we have three components in our application: App, List, and Search. Generally speaking, a React application consists of many components which are arranged in a hierarchy. The following illustration assumes that we have already extracted an Item component from the List component as well, which helps us to clarify the terms:

![](images/component-tree.png)

React applications have **component hierarchies** (also called **component trees**). There is usually one uppermost component (e.g. App) that spans a tree of components below it. It's called the **root component**. The App component is the **parent component** of the List and Search components, so List and Search are **child components** of the App component and **sibling components** to each other. The illustration takes it one step further, where the Item component is a child component of the List component. The components that don't render any other components are called **leaf components** (e.g. the List and Search components in our current source code, or the Item and Search components in the illustration). All components can have zero, one, or many child components.

You can see how a React application grows in size by creating more components which are connected in one hierarchy. Usually you will start out with the App component and grow your component tree from there. Either you know the components you want to create beforehand, or you start with one component and extract other components from it later. For a beginner, it may be difficult to know when to create a new component or when to extract a component from another component. Usually it happens naturally whenever a component gets too big or too complex, or whenever you see natural boundaries (e.g. the List component renders a list of items, the Search component renders a search form). In the end, each component should be a unit in your application which you can understand and change on its own.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_meet-another-react-component).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_lists...2026_meet-another-react-component) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_meet-another-react-component-ts).
* Draw the component tree of our application on a piece of paper, and find the parent, child, sibling, and leaf components.
* We can't extract an Item component from the List component (like in the illustration) yet, because we don't know how to pass individual items from the list to each Item component. Think about a way to do it.

### Interview Questions:

* Question: When would you extract a component from another component?
  * Answer: When the component gets too big or too complex, or when a part of it has its own task (e.g. rendering a list).
* Question: How does React know whether `<List />` is a component or an HTML element?
  * Answer: By the first letter. A capital letter stands for a component, a lowercase letter for an HTML element.
* Question: What are parent, child, and sibling components?
  * Answer: A parent component renders other components, which are its child components. Child components with the same parent component are sibling components.
* Question: What is a leaf component?
  * Answer: A component which doesn't render any other components.
