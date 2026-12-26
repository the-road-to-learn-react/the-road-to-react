## Props Handling

Props are passed from parent to child down the component tree. Since we use props to transport information from component to component frequently, and sometimes via other components which are in between, it is useful to know a few tricks to make passing props more convenient.

The first one of them, props destructuring, is used in almost every React application, and we will use it for the rest of this book. The other ones are optional. They will teach you different JavaScript/React patterns, but you can still build complete React applications without them. So only the next part changes our application. Everything after it is there for reading, or for trying it out and undoing it afterward.

### Props Destructuring via Object Destructuring

React props are just a JavaScript object, otherwise we couldn't access `props.list` or `props.onSearch` in our React components. Since `props` is an object which just passes information from one component to another component, we can apply a couple of JavaScript tricks to it. For example, consider how we usually access an object's properties:

{title="Code Playground",lang="javascript"}
~~~~~~~
const user = {
  firstName: 'Robin',
  lastName: 'Wieruch',
};

const firstName = user.firstName;
const lastName = user.lastName;
~~~~~~~

With modern [JavaScript object destructuring](https://mzl.la/30KbXTC), one line can replace the last two lines:

{title="Code Playground",lang="javascript"}
~~~~~~~
const { firstName, lastName } = user;
~~~~~~~

We have already seen the same for an array with the `useState` hook. With an array, the order of the entries decides, so we can choose the names. With an object, we use the names of its properties in curly braces.

If we need to access multiple properties of an object, using one line of code instead of multiple lines is often simpler and more elegant. That's why object destructuring is already widely used in JavaScript. Before you read the following code, try to transfer this knowledge to the React props in our Search component yourself:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function Search(props) {
# leanpub-start-insert
  const { search, onSearch } = props;
# leanpub-end-insert

  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
# leanpub-start-insert
        value={search}
        onChange={onSearch}
# leanpub-end-insert
      />
    </div>
  );
}
~~~~~~~

That's a basic destructuring of the `props` object in a React component, so that the object's properties can be used conveniently in the component. We can take this one step further by destructuring the `props` object right away in the function signature of our component. The line that we have just added goes away again:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function Search({ search, onSearch }) {
# leanpub-end-insert
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
        value={search}
        onChange={onSearch}
      />
    </div>
  );
}
~~~~~~~

Don't forget the curly braces in the function signature. A component receives only one parameter, the `props` object, and the curly braces take it apart. If you write `Search(search, onSearch)` instead, `search` is the whole `props` object, and you will see `[object Object]` in the input field.

We rarely need the `props` object itself in a component, but rather the information that is contained in it. By destructuring the `props` object right away in the component's function signature, we can conveniently access all information without dealing with its `props` container. The List and Item components can perform the same props destructuring:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function List({ list }) {
# leanpub-end-insert
  return (
    <ul>
# leanpub-start-insert
      {list.map((item) => (
# leanpub-end-insert
        <Item key={item.objectID} item={item} />
      ))}
    </ul>
  );
}

# leanpub-start-insert
function Item({ item }) {
# leanpub-end-insert
  return (
    <li>
      <span>
# leanpub-start-insert
        <a href={item.url}>{item.title}</a>
# leanpub-end-insert
      </span>
# leanpub-start-insert
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
# leanpub-end-insert
    </li>
  );
}
~~~~~~~

This should be the basic lesson learned from this section, and it's the version that we will continue to use. Your application works the same as before, and there should be no `props.` left in it. If you want to learn more about JavaScript objects in React, the next two parts show you two optional variations of the List and Item components.

### Nested Destructuring (Advanced)

The `item` in the Item component has something in common with the `props` from before: They are both JavaScript objects. Also, even though the `item` object has already been destructured from the `props` in the Item component's function signature, it isn't directly used in the Item component. The `item` object only passes its information (object properties) to the elements. So we could destructure it as well. Let's get started with *nested destructuring* and how it works. First, an object in an object without destructuring:

{title="Code Playground",lang="javascript"}
~~~~~~~
const user = {
  firstName: 'Robin',
  pet: {
    name: 'Trixi',
  },
};

