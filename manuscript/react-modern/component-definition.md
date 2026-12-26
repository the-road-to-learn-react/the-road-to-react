## React Component Declaration

We have declared multiple React components so far. Since these components are function components, we can use the different ways of declaring functions in JavaScript for them. Until now, each component has been a function declaration. However, you have already learned about arrow functions for the array's `map()` method, and a component can be an arrow function too:

{title="Code Playground",lang="javascript"}
~~~~~~~
// function declaration
function Search() {
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
}

// arrow function expression
const Search = () => {
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
};
~~~~~~~

React doesn't care about the difference. In both cases there is a function called `Search` which returns JSX, and you would use it with `<Search />`. So there is nothing to change in our application. You should be able to read both versions though, because you will see both of them in other React projects, in tutorials, and in the answers of AI tools.

You also know that an arrow function doesn't need the curly braces and the `return` if its only purpose is to return a value. That's why you may come across components with a concise body as well:

{title="Code Playground",lang="javascript"}
~~~~~~~
const Search = () => (
  <div>
    <label htmlFor="search">Search: </label>
    <input id="search" type="text" />
  </div>
);
~~~~~~~

It's shorter, but there is a downside. Many components need to do something before they return their JSX. Once this happens, you would have to add the curly braces and the `return` again:

{title="Code Playground",lang="javascript"}
~~~~~~~
const Search = () => {
  // perform a task in between

  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
};
~~~~~~~

If you forget the `return` along the way, the component displays nothing, and there is no message about it anywhere. So whenever a component suddenly disappears from the page, check for a missing `return` first.

As a rule of thumb: Use function declarations or arrow functions for your components, but make sure that you and your team working on the project share the same style. This book uses function declarations for all components, because they always look the same, no matter whether something happens before the return statement. It's also what you will find in React's documentation. For all the small functions which we pass to other functions, like the one for the `map()` method, the book uses arrow functions.

### Exercises:

* Open a new React project in the [online editor](https://vite.new/react), so that our own application stays as it is. Replace everything in its *src/App.jsx* file with the first App component from the JSX section, where the `title` variable is defined within the function. Rewrite it as an arrow function with a block body. Why does a concise body not work for this component?

### Interview Questions:

* Question: How do you declare a function component with a function declaration, and how with an arrow function?
  * Answer: With `function MyComponent() { ... }` and with `const MyComponent = () => { ... };`. Both work the same way in React.
* Question: What is the downside of a component with a concise body?
  * Answer: You have to change it to a block body with a return statement once the component needs to do something before it returns its JSX.
* Question: A component shows nothing in the browser and there is no error message. What could be the reason?
  * Answer: The function doesn't return anything, because the return statement is missing.
