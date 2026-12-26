## React Asynchronous Data

We have two interactions in our application: searching the list and removing items from the list. The first one only hides stories for a moment, because they come back when you change the search term. The second one really removes a story from the state. However, the list we are dealing with is still just sample data. What about preparing our application to deal with real data instead?

Usually, the data of a React application comes from a remote server. It takes some time until it arrives, whereas our `stories` are there from the beginning. In this section, we will simulate this delay with our sample data. Later, we will replace the sample data with real data from a remote API (read: a way to ask a server for data).

JavaScript doesn't stop and wait for something that takes time. It starts the task, continues with the next line, and comes back once the task is done. This is called **asynchronous**. The tool for it is a **promise**: an object that stands for a value which will arrive later. If you haven't worked with promises before, take your time for the following example, because all the next sections build on it. You can copy it into the *Console* tab of your browser's developer tools and press enter. The first time, the browser may ask you to allow pasting:

{title="Code Playground",lang="javascript"}
~~~~~~~
const promise = new Promise((resolve) => {
  setTimeout(() => resolve('Hello'), 2000);
});

promise.then((result) => {
  console.log(result);
});

console.log('I am first');

// I am first
// (two seconds later) Hello
~~~~~~~

There are two sides to a promise. The first part creates it: We pass a function to `new Promise()`. JavaScript runs this function right away and hands it one argument called `resolve`. This is a function too, and we call it with the value as soon as we have it. Here this happens after two seconds, because `setTimeout()` calls a function after the given number of milliseconds. We say that the promise **resolves** then.

The second part uses the promise: The `then()` method takes a function which runs once the promise has resolved, and this function receives the value. That's why "I am first" comes first, even though it's the last line of the code. Everything that needs the value has to happen in the function that we pass to `then()`.

Now let's use a promise in our application. Below the `initialStories`, add a function which returns a promise. For now, it resolves with our stories right away, without any delay:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
const initialStories = [ ... ];

# leanpub-start-insert
function getAsyncStories() {
  return new Promise((resolve) =>
    resolve({ data: { stories: initialStories } })
  );
}
# leanpub-end-insert
~~~~~~~

You may be wondering why the stories are wrapped in two objects. A remote API usually doesn't answer with just a list, but with an object that has the list somewhere in it. So we do the same with our sample data.

In the App component, use an empty array instead of the `initialStories` as the initial state, because there are no stories at the beginning anymore. Then get the stories from the promise in a new `useEffect` hook, because requesting data is a side-effect:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const [stories, setStories] = useState([]);

  useEffect(() => {
    getAsyncStories().then((result) => {
      setStories(result.data.stories);
    });
  }, []);
# leanpub-end-insert

  ...
}
~~~~~~~

The `getAsyncStories` function gives us the promise and not the stories, so we need `then()` to get to them. Due to the empty dependency array, the effect only runs after the initial rendering. Just a reminder: While you are developing, Strict Mode runs it a second time. In our case, it sets the same stories twice, which doesn't do any harm.

Even though the data arrives asynchronously now, you will not see a difference when you reload the page, because it's there almost immediately. Let's change this with a more realistic delay, because every request to a remote API takes some time. As in the first example, resolve the promise after two seconds:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function getAsyncStories() {
  return new Promise((resolve) =>
# leanpub-start-insert
    setTimeout(
      () => resolve({ data: { stories: initialStories } }),
      2000
    )
# leanpub-end-insert
  );
}
~~~~~~~

Don't forget the arrow function around `resolve()`. It's the same mistake as with `onChange={handleChange()}`: Without the arrow function, you call `resolve()` yourself right away, and the stories show up without any delay.

Reload the page, and you should see an empty list for two seconds. Afterward, the "React" story shows up. The "Redux" story is there too, but our search term is still "React", so it's filtered out until you clear the input field. The following drawing shows what happens step by step:

![](images/first-render-without-data.png)

When the App component renders for the first time (1), the `stories` are an empty array, so there is nothing to display in the list. After this initial rendering, the effect runs and requests the stories (2). Two seconds later, the promise resolves and we set the stories as state (3). As always, new state leads to a re-rendering, and this time there is something to display (4).

Keep the last line of the drawing in mind, because it's true for all data that arrives later: The initial rendering has to work without it. That's why we start with an empty array. If you left out the initial state with `useState()`, you would see a blank page and `Cannot read properties of undefined (reading 'filter')` in the console, because the App component filters the stories with every rendering.

This section was only the first stepping stone to asynchronous data in React. Instead of having the data there from the beginning, we get it from a promise. It's still sample data, but our application doesn't know the difference. We will replace it with real data soon.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_asynchronous-data).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_inline-handler...2026_asynchronous-data) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_asynchronous-data-ts).
* Reload the page and clear the input field before the two seconds are over. Which stories do you expect to see afterward, and why?
* Add a `console.log(getAsyncStories())` to the effect. What do you see in the console instead of the stories? Remove it afterward.
* Read more about [using promises in JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises). The sections "Chaining" and "Error handling" are enough for now.
* Read more about [faking a remote API with JavaScript](https://www.robinwieruch.de/javascript-fake-api/). You can stop when you reach the section "JavaScript Fake REST API". The article shows two ways of using a promise. We will learn about the second one, `async` and `await`, in a later section.

### Interview Questions:

* Question: What is a promise in JavaScript?
  * Answer: An object that stands for a value which will arrive later, for example data from a remote API.
* Question: How do you get the value out of a promise?
  * Answer: Pass a function to its `then()` method. The function runs once the promise has resolved and receives the value.
* Question: Why does the App component render at least twice when the stories arrive asynchronously?
  * Answer: The initial rendering happens without the stories. When they arrive, they are set as state, which leads to a re-rendering.
* Question: Why is the initial state of the `stories` an empty array?
  * Answer: Because the initial rendering happens before the data is there, and an empty array can already be filtered and mapped.
