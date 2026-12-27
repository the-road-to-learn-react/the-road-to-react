## Performance in React

Most React applications don't need any optimizations, because React is fast out of the box, and ours is no exception. However, you will hear a lot about unnecessary re-renderings when you talk to other React developers. So let's find out what they are, when they matter, and how React Compiler avoids them for us.

### Unnecessary Re-Renderings

While more sophisticated tools exist for measuring performance, a simple `console.log()` is enough to see when a component renders. Add one to the first line of the App component and one to the first line of the List component. The `B:` makes it easier to recognize our logs:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
# leanpub-start-insert
  console.log('B:App');

# leanpub-end-insert
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  ...
}
~~~~~~~

{title="src/list.tsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }: ListProps) {
# leanpub-start-insert
  console.log('B:List');

# leanpub-end-insert
  ...
}
~~~~~~~

Reload the page and open the *Console* tab of the browser's developer tools. There are a lot of logs already, because the components render again when the request starts and when the stories arrive. Clear the console and type a single letter into the input field:

{title="Browser Console",lang="text"}
~~~~~~~
B:App
B:App
B:List
B:List
~~~~~~~

As you know from the section about state, Strict Mode runs every component twice during development. So in production, there would be one log for each component. Some browsers also combine the same logs into one line with a number next to it.

The App component has to render again, because its `searchTerm` has changed. But what about the List component? The user hasn't submitted the search yet, so the stories are the same as before, and there is nothing new to display. Still, the List component renders again with every key press. This is React's default behavior, which surprises many people: If a component re-renders, all its descendant components re-render as well.

React does this because it's the safe way. One re-rendering too many is only a bit of extra work, but a missing one is a bug, because the user would see outdated data. It's also less work than it sounds. A re-rendering means that React runs the function of the component and compares the result with the last one. Only what's different gets changed in the browser, and in our list, that's nothing.

So how much time do we lose here? Here are the numbers for the production version of our application, measured on a laptop. With the 20 stories of one page, React needs less than one millisecond for a key press. With 5,000 stories in the list, it's about 14 milliseconds. A screen usually shows a new picture every 16 milliseconds, so this is the point where typing could start to feel slow. In other words, for our application it doesn't matter at all. It starts to matter for a list with thousands of items, for a component which has to do a lot of work, or for a much slower device.

If you want to avoid such a re-rendering, you have to **memoize** the component, which means that React remembers its last result and uses it again as long as nothing has changed. The word may sound familiar from the memoized function in our App component. The following drawing shows the difference, with one log for each component like in production:

![](images/memo.png)

For many years, React developers had to do this by hand. Nowadays there is a tool for it.

### React Compiler

React Compiler runs when Vite translates our code. It reads our components and hooks, and changes them in a way that they remember what they have computed before. We don't have to change our own code for it. Stop your development server and install React Compiler. It's a plugin for Babel (read: another tool for translating JavaScript), so we need Babel itself and a plugin which connects it to Vite as well:

{title="Command Line",lang="text"}
~~~~~~~
npm install @rolldown/plugin-babel @babel/core babel-plugin-react-compiler --save-dev
~~~~~~~

Afterward, add it to the list of plugins in your Vite configuration:

{title="vite.config.ts",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
# leanpub-end-insert
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
# leanpub-start-insert
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
# leanpub-end-insert
  ...
})
~~~~~~~

Start the development server again, reload the page, clear the console, and type a letter:

{title="Browser Console",lang="text"}
~~~~~~~
B:App
B:App
~~~~~~~

The logs from the List component are gone, and we haven't touched a single component for it! Now click the "Points" button in the header of the list. This time, there are only logs from the List component, because its sort state has changed. And if you dismiss a story, both components render again. So React Compiler only skips the re-renderings which are not necessary. With 5,000 stories in the list, a key press takes less than one millisecond now.

How does it work? With every rendering, our App component creates a new `<List />` element and a new `handleRemoveStory` function. React Compiler adds code which keeps both and only creates them again if something in there has changed. In a very simplified version, the App component looks like this afterward:

{title="Code Playground",lang="javascript"}
~~~~~~~
// what we write
<List list={stories.data} onRemoveItem={handleRemoveStory} />

// what React Compiler makes of it
if (
  stories.data !== last.data ||
  handleRemoveStory !== last.handleRemoveStory
) {
  last.element = (
    <List list={stories.data} onRemoveItem={handleRemoveStory} />
  );
}
~~~~~~~

If React gets exactly the same element as last time, it knows that nothing has changed, and skips the component with everything below it.

### What about useCallback?

There is already one place in our application where we have memoized something by hand: The `handleFetchStories` function is wrapped in a `useCallback` hook, because otherwise our effect would send requests endlessly. Do we still need it, now that React Compiler remembers functions for us?

Strictly speaking, we don't. If you remove it, Vite creates exactly the same JavaScript file for production. But then our application would only work as long as React Compiler is turned on. And the linter would complain, because it doesn't know that there is a compiler. So we keep the `useCallback` for a function in a dependency array, which is what the React team recommends as well. For everything else, you can leave the work to React Compiler.

