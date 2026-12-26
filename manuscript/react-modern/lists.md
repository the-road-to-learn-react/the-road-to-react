## Lists in React

When working with data in JavaScript, most often the data comes as an array of objects. Therefore, we will learn how to render a list of items in React next. In order to prepare you for rendering lists in React, let's recap one of the most common data manipulation methods: the [array's built-in map() method](https://mzl.la/3B3a7tf). It is used to iterate over each item of a list in order to return a new version of each item:

{title="Code Playground",lang="javascript"}
~~~~~~~
const numbers = [1, 2, 3, 4];

const squaredNumbers = numbers.map(function (number) {
  return number * number;
});

console.log(squaredNumbers);
// [1, 4, 9, 16]
~~~~~~~

The function that we pass to `map()` runs once for each number. A function that you pass to another function is called a [callback function](https://www.robinwieruch.de/javascript-callback-function/). Since it is only used in this one place, JavaScript developers usually write it in a shorter way, as an **arrow function**. The `function` keyword is gone, and there is an arrow between the parameter and the function's body instead:

{title="Code Playground",lang="javascript"}
~~~~~~~
const squaredNumbers = numbers.map((number) => {
  return number * number;
});
~~~~~~~

If the function does nothing other than return a value, it gets even shorter. You can remove the curly braces and the `return`, because an arrow function without curly braces returns the value after the arrow automatically:

{title="Code Playground",lang="javascript"}
~~~~~~~
const squaredNumbers = numbers.map((number) => number * number);
~~~~~~~

The version with curly braces has a **block body** and needs a `return`. The version without them has a **concise body** and comes with an **implicit return**. All three versions do the same, but we will use the last one from now on whenever we use `map()`. If the returned value doesn't fit on one line, which often happens with JSX, we put it in parentheses:

{title="Code Playground",lang="javascript"}
~~~~~~~
const squaredNumbers = numbers.map((number) => (
  number * number
));
~~~~~~~

Mind the difference between `(` and `{` after the arrow. The parentheses only group the returned value. The curly braces start a block body, so if you use them by accident and there is no `return`, the function returns nothing (read: `undefined`) for each item.

In React, the array's built-in `map()` method is used to transform a list of items into JSX by returning JSX for each item. In the following, we want to display a list of items (here: JavaScript objects) in React. First, we will define the array outside of the component at the top of the file:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
const list = [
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
~~~~~~~

The three dots at the end are not part of the code. From now on, I will use `...` as a placeholder for source code that didn't change and that isn't relevant for the code snippet. So just keep what you have in this place.

Each item in the list has a `title`, a `url`, an `author`, an identifier (`objectID`), `points` (which indicate the popularity of an item), and a count of comments (`num_comments`). The property names are chosen this way, because they resemble the real-world data that we are going to use later. They don't fit the desired [naming conventions](https://www.robinwieruch.de/javascript-naming-conventions/) for JavaScript though, for example because `num_comments` uses an underscore.

Next, try to render the `title` of each item yourself by using the array's `map()` method in JSX. Before you start, change the headline to "My Hacker Stories", which is the name of our application from now on. The `getTitle` function was only there for learning about JSX, so you can delete it. We will also put a horizontal line (read: `<hr />` tag) between the search and the list:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
const list = [ ... ];

function App() {
  return (
    <div>
# leanpub-start-insert
      <h1>My Hacker Stories</h1>
# leanpub-end-insert

      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />

# leanpub-start-insert
      <hr />

      <ul>
        {list.map((item) => (
          <li>{item.title}</li>
        ))}
      </ul>
# leanpub-end-insert
    </div>
  );
}

export default App;
~~~~~~~

This time, we don't map from one JavaScript value to another, but return JSX for each item of the list. Actually, rendering a list of items in React was one of my personal JSX "Aha"-moments. Without any made-up templating syntax, it's possible to use JavaScript to map from an array of JavaScript objects to a list of HTML elements. That's what JSX is for the developer in the end: just JavaScript mixed with HTML. The following drawing shows what `map()` does with our list:

![](images/jsx-mapping.png)

React displays each item now. If your list stays empty instead, and there is no message anywhere, check whether you used `{` instead of `(` after the arrow.

But there is one important piece missing. If you check the *Console* tab in your browser's developer tools, you should see a message showing up there:

{title="Browser Console",lang="text"}
~~~~~~~
Each child in a list should have a unique "key" prop.
~~~~~~~

React wants every element in a list to have a `key` assigned to it. The `key` should be a stable identifier. Fortunately, our items come with such an identifier (here: `objectID`):

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  return (
    <div>
      ...

      <ul>
        {list.map((item) => (
# leanpub-start-insert
          <li key={item.objectID}>{item.title}</li>
# leanpub-end-insert
        ))}
      </ul>
    </div>
  );
}
~~~~~~~

After reloading the page, the message should be gone. If it's still there, compare the spelling of `objectID` with the one in your list.

The `key` looks like an HTML attribute, but it's only there for React, so you will not find it in the browser's HTML. It's used for one specific reason: Whenever React has to re-render a list, it needs to know which item is which. With keys, React recognizes every item, even if its position in the list has changed. Without keys, React can only compare the items by their position. Take the following example where a new item gets added at the start of the list:

![](images/react-keys-performance.png)

Without keys, React changes every item in the list, even though there is only one new item. That's not only more work than necessary. It can also mix up the items, for example when there is an input field in each of them: What a user has typed into the field stays at its position, but now there is another item at this position.

Usually it's easy to find a key, because the data comes with an identifier for each item (e.g. an `id` property). However, sometimes you do not have an `id`, so you need to come up with another identifier (e.g. `title` if it does not change and if it's unique in the array). As a last resort, you can use the index of the item in the list too:

{title="Code Playground",lang="javascript"}
~~~~~~~
<ul>
  {list.map((item, index) => (
    <li key={index}>
      {/* only use an index as last resort */}
      {/* and by the way: that's how you do comments in JSX */}

      {item.title}
    </li>
  ))}
</ul>
~~~~~~~

Usually, using an index should be avoided though, because the index is nothing but the position of the item. So it removes the message from the console, but it [comes with the same bugs](https://www.robinwieruch.de/react-list-key/) whenever the order of the items changes (e.g. re-ordering, adding, or removing items). If the list never changes its order in any way, using the index is fine.

So far, we are only displaying the `title` of each item. Go ahead and render the item's `url`, `author`, `num_comments`, and `points` as well. In the special case of the `url`, use an HTML anchor element (read: `<a>` tag) that surrounds the `title`. Try it yourself! The following solution will show you how the book implements this to be prepared for the next sections:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  return (
    <div>
      ...

      <ul>
        {list.map((item) => (
# leanpub-start-insert
          <li key={item.objectID}>
            <span>
              <a href={item.url}>{item.title}</a>
            </span>
            <span>{item.author}</span>
            <span>{item.num_comments}</span>
            <span>{item.points}</span>
          </li>
# leanpub-end-insert
        ))}
      </ul>
    </div>
  );
}
~~~~~~~

