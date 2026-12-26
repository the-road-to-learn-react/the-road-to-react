# Real-World Features in React

We've covered the fundamentals of React, so it's time to use them for a few real-world features. Each of the following sections comes with a task. Try to tackle the task without the *optional hints* first, but be aware that this is going to be challenging on your first attempt. If you need help, use the *optional hints* or follow the instructions from the section. The sections build on each other. So if your own solution looks different from the one in the book, that's great, but continue with the book's version in the next section.

## Sorting

**Task:** Working with a list of items often includes interactions that make the data more approachable for users. So far, the stories are listed in the order in which the API returns them. To make them easier to explore, users should be able to sort the list by title, author, comments, and points. Sorting in only one direction is fine, because sorting in the other direction will be part of the next task.

**Optional Hints:**

* Render a header above the stories with an HTML button for each property (`title`, `author`, `num_comments`, `points`).
* Introduce a new sort state in the App or List component. It only has to remember by which property the list should be sorted, so a string is enough.
* Use the sort state to sort the `list` before it gets rendered.
* Be careful with the array's built-in `sort()` method, because it changes the original array. The `toSorted()` method returns a new array instead.

The following drawing shows what we want to achieve. The buttons are in the first row, and a click on one of them changes the order of the stories below:

![](images/sort.png)

Okay, let's tackle this task! We will treat the list of data like a table. Each row represents an item of the list, and each column represents one property of the item. A header should tell the user what's in each column:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  return (
    <ul>
# leanpub-start-insert
      <li>
        <span>Title</span>
        <span>Author</span>
        <span>Comments</span>
        <span>Points</span>
        <span>Actions</span>
      </li>
# leanpub-end-insert

      {list.map((item) => (
        ...
      ))}
    </ul>
  );
}
~~~~~~~

The headers don't line up with the columns yet. That's a task for CSS, and we will get to it when we style the application.

Next, the List component needs a sort state. We could also put it into the App component, but only the List component is interested in it, so that's where it belongs. The state starts with `'NONE'`, which means that the stories are displayed in the order in which they come from the API. In addition, there is a new handler which sets the sort state to another key:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
# leanpub-start-insert
  const [sort, setSort] = useState('NONE');

  const handleSort = (sortKey) => {
    setSort(sortKey);
  };
# leanpub-end-insert

  return (
    ...
  );
}
~~~~~~~

In the header, buttons take the place of the text for each column that can be sorted. We use inline handlers here to sneak in the key. For example, when a user clicks the "Title" button, `'TITLE'` becomes the new sort state:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  ...

  return (
    <ul>
      <li>
# leanpub-start-insert
        <span>
          <button type="button" onClick={() => handleSort('TITLE')}>
            Title
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('AUTHOR')}>
            Author
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('COMMENT')}>
            Comments
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('POINT')}>
            Points
          </button>
        </span>
# leanpub-end-insert
        <span>Actions</span>
      </li>

      ...
    </ul>
  );
}
~~~~~~~

If your page is blank now, and there is a message about `Too many re-renders` in the console of the browser's developer tools, check your inline handlers. With `onClick={handleSort('TITLE')}`, the handler is called while the List component renders. It sets the state, which renders the component again, which calls the handler again, and so on.

