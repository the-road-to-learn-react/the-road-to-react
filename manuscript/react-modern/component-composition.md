## React Component Composition

In the last section, we passed the label as a prop to our InputWithLabel component, but React has another way to do this, which looks more like HTML. Essentially, a React application is a bunch of React components arranged in the shape of a tree. When you learned about using components as elements in JSX, you saw that they are used like any other HTML element. However, until now we have only used them as self-closing tags (e.g. `<InputWithLabel />`). What if a React element could have an opening and a closing tag, with something in between, just like an HTML element?

Let's try it with our label. Instead of passing the text with the `label` prop, we want to put it between the tags of the InputWithLabel component. Remove the `label` prop and replace the self-closing tag with an opening and a closing tag:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <InputWithLabel
        id="search"
        value={searchTerm}
        onInputChange={handleSearch}
# leanpub-start-insert
      >
        Search:
      </InputWithLabel>
# leanpub-end-insert

      ...
    </div>
  );
}
~~~~~~~

The label disappears from the page when you save the file, and there is no error message. That's because the InputWithLabel component doesn't do anything with the text between its tags yet. React passes everything that's between the tags as a prop called `children` to the component. So let's replace the `label` prop with **React's children prop** in the InputWithLabel component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
# leanpub-start-insert
  children,
# leanpub-end-insert
}) {
  return (
    <>
# leanpub-start-insert
      <label htmlFor={id}>{children}</label>
# leanpub-end-insert
      &nbsp;
      <input
        id={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

The label is back, this time with its colon. Now the InputWithLabel element behaves like a native HTML element: The component can access everything that's passed between its tags as `children` and render it.

For a text, a `label` prop does the job too. But sometimes you want to have more freedom from the outside regarding what is rendered on the inside of a component. For example, the App component can decide now that the label should be displayed in bold, without any change to the InputWithLabel component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <InputWithLabel
        id="search"
        value={searchTerm}
        onInputChange={handleSearch}
      >
# leanpub-start-insert
        <strong>Search:</strong>
# leanpub-end-insert
      </InputWithLabel>

      ...
    </div>
  );
}
~~~~~~~

This is called **component composition**, and it's one of React's more powerful features. With the `children` prop, we can compose React components into each other. We've used it with a string and with a string wrapped in an HTML `<strong>` element, but it doesn't end here. You can put several elements between the tags, and other React components as well, which you should definitely explore as an exercise. And if a component has more than one place that should be filled from the outside, you can pass JSX with any other prop too (e.g. `label={<strong>Search:</strong>}`).

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_component-composition).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_reusable-components...2026_component-composition) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_component-composition-ts).
* Write a Section component which has a `title` and `children` as props. It should render the title in an `<h2>` element with the children below it. Then use it in the App component with the title "Stories" and put the List component between its tags. Undo your changes afterward.
* Read more about [component composition in React](https://www.robinwieruch.de/react-component-composition/). You can stop when you reach the section "React Component Composition by Example", because it uses forms, which we will get to know later.

### Interview Questions:

* Question: What is the `children` prop in React?
  * Answer: It contains everything that's placed between the opening and closing tag of a component, for example a text, HTML elements, or other React components.
* Question: What happens if you put something between the tags of a component which doesn't use the `children` prop?
  * Answer: It isn't rendered, and there is no error message.
* Question: When would you use `children` instead of a prop like `label`?
  * Answer: When the parent component should decide what is rendered on the inside, for example a text in an HTML element instead of just a text.
