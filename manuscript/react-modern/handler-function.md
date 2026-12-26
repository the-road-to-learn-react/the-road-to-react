## Handler Function in JSX

We have learned a lot about React components, but there are no interactions yet. If you develop an application with React, there will come a time when you have to implement a user interaction. The best place to get started in our project is the Search component, which already comes with an input field element.

In native HTML, we can [add event handlers](https://mzl.la/2ZbTcYZ) to an element by calling its `addEventListener()` method in JavaScript. In React, we don't have to get hold of the element first, because we can add handlers right where the element is: in JSX.

Between the Search component's function signature and its return statement (the same place where we declared the `stories` in the App component), we can define a function for the change event of the input field. In React, this function is called an **(event) handler**. We'll use an arrow function for it, as for all the other functions that we will define inside of a component. Afterward, the function can be passed to the `onChange` attribute (JSX named attribute) of the HTML input field:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function Search() {
# leanpub-start-insert
  const handleChange = (event) => {
    // synthetic event
    console.log(event);
    // value of target (here: input HTML element)
    console.log(event.target.value);
  };
# leanpub-end-insert

  return (
    <div>
      <label htmlFor="search">Search: </label>
# leanpub-start-insert
      <input id="search" type="text" onChange={handleChange} />
# leanpub-end-insert
    </div>
  );
}
~~~~~~~

Open your application in the browser, open the *Console* tab in the browser's developer tools, and type into the input field. For every letter, you will see two logs. The first one is a JavaScript object which is called a **synthetic event**. The second one is the current value of the input field. If you have worked with the change event in native HTML before, this may surprise you, because there it only occurs once you leave the input field. In React, it occurs every time the value changes.

React's synthetic event is essentially a wrapper around the [browser's native event](https://mzl.la/30Dk8kt) which makes sure that the event works the same way in every browser. You can use it like a native event, for example to [prevent the native browser behavior](https://www.robinwieruch.de/react-preventdefault/). In native HTML, submitting a form triggers a page refresh. However, in React this page refresh should be prevented, because the developer should take care of what happens next. We will get to it once we have a form in our application. Anyway, if you happen to need access to the native HTML event, you can do so by using `event.nativeEvent`, but after several years of React development, I have never run into this case myself.

So this is how we pass handler functions to HTML elements in JSX to react to user interactions. Always pass the function itself, not the return value of the function. The only exception is a function whose return value is a function again. Knowing this is important, because it's a well-known source of bugs in a React beginner's application:

{title="Code Playground",lang="javascript"}
~~~~~~~
// if handleChange is a function
// which does not return a function
// don't do this
<input onChange={handleChange()} />

// do this instead
<input onChange={handleChange} />
~~~~~~~

Try the wrong version yourself. The parentheses call the function while the component renders, and not when a user types into the input field. At this point there is no event yet, so you will see a blank page, and the console says `Cannot read properties of undefined (reading 'target')`. Remove the parentheses again, and the application works as before.

As you can see, HTML and JavaScript work well together in JSX. JavaScript in HTML can display JavaScript variables (e.g. `title` string in `<span>{title}</span>`), can pass JavaScript primitives to HTML attributes (e.g. `url` string to `<a href={url}>` HTML element), and can pass functions to an HTML element's attributes for handling user interactions (e.g. `handleChange` function to `<input onChange={handleChange} />`). When developing React applications, mixing HTML and JavaScript in JSX will become your bread and butter.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_handler-function).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_props...2026_handler-function) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_handler-function-ts).
* Read more about [React's event handler](https://www.robinwieruch.de/react-event-handler/). You can stop when the article starts to use `useState`, because we will learn about it in the next section.
* In addition to the `onChange` attribute, add an `onBlur` attribute with its own event handler to your input field. Verify in the browser's developer tools that it logs something when you leave the input field. Remove it afterward.
* Optional: Read more about [what happens if the elements around an element have an event handler too](https://react.dev/learn/responding-to-events#event-propagation).

### Interview Questions:

* Question: What is an event handler?
  * Answer: A function that runs when an event occurs, for example when a user types into an input field. In JSX, you pass it to an attribute like `onChange`.
* Question: How do you get the text that a user has typed into an input field?
  * Answer: The event handler receives the event as an argument, and `event.target.value` is the current value of the input field.
* Question: What is wrong with `<input onChange={handleChange()} />`?
  * Answer: The parentheses call the function when the component renders, and only its return value is passed to `onChange`. You have to pass the function itself: `<input onChange={handleChange} />`.
* Question: What is a synthetic event?
  * Answer: React's wrapper around the browser's native event. It works the same way in every browser.