There is one more question from an earlier section. When we introduced the `getUrl` function, I asked you to pass the whole `search` object to it and not only the term. The reason is that React Compiler doesn't trust our dependency array. It looks at the code to find out what a function depends on:

{title="Code Playground",lang="javascript"}
~~~~~~~
// depends on the search object
await axios.get<StoriesResponse>(getUrl(search));

// depends on a string and a number
await axios.get<StoriesResponse>(getUrl(search.term, search.page));
~~~~~~~

Let's assume we had used the second version, and a user submits the same search term again, for example after an error. There is a new `search` object, but the term and the page in it are the same. So React Compiler returns the old `handleFetchStories` function, even though our dependency array says `[search]`. The effect doesn't run, and there is no request. With the first version, a new object is a new search, and everything works as it should.

### Should You Use React Compiler?

The React team recommends it for new projects, and we will keep it in our application. But it's good to know its limits:

* It only skips work that isn't necessary. If you dismiss one story, all the other Item components still render again. And if the initial rendering is slow, React Compiler doesn't make it any faster.
* It relies on the rules that you have learned in this book, for example that you never change props or state directly. If it finds a component which breaks one of these rules, it usually leaves this component alone.
* It's one more step for each of our files. That's why Vite's template comes without it: The development server and the build get slower.

Finally, remove both logs from the App and the List component. The only things that stay are the new packages and the changed Vite configuration. Run `npm test` and `npm run build` to verify that everything still works.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_performance).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_typescript...2026_performance) from this section.
* Add a `console.log()` to the first line of the SearchForm and the Item component too. Which components render when you type, when you sort the list, and when you dismiss a story? Remove the logs afterward.
* Open the *Components* tab of the [React Developer Tools](https://react.dev/learn/react-developer-tools). The components which were optimized by React Compiler have a "Memo" badge next to their name.
* Read more about [React Compiler](https://react.dev/learn/react-compiler/introduction).

### Interview Questions:

* Question: Which components render again if the state of the App component changes?
  * Answer: The App component and by default all its descendant components, even if their props are the same.
* Question: Is every unnecessary re-rendering a problem?
  * Answer: No, React only changes what's different in the browser, and running a component is fast most of the time. It becomes a problem with very large lists or with components that do a lot of work.
* Question: What does React Compiler do?
  * Answer: It changes components and hooks when the application is built, so that they remember elements, functions, and values, and only create them again if something has changed.
* Question: Why do we keep `useCallback` for a function in a dependency array, even with React Compiler?
  * Answer: Because the effect has to work correctly without the compiler too. Otherwise, it would run after every rendering.

## Performance by Hand (Advanced)

This section is a side path. React Compiler does this work for you, but in many existing projects you will still find components that were memoized by hand. There are three tools for it: `memo`, `useCallback`, and `useMemo`. The first one is for components, the second one is for functions, and the third one is for values.

We start from the application at the end of the TypeScript section, without React Compiler. Commit your changes from the last section if you haven't done it yet, and then create a branch like you have learned in the roadmap. This time, there is `HEAD~1` at the end of the command, so that the branch starts one commit earlier:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "Performance"
git switch -c performance-by-hand HEAD~1
npm install
~~~~~~~

The last command removes the packages of React Compiler again. All of this only works if the commit before "Performance" is the one from the TypeScript section (or from the testing section, if you have used TypeScript from the start). You can check it with `git log --oneline`. If it's a different one, continue with my [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_typescript) of the TypeScript section in a new folder.

If you don't use Git, work in a copy of your project's folder, like you have learned in the roadmap, and remove React Compiler there: In the *vite.config.ts* file, delete the import of `babel`, remove `reactCompilerPreset` from the import below it, and remove `babel(...)` from the `plugins`. Then run `npm uninstall @rolldown/plugin-babel @babel/core babel-plugin-react-compiler`.

### Memoized Components

Add the two logs from the last section again, `console.log('B:App')` to the App component and `console.log('B:List')` to the List component. When you type into the input field, both of them show up, as we have seen before.

The List component should only render again if its props have changed. **React's memo API** does this check for us. We pass our component to it and get back a memoized version of the component:

{title="src/list.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { memo, useState } from 'react';
# leanpub-end-insert

...

# leanpub-start-insert
const List = memo(function List({ list, onRemoveItem }: ListProps) {
# leanpub-end-insert
  console.log('B:List');

  ...
# leanpub-start-insert
});
# leanpub-end-insert
~~~~~~~

Don't miss the last line, where the closing brace of the component needs a closing parenthesis now. Reload the page, clear the console, and type a letter. Surprisingly, there is no difference:

{title="Browser Console",lang="text"}
~~~~~~~
B:App
B:App
B:List
B:List
~~~~~~~

Can you spot the problem? The `list` is the same, but the `onRemoveItem` callback handler isn't. Whenever the App component renders, it creates a new `handleRemoveStory` function, and as we know, two functions are never equal. So for `memo`, there is always a changed prop. We have solved this problem before with `useCallback`:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const handleRemoveStory = useCallback((item: Story) => {
# leanpub-end-insert
    dispatchStories({
      type: 'REMOVE_STORY',
      payload: item,
    });
# leanpub-start-insert
  }, []);
# leanpub-end-insert

  ...
}
~~~~~~~

