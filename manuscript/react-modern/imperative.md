## Imperative React

So far, we have described all our components with JSX and left the rest to React. That's because React is inherently **declarative**. This means that you describe *what* you want to see, and React takes care of *how* to get there. When you implement JSX, you tell React what elements you want to see, not how to create these elements. When you implement a hook for state, you tell React what you want to manage as a stateful value and not how to manage it. And when you implement an event handler, you do not have to add a listener to an element yourself. The opposite is called **imperative**: You give instructions step by step, the way you would do it without React. Compare both ways for a button:

{title="Code Playground",lang="javascript"}
~~~~~~~
// imperative JavaScript
const element = document.querySelector('button');

element.addEventListener('click', () => {
  // do something
});

// declarative React
function App() {
  const handleClick = () => {
    // do something
  };

  return (
    <button type="button" onClick={handleClick}>
      Click
    </button>
  );
}
~~~~~~~

However, there are cases when not everything can be declarative. Sometimes you need the rendered HTML element itself, because you want to read something from it or tell it to do something. Most often this happens as a side-effect, in cases such as these:

* read/write access to elements via the DOM API (read: the browser's functions for working with rendered HTML elements):
  * measuring (read) an element's width or height
  * setting (write) an input field's focus
* implementation of more complex animations
* integration of third-party libraries which want to work with an element:
  * [D3](https://d3js.org) is a popular imperative chart library

We'll walk through only a small example: When the application starts, the input field should have the focus, so that a user can type right away. Let's do it the declarative way first by setting the input field's `autoFocus` attribute. It's a shorthand for `autoFocus={true}`, which works for every attribute and prop that is set to `true`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }) {
  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
      <input
        id={id}
        type={type}
        value={value}
# leanpub-start-insert
        autoFocus
# leanpub-end-insert
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

Reload the page and start to type. It works, but now *every* InputWithLabel component wants to have the focus. If the App component rendered two of them, the last one would get it. Since we have a reusable component here, the App component should decide which input field gets the focus. So we pass a dedicated prop, again with the shorthand for `isFocused={true}`:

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
# leanpub-start-insert
        isFocused
# leanpub-end-insert
        onInputChange={handleSearch}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      ...
    </div>
  );
}
~~~~~~~

Within the InputWithLabel component, use the new prop for the input field's `autoFocus` attribute:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
# leanpub-start-insert
  isFocused,
# leanpub-end-insert
  children,
}) {
  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
      <input
        id={id}
        type={type}
        value={value}
# leanpub-start-insert
        autoFocus={isFocused}
# leanpub-end-insert
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

To be honest, we could stop here. The feature works, there is nothing wrong with the code, and the declarative way is the recommended one, so in a real project you would leave it like this. However, `autoFocus` can only set the focus when the input field shows up for the first time. For everything beyond that, you need the element itself. So we will take this small feature as an exercise and implement it a second time in an imperative way. Then you will know the tool when you need it.

What we need is a way to get hold of the input element. In React, this is called a **ref** (read: reference). Import `useRef` from React, create a ref, and pass it to the input field. The `autoFocus` attribute gets removed, which means that the input field has no focus until we are done:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useRef, useState } from 'react';
# leanpub-end-insert

...

function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
  isFocused,
  children,
}) {
# leanpub-start-insert
  // A
  const inputRef = useRef(null);
# leanpub-end-insert

  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
# leanpub-start-insert
      {/* B */}
# leanpub-end-insert
      <input
# leanpub-start-insert
        ref={inputRef}
# leanpub-end-insert
        id={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

Now we have access to the input element. The second step is to tell the element that it should have the focus once it has been rendered:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }) {
  const inputRef = useRef(null);

# leanpub-start-insert
  // C
  useEffect(() => {
    if (isFocused && inputRef.current) {
      // D
      inputRef.current.focus();
    }
  }, [isFocused]);
# leanpub-end-insert

  return (
    ...
  );
}
~~~~~~~

The comments are only there for the explanation, so you don't need them in your code. Let's go through the steps one by one:

* (A) First, create a ref with **React's useRef Hook**. It returns an object with one property called `current`. At the beginning, `current` is `null`, because this is the initial value that we pass to the hook, and there is no input element yet.
* (B) Second, pass the ref to the `ref` attribute of the input field. When React renders the input field, it puts the element into the `current` property for us.
* (C) Third, use React's useEffect Hook. We already know that React renders first and runs the effect afterward, so when our function runs, the element is there. The ref is neither props nor state, so it doesn't have to be in the dependency array.
* (D) And fourth, call the element's `focus()` method, but only if the `isFocused` prop is set. We also check whether there is an element in `current`, because it would be `null` if the input field wasn't rendered.

Reload the page again, and the input field should have the focus as before. If it doesn't, check whether you passed the ref to the input field. Without it, `current` stays `null`, and because of our check there is no error message.

A ref keeps its value between renderings, like state does. However, if you change its `current` property, the component does *not* re-render. That's why everything that you want to display belongs in state and not in a ref.

That's the whole example of how to move from declarative to imperative programming in React. If there is a declarative way, like the `autoFocus` attribute here, use it. If there isn't one, you know now how to get to the element. We keep the version with the ref for the rest of the book, so that you always have an example at hand.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_imperative).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_component-composition...2026_imperative) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_imperative-ts).
* Add a button with the text "Focus" to the InputWithLabel component. When a user clicks it, the input field should get the focus. Could you do this with the `autoFocus` attribute? Undo your changes afterward.
* Read more about [refs in React](https://www.robinwieruch.de/react-ref/). You can stop when you reach the section about callback refs.
* Optional: Read more about [manipulating the DOM with refs](https://react.dev/learn/manipulating-the-dom-with-refs).
* Optional: Read more about [how declarative code compares to imperative code](https://react.dev/learn/reacting-to-input-with-state).

### Interview Questions:

* Question: What is the difference between declarative and imperative programming?
  * Answer: With declarative code, you describe what you want to see. With imperative code, you give instructions step by step on how to get there.
* Question: How do you get access to an HTML element in React?
  * Answer: Create a ref with the `useRef` hook and pass it to the element's `ref` attribute. Once the element is rendered, it's available in the ref's `current` property.
* Question: What is the difference between a ref and state?
  * Answer: Both keep their value between renderings, but only updating the state re-renders the component.
* Question: Why do we set the focus in an effect and not directly in the component function?
  * Answer: The input element doesn't exist yet when the component function runs for the first time. The effect runs after React has rendered the element.