const firstName = user.firstName;
const name = user.pet.name;

console.log(firstName + ' has a pet called ' + name);
// "Robin has a pet called Trixi"
~~~~~~~

And second, the same with nested object destructuring in place of the two lines for `firstName` and `name`:

{title="Code Playground",lang="javascript"}
~~~~~~~
const {
  firstName,
  pet: {
    name,
  },
} = user;

console.log(firstName + ' has a pet called ' + name);
// "Robin has a pet called Trixi"
~~~~~~~

In the Item component, nested destructuring helps us to gather all the needed information of the `item` object in the function signature, so that we can use it immediately in the component's elements:

{title="Code Playground",lang="javascript"}
~~~~~~~
// Variation 1: Nested Destructuring

function Item({
# leanpub-start-insert
  item: {
    title,
    url,
    author,
    num_comments,
    points,
  },
# leanpub-end-insert
}) {
  return (
    <li>
      <span>
# leanpub-start-insert
        <a href={url}>{title}</a>
# leanpub-end-insert
      </span>
# leanpub-start-insert
      <span>{author}</span>
      <span>{num_comments}</span>
      <span>{points}</span>
# leanpub-end-insert
    </li>
  );
}
~~~~~~~

However, nested destructuring introduces lots of clutter through indentations in the function signature. While it's not the most readable option here, it can be useful in other scenarios.

### Spread and Rest Operators (Advanced)

Let's take another approach with JavaScript's spread and rest operators. In order to prepare for it, we start with the following variation. Rather than passing the item as an object from List to Item component, we are passing every property of the `item` object:

{title="Code Playground",lang="javascript"}
~~~~~~~
// Variation 2: Spread and Rest Operators
// 1. Step

function List({ list }) {
  return (
    <ul>
      {list.map((item) => (
        <Item
          key={item.objectID}
# leanpub-start-insert
          title={item.title}
          url={item.url}
          author={item.author}
          num_comments={item.num_comments}
          points={item.points}
# leanpub-end-insert
        />
      ))}
    </ul>
  );
}

# leanpub-start-insert
function Item({ title, url, author, num_comments, points }) {
# leanpub-end-insert
  return (
    <li>
      <span>
        <a href={url}>{title}</a>
      </span>
      <span>{author}</span>
      <span>{num_comments}</span>
      <span>{points}</span>
    </li>
  );
}
~~~~~~~