The dependency array is empty, because the function gets the `item` as an argument and doesn't use anything else that could change. The dispatch function from `useReducer` is always the same, so the linter doesn't ask for it.

Try it again, and only the App component renders when you type. That's the reason why `memo` alone often doesn't help: As soon as one of the props is a function, an object, or an array that is created in the parent component, you have to memoize this prop as well.

### Memoized Values

Some components have to compute something before they can return their JSX. This computation runs with every rendering. We don't have a good example for it in our application yet, so let's create one by displaying the sum of all comments in the headline:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function getSumComments(stories: Story[]) {
  console.log('C');

  return stories.reduce((sum, story) => sum + story.num_comments, 0);
}
# leanpub-end-insert

function App() {
  ...

# leanpub-start-insert
  const sumComments = getSumComments(stories.data);
# leanpub-end-insert

  return (
    <div>
# leanpub-start-insert
      <h1>My Hacker Stories with {sumComments} comments</h1>
# leanpub-end-insert

      ...
    </div>
  );
}
~~~~~~~

The array's built-in [reduce() method](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) goes through all stories and adds the comments of each story to the `sum`, which starts with 0. The function doesn't need anything from within the App component besides its argument, so we define it outside.

When you type into the input field, you will see a `C` for every key press (twice, because of Strict Mode), even though the sum stays the same. For 20 stories this is no problem at all. But imagine a computation which takes half a second. The user would have to wait for it after every key press. **React's useMemo Hook** remembers the result of a computation, and only runs it again if something in its dependency array has changed. The import gets too long for one line again:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
# leanpub-end-insert

...

function App() {
  ...

# leanpub-start-insert
  const sumComments = useMemo(
    () => getSumComments(stories.data),
    [stories.data]
  );
# leanpub-end-insert

  ...
}
~~~~~~~

Now there is no `C` anymore when you type, but it still shows up when you dismiss a story:

![](images/usememo.png)

It's important that the dependency is `stories.data` and not `stories`. The reducer returns a new `stories` object for every action, for example when a request starts, but the list in it is often still the same.

We have changed the headline, so remove all three logs and run `npm test`. One of the tests fails, because it's looking for the old headline. In the *src/App.test.tsx* file, remove the assertion for the headline before "Loading ...", and add a new one below the assertion for "Redux". It has to wait for the stories, because the sum is 0 until they arrive:

{title="src/App.test.tsx",lang="javascript"}
~~~~~~~
  it('fetches stories and renders them', async () => {
    mockPage([storyOne, storyTwo], 0, 1);

    render(<App />);

    expect(screen.getByText('Loading ...')).toBeInTheDocument();

    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
# leanpub-start-insert
    expect(
      screen.getByRole('heading', {
        name: 'My Hacker Stories with 5 comments',
      })
    ).toBeInTheDocument();
# leanpub-end-insert
    ...
  });
~~~~~~~

That's memoization by hand: `memo` for a component, `useCallback` for a function, and `useMemo` for a value. Don't use them by default though. They make the code harder to read, and it's easy to forget one of the pieces, as we have seen with `memo`. Apply them only if there is no React Compiler in the project *and* if you have a performance problem.

### Back to React Compiler

The next sections continue with React Compiler and without the sum in the headline. So stop the development server, commit your changes, go back to the branch that you came from, and let npm install React Compiler again:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "Performance by Hand"
git switch -
npm install
~~~~~~~

Start the development server again afterward. If you worked in another folder, go back to your original one.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_performance-memo).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_typescript...2026_performance-memo) from this section.
* When you dismiss a story, all the other Item components render again. Use `memo` to prevent it.
* The SearchForm component renders again when you dismiss a story too. Memoize it, and wrap its callback handlers in `useCallback`. You have to wrap three functions, because one of the handlers calls another one. Run `npm run lint` to check your dependency arrays.
* Read more about [React's memo API](https://www.robinwieruch.de/react-memo/), [React's useCallback Hook](https://www.robinwieruch.de/react-usecallback-hook/), and [React's useMemo Hook](https://www.robinwieruch.de/react-usememo-hook/).
* Optional: Read more about [premature optimization](https://en.wikipedia.org/wiki/Program_optimization#When_to_optimize).

### Interview Questions:

* Question: What is the difference between `memo`, `useCallback`, and `useMemo`?
  * Answer: All of them remember something between renderings. `memo` is for a component, `useCallback` is for a function, and `useMemo` is for the result of a computation.
* Question: Why does a memoized component still render again if you pass it an event handler from its parent component?
  * Answer: Because the parent component creates a new function with every rendering, so the prop has changed. Wrapping the function in `useCallback` solves this.
* Question: Should you memoize every component by hand?
  * Answer: No, it makes the code more complicated, and most re-renderings are fast. Only do it if there is a performance problem.