The state management for the new feature is implemented, but nothing happens yet when we click one of the buttons, because we don't use the sort state to sort the actual `list`. Before we do this, let's have a look at how sorting works in JavaScript. The [array's built-in toSorted() method](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted) returns a new array with the sorted items:

{title="Code Playground",lang="javascript"}
~~~~~~~
const points = [20, 100, 5];

console.log(points.toSorted((a, b) => a - b));
// [5, 20, 100]
console.log(points.toSorted((a, b) => b - a));
// [100, 20, 5]
~~~~~~~

The function that we pass to `toSorted()` compares two items, here called `a` and `b`. If it returns a negative number, `a` comes first. If it returns a positive number, `b` comes first. So for numbers, a simple subtraction is all we need. With `a - b` the lowest number comes first, and with `b - a` the highest one.

We cannot subtract strings from each other. Fortunately, every string has a `localeCompare()` method, which returns a negative or a positive number for us:

{title="Code Playground",lang="javascript"}
~~~~~~~
const titles = ['banana', 'Cherry', 'apple'];

console.log(titles.toSorted((a, b) => a.localeCompare(b)));
// ["apple", "banana", "Cherry"]
console.log(titles.toSorted());
// ["Cherry", "apple", "banana"]
console.log(titles);
// ["banana", "Cherry", "apple"]
~~~~~~~

The second log shows what happens without such a function: All titles with a capital letter come first. That's not what a user expects from a sorted list. And the last log shows that the original array is still the same. This is important for us, because the `list` comes from the state of the App component, and we should never change state directly. The older `sort()` method works the same way as `toSorted()`, but it changes the original array.

With this knowledge, we can create a JavaScript object (also called **dictionary** in this case) which maps each key to a function that sorts a list. Sorting by `'NONE'` returns the list as it is, sorting by `'TITLE'` returns a new list which is sorted by the `title` property, and so on. For the comments and the points, the highest number should come first, because that's what users are most likely interested in. The dictionary doesn't need anything from the List component, so we define it outside, right above the component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
const SORTS = {
  NONE: (list) => list,
  TITLE: (list) =>
    list.toSorted((a, b) => a.title.localeCompare(b.title)),
  AUTHOR: (list) =>
    list.toSorted((a, b) => a.author.localeCompare(b.author)),
  COMMENT: (list) =>
    list.toSorted((a, b) => b.num_comments - a.num_comments),
  POINT: (list) => list.toSorted((a, b) => b.points - a.points),
};
# leanpub-end-insert

function List({ list, onRemoveItem }) {
  ...
}
~~~~~~~

Now we have the `sort` state with one of the keys and all the possible sort functions (`SORTS`) at our disposal. So we can pick the right function and sort the list with it. Afterward, we use `map()` on the `sortedList` instead of the `list`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  const [sort, setSort] = useState('NONE');

  const handleSort = (sortKey) => {
    setSort(sortKey);
  };

# leanpub-start-insert
  const sortFunction = SORTS[sort];
  const sortedList = sortFunction(list);
# leanpub-end-insert

  return (
    <ul>
      ...

# leanpub-start-insert
      {sortedList.map((item) => (
# leanpub-end-insert
        <Item
          key={item.objectID}
          item={item}
          onRemoveItem={onRemoveItem}
        />
      ))}
    </ul>
  );
}
~~~~~~~

There may be one thing you haven't seen before: You can access the property of an object with square brackets too. `SORTS['TITLE']` is the same as `SORTS.TITLE`, but with the brackets, the name of the property can come from a variable (here: `sort`). What we get back is a function, so we can call it with the `list`.

Try it in the browser and start with the "Title" button. If you start with "Points" instead, it may look as if nothing happens. The API already returns the popular stories first, so the list is most likely sorted by points from the beginning.

If the application disappears after you have clicked one of the buttons, have a look at the console again. The message `sortFunction is not a function` tells you that there is no function in `SORTS` for the key. For example, that's the case if the button passes `'POINTS'`, but the dictionary only knows `POINT`. Compare the spelling of the keys in both places.

That's it for sorting, so here is a short recap: First, we rendered a header with a button for each property. Then, we gave each button a handler which stores its key in the sort state. And finally, we used this key to pick a sort function from the dictionary, and applied the function to the list before rendering the items. Note that we don't store the sorted list in a state, because we can compute it from the `list` and the `sort` state with every rendering, the same way as we filtered the stories in the beginning.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_sorting).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_forms-actions...2026_sorting) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_sorting-ts).
* Add a button to the header which brings back the original order. Which key do you need for it?
  * Afterward, replace every `toSorted()` with `sort()`. Why does your new button not work anymore? Undo your changes afterward.
* Show the user which sort is active, for example by wrapping the text of the active button in a `<strong>` element.
* Read more about [computed properties in React](https://www.robinwieruch.de/react-computed-properties/), which explains why we store the sort and not the sorted list. You can stop when the article gets to `useMemo`, because we will learn about it later.

### Interview Questions:

* Question: What is the difference between the array's `sort()` and `toSorted()` methods?
  * Answer: The former changes the original array, the latter returns a new array. In React, you should not change an array that comes from props or state.
* Question: How do you sort a list of objects by a number, and how by a string?
  * Answer: Pass a function to `toSorted()` which compares two items. For numbers, subtract one from the other. For strings, use the `localeCompare()` method.
* Question: Why is the sort state in the List component and not in the App component?
  * Answer: Only the List component uses it. State should be as close as possible to the components which are interested in it.
* Question: Why don't we store the sorted list as state?
  * Answer: Because it can be computed from the list and the sort state with every rendering.
