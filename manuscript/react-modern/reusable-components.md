## Reusable React Component

Have a closer look at the Search component: Every implementation detail is tied to the search feature. However, internally the component is only a label and an input field, so why should it be tied so strictly to one feature? This makes the component less reusable for the rest of the application. In this case, the Search component cannot be used for tasks that have nothing to do with searching.

In addition, the Search component risks introducing bugs. If two of these Search components were rendered on the same page, both input fields would have the same `id`. A click on the second label would focus the first input field, because the browser takes the first element with a matching `id`. Let's fix these issues by making the Search component reusable.

Since the Search component doesn't have any actual "search" functionality, it takes little effort to make it reusable. We pass the `id` and the `label` as props to the component, rename the props for the value and the callback handler to something more generic (`search` becomes `value`, `onSearch` becomes `onInputChange`), and rename the component itself from `Search` to `InputWithLabel`. Change all of it before you save the file, because the App component and the renamed component have to match:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

# leanpub-start-insert
      <InputWithLabel
        id="search"
        label="Search"
        value={searchTerm}
        onInputChange={handleSearch}
      />
# leanpub-end-insert

      <hr />

      <List list={searchedStories} />
    </div>
  );
}

# leanpub-start-insert
function InputWithLabel({ id, label, value, onInputChange }) {
# leanpub-end-insert
  return (
    <>
# leanpub-start-insert
      <label htmlFor={id}>{label}</label>
      &nbsp;
# leanpub-end-insert
      <input
# leanpub-start-insert
        id={id}
# leanpub-end-insert
        type="text"
# leanpub-start-insert
        value={value}
        onChange={onInputChange}
# leanpub-end-insert
      />
    </>
  );
}
~~~~~~~

There are two small changes to the label. Before, the text "Search: " had a space at the end which separated it from the input field. Now the text comes from the outside, so we use `&nbsp;` for it, which is just HTML for a space. The colon is gone too, but we will get it back in the next section.

The component is reusable now, but only for an input field with a text. If we want to support numbers (`number`) or phone numbers (`tel`) too, the `type` attribute of the input field needs to be accessible from the outside as well:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function InputWithLabel({
  id,
  label,
  value,
  type = 'text',
  onInputChange,
}) {
# leanpub-end-insert
  return (
    <>
      <label htmlFor={id}>{label}</label>
      &nbsp;
      <input
        id={id}
# leanpub-start-insert
        type={type}
# leanpub-end-insert
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

Because we don't pass a `type` prop from the App component to the InputWithLabel component, the [default parameter](https://mzl.la/3aUefkN) from the function signature (here: `type = 'text'`) takes over. So every time the InputWithLabel component is used without a `type` prop, the type will be `'text'`.

With just a few changes, we turned a specialized Search component into a more reusable InputWithLabel component. We generalized the names of the internal implementation details and gave the new component more props, so that it gets all the necessary information from the outside. We aren't using the component elsewhere yet, but it's ready for it if we do.

It's always a trade-off between generalization and specialization of components. In this case, we turned a specialized component into a generalized component. While a generalized component has a better chance of getting reused in the application, a specialized component is often easier to understand, because it only deals with one specific use case. We did it here to learn about it. In a real project, it's fine to keep a component specialized until you actually need it a second time.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_reusable-components).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_fragments...2026_reusable-components) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_reusable-components-ts).
* Use the InputWithLabel component a second time in the App component, with a different `id` and `label`, with `type="number"`, and with its own state and handler. Click on both labels to see whether they focus the right input field. Undo your changes afterward.
* Before, we used the text "Search:" with a colon. How would you bring it back? Would you pass it with `label="Search:"` as a prop to the InputWithLabel component, or would you hardcode it with `<label htmlFor={id}>{label}:</label>` in the InputWithLabel component? We will see another way in the next section.
* Read more about [reusable React components](https://www.robinwieruch.de/react-reusable-components/) and create some of these components yourself:
  * [Button in React](https://www.robinwieruch.de/react-button/), [Radio Button in React](https://www.robinwieruch.de/react-radio-button/), [Checkbox in React](https://www.robinwieruch.de/react-checkbox/), [Dropdown in React](https://www.robinwieruch.de/react-dropdown/)

### Interview Questions:

* Question: How do you make a specialized component reusable?
  * Answer: Pass everything that's specific to one use case as props from the outside, and give the component and its props generic names.
* Question: Why shouldn't a reusable input component have a fixed `id`?
  * Answer: If the component is rendered twice, both input fields have the same `id`. A click on the second label then focuses the first input field.
* Question: How do you give a prop a default value?
  * Answer: With a default parameter in the function signature, for example `type = 'text'`. It's used if the parent component doesn't pass this prop.
* Question: Should every component be reusable?
  * Answer: No, many components are only used once. A specialized component is often easier to understand, and you can still generalize it when you need it a second time.