Now, even though the Item component's function signature is more concise, the clutter ended up in the List component instead, because every property is passed to the Item component individually. We can improve this approach using [JavaScript's spread operator](https://mzl.la/3jetIkn). The three dots are real JavaScript here, and not the placeholder that this book uses for code that didn't change:

{title="Code Playground",lang="javascript"}
~~~~~~~
const profile = {
  firstName: 'Robin',
  lastName: 'Wieruch',
};

const address = {
  country: 'Germany',
  city: 'Berlin',
};

const user = {
  ...profile,
  gender: 'male',
  ...address,
};

console.log(user);
// {
//   firstName: "Robin",
//   lastName: "Wieruch",
//   gender: "male",
//   country: "Germany",
//   city: "Berlin"
// }
~~~~~~~

JavaScript's spread operator allows us to literally spread all key/value pairs of an object to another object. This can also be done in React's JSX. Instead of passing each property one at a time via props from List to Item component as before, we can use JavaScript's spread operator to pass all the object's key/value pairs as attribute/value pairs to a JSX element. The Item component stays the same as in the first step:

{title="Code Playground",lang="javascript"}
~~~~~~~
// Variation 2: Spread and Rest Operators
// 2. Step

function List({ list }) {
  return (
    <ul>
      {list.map((item) => (
# leanpub-start-insert
        <Item key={item.objectID} {...item} />
# leanpub-end-insert
      ))}
    </ul>
  );
}
~~~~~~~

This refactoring made the process of passing the information from List to Item component more concise. Finally, we'll use JavaScript's rest operator as the icing on the cake. It is always the last part of an object destructuring and collects all the properties that are left:

{title="Code Playground",lang="javascript"}
~~~~~~~
const user = {
  id: '1',
  firstName: 'Robin',
  lastName: 'Wieruch',
  country: 'Germany',
  city: 'Berlin',
};

const { country, city, ...userWithoutAddress } = user;

console.log(userWithoutAddress);
// {
//   id: "1",
//   firstName: "Robin",
//   lastName: "Wieruch"
// }

console.log(city);
// "Berlin"
~~~~~~~

Even though both have the same syntax (three dots), the rest operator shouldn't be confused with the spread operator. The rest operator is used where an object is taken apart, so on the left side of an assignment or in a function signature. The spread operator is used where something new is created, so on the right side of an assignment or in JSX.

Now the rest operator can be used in our List component to separate the `objectID` from the item, because the `objectID` is only used as a `key` and isn't used in the Item component. Only the remaining (read: rest) item gets spread as attribute/value pairs into the Item component (as before):

{title="Code Playground",lang="javascript"}
~~~~~~~
// Variation 2: Spread and Rest Operators
// Final Step

function List({ list }) {
  return (
    <ul>
# leanpub-start-insert
      {list.map(({ objectID, ...item }) => (
        <Item key={objectID} {...item} />
# leanpub-end-insert
      ))}
    </ul>
  );
}
~~~~~~~

While this final variation is very concise, it comes with advanced JavaScript features that may be unknown to some. That's why we will not use it in the next sections. Our version with `item={item}` may not be the most concise, but it is the easiest to understand. Variation 1 with its nested destructuring didn't add much benefit, and variation 2 added too many advanced JavaScript features (spread operator, rest operator) which are not familiar to everyone. All these variations have their pros and cons. When refactoring a component, always aim for readability, especially when working in a team of people, and make sure everyone is using a common React code style.

Rules of thumb:

* Almost always use object destructuring for props in a function component's function signature, because props are rarely used themselves. Exception: When props are only passed through the component to the next child component (see when to use spread operator).
* Use the spread operator when you want to pass all key/value pairs of an object to a child component in JSX. For example, often props themselves are not used in a component but only passed along to the next component. Then it makes sense to just spread the props object `{...props}` to the next component.
* Use the rest operator when you only want to split out certain properties from your props object.
* Use nested destructuring only when it improves readability.

### Checkpoint

We have changed the same file in many small steps by now, so here is the complete *src/App.jsx* file at this point. If your application doesn't work as expected, or if you have tried the optional variations, compare your file with it before you continue:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';

function App() {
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

  const [searchTerm, setSearchTerm] = useState('React');

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const searchedStories = stories.filter((story) =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <Search search={searchTerm} onSearch={handleSearch} />

      <hr />

      <List list={searchedStories} />
    </div>
  );
}

function Search({ search, onSearch }) {
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
        value={search}
        onChange={onSearch}
      />
    </div>
  );
}

function List({ list }) {
  return (
    <ul>
      {list.map((item) => (
        <Item key={item.objectID} item={item} />
      ))}
    </ul>
  );
}

function Item({ item }) {
  return (
    <li>
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
    </li>
  );
}

export default App;
~~~~~~~

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_props-handling).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_controlled-components...2026_props-handling) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_props-handling-ts).
* Read more about [how to use props in React](https://www.robinwieruch.de/react-pass-props-to-component/). You can stop when the article gets to the `children` prop, because we will learn about it later.
* Optional: Read more about [JavaScript's object destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring#object_destructuring) and [spread operator](https://mzl.la/3jetIkn).

### Interview Questions:

* Question: How do you destructure props in a function component's signature?
  * Answer: With curly braces around the names of the props, for example `function Search({ search, onSearch }) { ... }`.
* Question: Why is array destructuring used for `useState` and object destructuring for props?
  * Answer: Because `useState` returns an array, whereas props are an object. With an array, you can give the entries any name, which is useful when a component uses `useState` more than once.
* Question: What does `<Item {...item} />` do?
  * Answer: It passes every property of the `item` object as its own prop to the Item component.
* Question: What is the difference between the spread operator and the rest operator?
  * Answer: The spread operator puts all properties of an object into another object or a JSX element. The rest operator collects the remaining properties of an object when it is destructured.