Within the `map()` method, we have access to each object and its properties. The `url` property of each item is used as the `href` attribute for the anchor element. So JavaScript in JSX can not only be used to display values, but also to assign HTML attributes dynamically. In this case, there are no quotes around the curly braces.

If you check your browser now, the first item reads "ReactJordan Walke34". You did nothing wrong: JSX ignores the line breaks between the elements, so there is no space between the 3 comments and the 4 points. We will style the application later, but until then we need at least a gap between these values. So let's add our first bit of CSS to the empty *src/index.css* file:

{title="src/index.css",lang="css"}
~~~~~~~
# leanpub-start-insert
span {
  margin-right: 10px;
}
# leanpub-end-insert
~~~~~~~

Now the values are easier to read. The file gets imported in *src/main.jsx*, so you don't need to do anything else. That's all the CSS we need for now.

This section only scratches the surface of how powerful it is to mix JavaScript and HTML. However, using an array's `map()` method and assigning HTML attributes should give you a good first impression.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_lists).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_jsx...2026_lists) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_lists-ts).
* Read more about [the body of an arrow function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions#function_body).
* Extend the list with some more items to make the example more realistic. What happens if two items have the same `objectID`? At first, you only see a message in the console. But once the list changes, React may display an item twice.
* See for yourself why the index is not a good key:
  * Use the `index` as `key` and add an `<input type="text" />` to each list item. Type something into the input field next to "React".
  * Add a new item at the start of the `list` in your source code and save the file. Where is your text now?
  * Do the same again with the `objectID` as `key`. Afterward, undo all these changes.

### Interview Questions:

* Question: How do you render a list of items in JSX?
  * Answer: Use the array's `map()` method and return JSX for each item.
* Question: Why does every element in a list need a `key`?
  * Answer: So that React recognizes each item when the list changes, even if the item has another position than before.
* Question: Why should you avoid using the index as a `key`?
  * Answer: Because the index is only the position of an item. If the order of the items changes, React mixes them up.
* Question: What is the difference between `(item) => { ... }` and `(item) => ( ... )`?
  * Answer: The former has a block body and needs a return statement. The latter has a concise body and returns the value in the parentheses automatically.
