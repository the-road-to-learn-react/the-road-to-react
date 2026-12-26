## Reverse Sort

**Task:** The sort feature works, but each button sorts the list in only one direction. Implement a reverse sort: When a user clicks the same button a second time, the order of the list should be reversed. With another click, it should be the normal order again.

**Optional Hints:**

* Consider that the reverse sort could be just another value (e.g. `isReverse`) next to the `sortKey` in the sort state.
* Set the new state in the `handleSort` handler based on the previous sort.
* Use `isReverse` to decide whether to reverse the sorted list. JavaScript arrays have a built-in method for it.

Let's get to the task. The normal order is the one that we have implemented in the previous section: The titles and authors start with A, while the comments and points start with the highest number. Now we need to track whether this order is reversed as well. Since the key and the direction belong together, we turn the sort state from a string into an object.

This means that we have to change three places: the initial state, the state updater function in the handler, and the line which picks the sort function from the dictionary. Change all of them before you save the file. Otherwise the page is blank in between, because an object is not one of the keys in our dictionary (`sortFunction is not a function`):

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
# leanpub-start-insert
  const [sort, setSort] = useState({
    sortKey: 'NONE',
    isReverse: false,
  });
# leanpub-end-insert

  const handleSort = (sortKey) => {
# leanpub-start-insert
    setSort({ sortKey: sortKey, isReverse: false });
# leanpub-end-insert
  };

# leanpub-start-insert
  const sortFunction = SORTS[sort.sortKey];
# leanpub-end-insert
  const sortedList = sortFunction(list);

  return (
    ...
  );
}
~~~~~~~

The application still behaves the same, because `isReverse` is always `false`. Next, the handler has to find out whether the sort should be reversed. That's the case if the incoming `sortKey` is the same as the one in the state, but only if the list isn't already reversed:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  ...

  const handleSort = (sortKey) => {
# leanpub-start-insert
    const isReverse = sort.sortKey === sortKey && !sort.isReverse;

    setSort({ sortKey, isReverse });
# leanpub-end-insert
  };

  ...
}
~~~~~~~

There is a lot going on in the first line, so let's go through a few clicks:

* You click "Title" for the first time: The key in the state is still `'NONE'`, so `isReverse` is `false`.
* You click "Title" again: The keys are the same, and the list isn't reversed yet, so `isReverse` is `true`.
* You click "Title" a third time: The keys are the same, but the list is already reversed, so `isReverse` is `false` again.
* You click "Points": The keys are different, so `isReverse` is `false`. A new column always starts with its normal order.

You may have noticed that the object for the state updater function became shorter too. If the name of a property is the same as the name of the variable, you can omit the value and just write the name once. This is called a [shorthand property](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#property_definitions):

{title="Code Playground",lang="javascript"}
~~~~~~~
const firstName = 'Robin';

const user = {
  firstName: firstName,
};

const sameUser = {
  firstName,
};

console.log(sameUser);
// { firstName: "Robin" }
~~~~~~~

When you click a button in the browser twice, the state is reversed, but the list isn't yet. So lastly, we apply the sort function from the dictionary with or without the array's built-in `toReversed()` method, depending on the `isReverse` value:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  ...

  const sortFunction = SORTS[sort.sortKey];
# leanpub-start-insert
  const sortedList = sort.isReverse
    ? sortFunction(list).toReversed()
    : sortFunction(list);
# leanpub-end-insert

  return (
    ...
  );
}
~~~~~~~

Like `toSorted()`, the `toReversed()` method returns a new array. There is also an older `reverse()` method, which changes the original array.

The reverse sort is now operational, so you have a fully sortable list! Click each button twice and check the first story in the list. For example, "Points" starts with the most popular story, and with the second click it starts with the least popular one.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_reverse-sort).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_sorting...2026_reverse-sort) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_reverse-sort-ts).
* Remove `sort.sortKey === sortKey &&` from the handler, reload the page, and click "Points". What's wrong with the order, and why? Undo your change afterward.
* Sort the list by "Title" and search for other stories afterward. Why is the sort gone? What would be different if the sort state was in the App component?
* Give the user feedback about the active sort and its direction, for example with an arrow next to the text of the active button.

### Interview Questions:

* Question: Why is the sort state one object and not two states?
  * Answer: Because the key and the direction belong together. They always change at the same time, with a click on one of the buttons.
* Question: When does a click on a button reverse the order?
  * Answer: When the list is already sorted by the same key and isn't reversed yet.
* Question: What does `{ sortKey, isReverse }` mean?
  * Answer: It's the short version of `{ sortKey: sortKey, isReverse: isReverse }`. You can use it if the property and the variable have the same name.
