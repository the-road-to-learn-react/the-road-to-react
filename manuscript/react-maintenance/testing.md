# React Maintenance

Our application does everything that we want from it. However, a real-world application is never really finished. You will add features, change existing ones, and fix bugs, maybe for years, and most likely together with other developers. The following sections are about the tools that help you with this: tests, types, and a closer look at the performance of our application.

## Testing in React

Think about what you do after a change in your code. You save the file, go to the browser, type something into the input field, and check whether the right stories show up. But do you also check everything else? Does the reverse sort still work? What about "Dismiss", "More", the last searches, and the error message? By now, there are so many features that it takes a few minutes to click through all of them. So at some point you stop doing it, and a week later a user finds the bug for you.

A **test** is code which does this work for you. It uses a part of your application and compares the result with what you expect. At the end of this section, 25 tests will check our application in about a second, every time you save a file. They cannot prove that there are no bugs. But they tell you right away when a feature which worked yesterday doesn't work anymore, so you can change your code without being afraid of breaking it.

There are different kinds of tests, and the [testing pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) will serve as our guide (the introduction of the article is enough for now):

![](images/testing-pyramid.png)

* **Unit tests** are for small, isolated blocks of code, such as a single function or component. They are fast and easy to write, so you can have many of them.
* **Integration tests** show whether these blocks work together, for example whether a click on a button in one component changes the list in another one.
* **End-to-end tests** (E2E tests) simulate a real-life scenario in a real browser, like a user who searches for a story and opens it. They are the closest to your users, but they are slow and take more work to maintain. A few of them for the most important scenarios are enough.

The higher you get in the pyramid, the fewer tests you need. In this section, we will write unit and integration tests, and at the end you will also get to know snapshot tests.

This is the longest section of the book. It has several parts, and most of them come with their own source code and exercises at the end. So feel free to take a break after any of them and continue on another day. If you kept your styled application, you can use it here too. The tests work with it, because they check what a user can read and do, and not how it looks.

### Your First Test

We will use the most popular tools for testing a React application with Vite. The first one is [Vitest](https://vitest.dev/), which finds all your tests, runs them, and tells you which ones have failed. Install it from the command line:

{title="Command Line",lang="text"}
~~~~~~~
npm install vitest --save-dev
~~~~~~~

With the `--save-dev` flag, npm adds Vitest to the `devDependencies` in your *package.json* file. These are the libraries which only you need while you are developing the application, so your users will never download them. Next, add another script to the same file. Don't forget the comma at the end of the line before it:

{title="package.json",lang="javascript"}
~~~~~~~
{
  ...
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
# leanpub-start-insert
    "preview": "vite preview",
    "test": "vitest"
# leanpub-end-insert
  },
  ...
}
~~~~~~~

Tests are usually placed next to the file which they test. We will start with the reducer, so create a new file called *src/stories-reducer.test.js*. The `.test.` in the name is important, because that's how Vitest finds the file. Before we get to the reducer, let's see what a test looks like:

{title="src/stories-reducer.test.js",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { describe, expect, it } from 'vitest';

describe('something truthy and falsy', () => {
  it('true to be true', () => {
    expect(true).toBe(true);
  });

  it('false to be false', () => {
    expect(false).toBe(false);
  });
});
# leanpub-end-insert
~~~~~~~

There are three functions from Vitest in this file:

* `it` defines a **test case**. It takes a description and a function with the code of the test. You can use any text as the description, but it should say what is supposed to happen. If the test fails one day, this text is the first thing that you will read.
* `describe` groups test cases which belong together, for example all tests for one component. Such a group is called a **test suite**. It's optional, but it keeps larger files readable.
* `expect` takes a value and compares it with what you expect. The function after it, here `toBe`, is called a **matcher**. There are many matchers, and we will get to know a few of them. The whole line is called an **assertion**.

You can almost read the assertion like a sentence: expect true to be true. The words *truthy* and *falsy* in the description are what JavaScript developers call values which are treated as true or false.

Now start the tests with your new script (short: `npm test`). Since your development server keeps its command line busy, use a second one for it:

{title="Command Line",lang="text"}
~~~~~~~
npm run test
~~~~~~~

The output should look similar to this one:

{title="Command Line",lang="text"}
~~~~~~~
✓ src/stories-reducer.test.js (2 tests) 4ms
  ✓ something truthy and falsy (2)
    ✓ true to be true 2ms
    ✓ false to be false 0ms

Test Files  1 passed (1)
     Tests  2 passed (2)
  Start at  23:01:20
  Duration  208ms

PASS  Waiting for file changes...
      press h to show help, press q to quit
~~~~~~~

Both tests have passed. As you can see in the last two lines, Vitest is still running. It watches your files, and whenever you save one of them, it runs the tests which have to do with this file again. Keep it running while you are working, and stop it by pressing `q`.

A test is only useful if it fails when something is wrong. So let's see what that looks like. Change the last assertion, so that it expects something wrong:

{title="Code Playground",lang="javascript"}
~~~~~~~
it('false to be false', () => {
  expect(false).toBe(true);
});
~~~~~~~

Once you save the file, the tests run again. I shortened all outputs of failed tests in this section, but this is the important part:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  something truthy and falsy > false to be false
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

src/stories-reducer.test.js:9:19
   8|   it('false to be false', () => {
   9|     expect(false).toBe(true);
    |                   ^
  10|   });

     Tests  1 failed | 1 passed (2)
~~~~~~~

Take a moment to get used to this output, because you will see it often. It tells you which test has failed, what it expected (the line with the minus), what it received instead (the line with the plus), and in which line this happened. Undo the change, and all tests should pass again.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_project-structure...2026_testing) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-ts).
* Read more about [getting started with Vitest](https://vitest.dev/guide/).
* Remove both lines with `expect`, but keep the test cases. Do the tests pass or fail? What does this tell you about a test which passes? Undo your changes afterward.

### Unit Testing: Functions

Now let's test something from our application. The best candidate for a first unit test is the `storiesReducer` function. It's a plain JavaScript function which takes a state and an action, and returns a new state. So every test for it follows the same pattern: given this state and this action, we expect this new state.

Delete everything in the *src/stories-reducer.test.js* file. Then import the reducer and define two stories and a state that we can use in all tests of the file. The first test checks whether the reducer removes a story:

{title="src/stories-reducer.test.js",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { describe, expect, it } from 'vitest';

import { storiesReducer } from './stories-reducer';

const storyOne = {
  objectID: '1',
  title: 'React',
  url: 'https://react.dev/',
  author: 'Jordan Walke',
  num_comments: 3,
  points: 4,
};

const storyTwo = {
  objectID: '2',
  title: 'Redux',
  url: 'https://redux.js.org/',
  author: 'Dan Abramov, Andrew Clark',
  num_comments: 2,
  points: 5,
};

const state = {
  data: [storyOne],
  hasMore: true,
  isLoading: false,
  isError: false,
};

describe('storiesReducer', () => {
  it('removes a story', () => {
    const action = { type: 'REMOVE_STORY', payload: storyOne };

    const newState = storiesReducer(
      { ...state, data: [storyOne, storyTwo] },
      action
    );

    expect(newState).toBe({ ...state, data: [storyTwo] });
  });
});
# leanpub-end-insert
~~~~~~~

We don't need React, a browser, or the API for this test. We just call the function. The state starts with two stories, the action removes the first one, and we expect a state with only the second one. However, the test fails:

{title="Command Line",lang="text"}
~~~~~~~
AssertionError: expected { ... } to be { ... } // Object.is equality

If it should pass with deep equality,
replace "toBe" with "toStrictEqual"

Compared values have no visual difference.
~~~~~~~

There is nothing wrong with our reducer. The two objects look the same, but they are not the same object. That's what `toBe` checks, similar to a comparison with `===`. It's the right matcher for strings, numbers, and booleans. For objects and arrays, we want to compare their content instead, and that's what the `toEqual` matcher does:

{title="src/stories-reducer.test.js",lang="javascript"}
~~~~~~~
describe('storiesReducer', () => {
  it('removes a story', () => {
    ...

# leanpub-start-insert
    expect(newState).toEqual({ ...state, data: [storyTwo] });
# leanpub-end-insert
  });
});
~~~~~~~

The test passes now. Vitest recommended `toStrictEqual` in its message, which compares the content too, but is a bit stricter. For example, it doesn't accept an additional property with the value `undefined`. Both are fine for our tests.

But is a green test a good test? There is a simple way to find out: Break the feature on purpose and check whether the test notices it. In the *src/stories-reducer.js* file, replace `!==` with `===` in the `REMOVE_STORY` case. Now the reducer keeps the story that it should remove, and removes all the others:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  storiesReducer > removes a story

  "data": [
    {
-     "author": "Dan Abramov, Andrew Clark",
-     ...
-     "title": "Redux",
+     "author": "Jordan Walke",
+     ...
+     "title": "React",
    },
  ],
~~~~~~~

The test expected the story about Redux, but received the one about React. That's exactly the bug. Undo the change in the reducer, and make this a habit from now on: **Break it once**. If you have never seen a test fail, you don't know whether it tests anything.

Next, the other actions of the reducer need a test too. Try to write them yourself before you continue to read. There should be at least one test for each action. For `STORIES_FETCH_SUCCESS` you need two, because the reducer treats the first page differently from the next ones. This is the book's version. Let's start with the actions for the beginning of a request and for the first page:

{title="src/stories-reducer.test.js",lang="javascript"}
~~~~~~~
describe('storiesReducer', () => {
  it('removes a story', () => {
    ...
  });

# leanpub-start-insert
  it('starts to load and forgets the last error', () => {
    const action = { type: 'STORIES_FETCH_INIT' };

    const newState = storiesReducer(
      { ...state, isError: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne],
      hasMore: false,
      isLoading: true,
      isError: false,
    });
  });

  it('replaces the stories with the first page', () => {
    const action = {
      type: 'STORIES_FETCH_SUCCESS',
      payload: { list: [storyTwo], page: 0, hasMore: false },
    };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyTwo],
      hasMore: false,
      isLoading: false,
      isError: false,
    });
  });
# leanpub-end-insert
});
~~~~~~~

Pay attention to the state at the start of each test. The first of the two starts with `isError: true`, because we want to know whether the reducer forgets the old error. If the state started with `false`, the test would always pass, even if the reducer didn't take care of it. So choose a start which is different from the result that you expect.

The next page and the failed request are left:

{title="src/stories-reducer.test.js",lang="javascript"}
~~~~~~~
describe('storiesReducer', () => {
  ...

# leanpub-start-insert
  it('adds the next page to the stories', () => {
    const action = {
      type: 'STORIES_FETCH_SUCCESS',
      payload: { list: [storyTwo], page: 1, hasMore: true },
    };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne, storyTwo],
      hasMore: true,
      isLoading: false,
      isError: false,
    });
  });

  it('keeps the stories when a request fails', () => {
    const action = { type: 'STORIES_FETCH_FAILURE' };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne],
      hasMore: true,
      isLoading: false,
      isError: true,
    });
  });
# leanpub-end-insert
});
~~~~~~~

Break it once: Remove `isError: false` from the `STORIES_FETCH_INIT` case in the reducer. In the browser, you would only see this bug for a moment: When a request has failed and you search again, the old error message stays next to "Loading ...". The test finds it at once. Undo the change before you continue.

All five tests should pass. What they don't tell us is whether the application uses the reducer correctly. If the App component dispatched the wrong action, all of them would still pass. We will get to this later.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-unit-functions).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_testing...2026_testing-unit-functions) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-unit-functions-ts).
* Read more about [Vitest's matchers](https://vitest.dev/api/expect.html). You don't need to read all of it. Have a look at `toBe`, `toEqual`, and `toStrictEqual`.
* The reducer throws an error if it doesn't know the type of an action. Write a test for it with the `toThrow` matcher. Hint: Pass a function to `expect`, for example `expect(() => storiesReducer(state, action)).toThrow('Unknown action')`. Undo your change afterward. If you are using TypeScript already, skip this exercise, because your reducer has no `default` case which throws the error.

### Unit Testing: Components

A component is a function too. It takes props and returns what should be displayed. So the tests for our components follow the same idea as the ones for the reducer: We render a component with certain props, and expect certain elements. In addition, we can click a button and check whether the component calls its callback handler.

There is one problem though. Vitest runs the tests in Node and not in a browser, so there is no page on which React could display anything. That's why we need a few more libraries. Stop the tests by pressing `q` and install them:

{title="Command Line",lang="text"}
~~~~~~~
npm install jsdom @testing-library/react @testing-library/dom --save-dev
npm install @testing-library/jest-dom @testing-library/user-event --save-dev
~~~~~~~

This is what they are for:

* [jsdom](https://github.com/jsdom/jsdom) plays the role of the browser. It's not a real one, because it doesn't draw anything. But it has a `document` with HTML elements, and that's enough for React.
* [React Testing Library](https://testing-library.com/) (*@testing-library/react* and *@testing-library/dom*) renders a component into jsdom and helps you to find elements in there.
* *@testing-library/jest-dom* adds matchers for HTML elements to Vitest, for example one that checks whether a button is disabled.
* *@testing-library/user-event* acts like a user who clicks and types.

Vitest has to know about jsdom. It shares the configuration file with Vite, so open the *vite.config.js* file and add a `test` property. Also, import the `defineConfig` function from `vitest/config` instead of `vite`. The tests run with both, but only this version has a type for the `test` property, which matters once we use TypeScript. If you have more plugins in there from the styling sections, keep them:

{title="vite.config.js",lang="javascript"}
~~~~~~~
import react from '@vitejs/plugin-react'
# leanpub-start-insert
import { defineConfig } from 'vitest/config'
# leanpub-end-insert

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
# leanpub-start-insert
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
  },
# leanpub-end-insert
})
~~~~~~~

The second option points to a file which doesn't exist yet. Vitest runs it before each file with tests, so it's the place for everything that all tests have in common. Create the file with the following content:

{title="src/test-setup.js",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.resetAllMocks();
});
# leanpub-end-insert
~~~~~~~

The first line adds the matchers for HTML elements. The function in `afterEach` runs after each test and tidies up, so that no test depends on what another one has left behind: `cleanup` removes the rendered component, `localStorage.clear()` removes the stored search term, and `vi.resetAllMocks()` is for the mocks that we will get to know in a moment.

That's the whole setup, and you only have to do it once per project. If one of the next tests fails right from the start, check these messages first:

* `document is not defined`: There is no jsdom. Check the `environment` in your *vite.config.js* file.
* `Invalid Chai property`: A matcher is missing. Check the `setupFiles` in the same file and the first line of your *src/test-setup.js* file.
* `Found multiple elements`: The component from the previous test is still there. Check whether you call `cleanup`.

Let's start with the List component. Create a new file called *src/list.test.jsx*. It ends with *.jsx* this time, because we will write JSX in the test. We need the two stories again, now in an array, and a first test which only renders the component and shows us the result:

{title="src/list.test.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { List } from './list';

const stories = [
  {
    objectID: '1',
    title: 'React',
    url: 'https://react.dev/',
    author: 'Jordan Walke',
    num_comments: 3,
    points: 4,
  },
  {
    objectID: '2',
    title: 'Redux',
    url: 'https://redux.js.org/',
    author: 'Dan Abramov, Andrew Clark',
    num_comments: 2,
    points: 5,
  },
];

describe('List', () => {
  it('renders all properties of a story', () => {
    render(<List list={[stories[0]]} onRemoveItem={vi.fn()} />);

    screen.debug();
  });
});
# leanpub-end-insert
~~~~~~~

The `render` function from React Testing Library renders the List component with one story. Since the component wants a callback handler as well, we pass `vi.fn()`, which creates an empty function. We will need it for more than that soon. The `screen` object stands for the page, and its `debug` function prints everything that's on there. Start the tests with `npm run test` again and have a look at the output, which I shortened to the story:

{title="Command Line",lang="text"}
~~~~~~~
<li>
  <span>
    <a
      href="https://react.dev/"
    >
      React
    </a>
  </span>
  <span>
    Jordan Walke
  </span>
  <span>
    3
  </span>
  <span>
    4
  </span>
  <span>
    <button
      type="button"
    >
      Dismiss
    </button>
  </span>
</li>
~~~~~~~

That's what jsdom knows about our component. Whenever you don't know why a test cannot find something, `screen.debug()` is a good first step. By now, our test is green, but it doesn't expect anything. So replace the line with assertions for all the properties:

{title="src/list.test.jsx",lang="javascript"}
~~~~~~~
describe('List', () => {
  it('renders all properties of a story', () => {
    render(<List list={[stories[0]]} onRemoveItem={vi.fn()} />);

# leanpub-start-insert
    expect(
      screen.getByRole('link', { name: 'React' })
    ).toHaveAttribute('href', 'https://react.dev/');
    expect(screen.getByText('Jordan Walke')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
# leanpub-end-insert
  });
});
~~~~~~~

There are two ways to find an element here. `getByText` finds the element with a certain text. It has to be the whole text, so `getByText('Jordan')` would not find our author.

`getByRole` finds an element by its **role** and its **accessible name**. This is how a screen reader describes a page to people who cannot see it, for example as "React, link" or "Dismiss, button". The role comes from the HTML element: An `<a>` element with a `href` attribute is a link, a `<button>` element is a button, and an `<h1>` element is a heading. The accessible name is usually what everybody else sees on the page: the text of a link or a button, or the label of an input field.

As a rule of thumb: Use `getByRole` with a name for everything that a user can click, `getByLabelText` for input fields, and `getByText` for the rest. There are no ids, class names, or names of components in this list. A user doesn't know about them, so the tests shouldn't either. That's the philosophy of React Testing Library, and it has a practical benefit. You can change how a component works on the inside, and the tests still pass as long as it does the same for the user.

Now break it once: Remove the line with `{item.points}` from the Item component in the *src/list.jsx* file:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  List > renders all properties of a story
TestingLibraryElementError: Unable to find an element
with the text: 4.
~~~~~~~

Below this message, you will find the same HTML that `debug` has printed for us. Undo the change. There is a similar output when `getByRole` doesn't find anything. If you ask for a link with the name "Redux" in this test, it also tells you which roles and names you could have used:

{title="Command Line",lang="text"}
~~~~~~~
TestingLibraryElementError: Unable to find an accessible element
with the role "link" and name "Redux"

Here are the accessible roles:

  ...

  link:

  Name "React":
  <a
    href="https://react.dev/"
  />
~~~~~~~

The setup is done, and your first test for a component works, so this is a good moment for a break. Afterward, we will continue in the same file.

### Unit Testing: Clicks and Mock Functions

The second test is about the "Dismiss" button. When a user clicks it, the List component should call the `onRemoveItem` callback handler with the right story. The List component doesn't remove the story itself, because this happens in the App component. So all that we can check here is the function call. The `userEvent` object is new, so don't miss the import at the top of the file:

{title="src/list.test.jsx",lang="javascript"}
~~~~~~~
import { render, screen } from '@testing-library/react';
# leanpub-start-insert
import { userEvent } from '@testing-library/user-event';
# leanpub-end-insert
import { describe, expect, it, vi } from 'vitest';

...

describe('List', () => {
  it('renders all properties of a story', () => {
    ...
  });

# leanpub-start-insert
  it('calls onRemoveItem with the dismissed story', async () => {
    const user = userEvent.setup();
    const handleRemoveItem = vi.fn();

    render(<List list={stories} onRemoveItem={handleRemoveItem} />);

    const buttons = screen.getAllByRole('button', {
      name: 'Dismiss',
    });
    await user.click(buttons[1]);

    expect(handleRemoveItem).toHaveBeenCalledTimes(1);
    expect(handleRemoveItem).toHaveBeenCalledWith(stories[1]);
  });
# leanpub-end-insert
});
~~~~~~~

Let's go through this test step by step. First, `userEvent.setup()` gives us a `user` who can click and type. Next, there are two stories and therefore two buttons with the name "Dismiss". `getByRole` throws an error if it finds more than one element, so we use `getAllByRole`, which returns all of them in an array. The user clicks the second button. This takes a moment, like it does for a real user, so `user.click()` returns a promise and we have to wait for it with `await`. That's why the function of the test is `async`.

And finally, we check the callback handler. The function that `vi.fn()` creates is a so-called **mock function** (short: mock). It takes the place of a real function. By default it does nothing, but it remembers every call and its arguments. So we can expect that it has been called once, and that the argument was the second story.

Why the second story and not the first one? If there was a bug and every button dismissed the first story, a click on the first button wouldn't show it.

You already know a mistake that this test finds. Do you remember what happens if you pass a handler with a parameter directly to a button? Replace the inline handler of the "Dismiss" button with `onClick={onRemoveItem}`, and the function receives React's event instead of the story:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  List > calls onRemoveItem with the dismissed story
AssertionError: expected "vi.fn()" to be called with arguments:
[ { objectID: '2', ... } ]

Received:

-   {
-     "author": "Dan Abramov, Andrew Clark",
      ...
+   SyntheticBaseEvent {
+     "_reactName": "onClick",
      ...
~~~~~~~

Undo the change. If your own test says `to be called 1 times, but got 0 times` although the button works in the browser, check whether there is an `await` in front of `user.click()`.

The List component can also sort the stories. There are four buttons, and the test for each of them would look the same: click the button once and check the order, click it again and check the reversed order. Instead of writing the same test four times, we can use `it.each` with a table. Vitest runs the test once for each row:

{title="src/list.test.jsx",lang="javascript"}
~~~~~~~
...

const stories = [ ... ];

# leanpub-start-insert
const getTitles = () =>
  screen.getAllByRole('link').map((link) => link.textContent);
# leanpub-end-insert

describe('List', () => {
  ...

# leanpub-start-insert
  it.each([
    ['Title', ['React', 'Redux']],
    ['Author', ['Redux', 'React']],
    ['Comments', ['React', 'Redux']],
    ['Points', ['Redux', 'React']],
  ])('sorts by %s and reverses the order', async (name, titles) => {
    const user = userEvent.setup();
    render(<List list={stories} onRemoveItem={vi.fn()} />);

    await user.click(screen.getByRole('button', { name }));
    expect(getTitles()).toEqual(titles);

    await user.click(screen.getByRole('button', { name }));
    expect(getTitles()).toEqual(titles.toReversed());
  });
# leanpub-end-insert
});
~~~~~~~

Each row holds the name of a button and the titles in the order that we expect after the first click. Both arrive as parameters in the function of the test, and `%s` in the description is replaced by the name. The `getTitles` function collects the titles of all stories from top to bottom, because every title is a link on the page. The `textContent` is the text in such an element.

Vitest lists four tests for it now. Change `'POINT'` to `'COMMENT'` in the button for the points, and only one of them fails, which tells you where to look:

{title="Command Line",lang="text"}
~~~~~~~
✓ sorts by Title and reverses the order 41ms
✓ sorts by Author and reverses the order 23ms
✓ sorts by Comments and reverses the order 23ms
× sorts by Points and reverses the order 20ms

AssertionError: expected [ 'React', 'Redux' ]
to deeply equal [ 'Redux', 'React' ]
~~~~~~~

Undo the change, and then try another mistake: Change `'COMMENT'` to `'TITLE'` in the button for the comments. All tests pass, although the button is broken! Have a look at the table to see why. With our two stories, the order by title is the same as the order by comments, so the test cannot tell the difference. A test is only as good as its data. Undo this change too. You will improve the data in the exercises.

### Unit Testing: Forms

Next, the SearchForm component. Create a new file called *src/search-form.test.jsx*. The first test checks the input field, which should show the search term and have the focus from the start:

{title="src/search-form.test.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SearchForm } from './search-form';

describe('SearchForm', () => {
  it('renders the focused input field with its value', () => {
    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={vi.fn()}
        searchAction={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Search:')).toHaveValue('React');
    expect(screen.getByLabelText('Search:')).toHaveFocus();
  });
});
# leanpub-end-insert
~~~~~~~

`getByLabelText` finds the input field by its label. So this test also makes sure that the label and the input field are connected. The input field and its label come from the InputWithLabel component, which the SearchForm component renders as a child component. We don't need another test file for it, because React Testing Library renders everything, like in a real application.

There are three more things that the SearchForm component does. You already know everything that you need to test them, except for `user.type()`, which takes an element and a text, the `toBeDisabled` matcher, and `mock.calls`. That's where a mock function remembers the arguments of all its calls, so `mock.calls[0][0]` is the first argument of the first call. Try to write the three tests yourself:

* It calls `onSearchInput` when a user types a character.
* It calls `searchAction` with the form data when a user submits the form.
* It disables the "Submit" button if there is no search term.

This is how the book implements them:

{title="src/search-form.test.jsx",lang="javascript"}
~~~~~~~
describe('SearchForm', () => {
  ...

# leanpub-start-insert
  it('calls onSearchInput when the user types', async () => {
    const user = userEvent.setup();
    const handleSearchInput = vi.fn();

    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={handleSearchInput}
        searchAction={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText('Search:'), 'x');

    expect(handleSearchInput).toHaveBeenCalledTimes(1);
  });

  it('calls searchAction with the form data', async () => {
    const user = userEvent.setup();
    const searchAction = vi.fn();

    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={vi.fn()}
        searchAction={searchAction}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Submit' }));

    const formData = searchAction.mock.calls[0][0];
    expect(formData.get('search')).toBe('React');
  });

  it('disables the button without a search term', () => {
    render(
      <SearchForm
        searchTerm=""
        onSearchInput={vi.fn()}
        searchAction={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Submit' })
    ).toBeDisabled();
  });
# leanpub-end-insert
});
~~~~~~~

In the second one of these tests, React calls our `searchAction` with a form data object. We get this object from `mock.calls`, and then we can look into it with `get()`, like the App component does.

Break it once: Remove `name={id}` from the InputWithLabel component. Without a name, the input field isn't part of the form data anymore, so the search doesn't work. The test says `expected null to be 'React'`. Undo the change afterward.

One component is left. The LastSearches component renders a button for each search and calls its callback handler with the search term. Go ahead and write the test yourself. It's similar to the one for the "Dismiss" button. The solution goes into a new file called *src/last-searches.test.jsx*:

{title="src/last-searches.test.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LastSearches } from './last-searches';

describe('LastSearches', () => {
  it('calls onLastSearch with the term of the button', async () => {
    const user = userEvent.setup();
    const handleLastSearch = vi.fn();

    render(
      <LastSearches
        lastSearches={[
          { term: 'React', page: 0 },
          { term: 'Redux', page: 0 },
        ]}
        onLastSearch={handleLastSearch}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Redux' }));

    expect(handleLastSearch).toHaveBeenCalledWith('Redux');
  });
});
# leanpub-end-insert
~~~~~~~

Now there are 16 tests in four files. Each of them checks one component or function in isolation: We put props in, and check the elements and function calls that come out. But let's do one more experiment. Remove `onRemoveItem={handleRemoveStory}` from the List element in the *src/App.jsx* file, and click "Dismiss" in the browser. Nothing gets removed. But what about the tests? They don't even run again, because none of them uses the App component. Press `a` to run all of them, and all 16 pass. The List component does its job, but the App component doesn't use it correctly. Undo the change. In the next part, we will write the tests which find such a bug.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-unit-components).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_testing-unit-functions...2026_testing-unit-components) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-unit-components-ts).
* Read more about [the ways to find elements](https://testing-library.com/docs/queries/about/) with React Testing Library.
* Add a third story to the `stories` in the *src/list.test.jsx* file, and choose its values in a way that each of the four buttons leads to a different order. Update the titles in the table as well. Then change `'COMMENT'` to `'TITLE'` in the List component again. Does the test find the mistake now? Undo your changes afterward.
* Swap `{item.num_comments}` and `{item.points}` in the Item component. Why does the first test for the List component still pass? Undo your changes afterward.

### Integration Testing

So far, we have tested every part on its own. In this part, we will render the whole App component, use it like a user, and check what happens on the page. So these tests check whether the components, the reducer, and the custom hook work together.

But what about the API? If our tests requested the stories from Hacker News, they would be slow, they would fail without an internet connection, and we would get other stories every day. We also couldn't tell the API to fail, just because we want to see the error message. So we replace axios with something that we control. Create a new file called *src/App.test.jsx*:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { render, screen } from '@testing-library/react';
import axios from 'axios';
import { describe, expect, it, vi } from 'vitest';

import App from './App';

vi.mock('axios');

const storyOne = {
  objectID: '1',
  title: 'React',
  url: 'https://react.dev/',
  author: 'Jordan Walke',
  num_comments: 3,
  points: 4,
};

const storyTwo = {
  objectID: '2',
  title: 'Redux',
  url: 'https://redux.js.org/',
  author: 'Dan Abramov, Andrew Clark',
  num_comments: 2,
  points: 5,
};

const mockPage = (hits, page, nbPages) => {
  axios.get.mockResolvedValueOnce({ data: { hits, page, nbPages } });
};

describe('App', () => {
  it('fetches stories and renders them', () => {
    mockPage([storyOne, storyTwo], 0, 1);

    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'My Hacker Stories' })
    ).toBeInTheDocument();
    expect(screen.getByText('Loading ...')).toBeInTheDocument();
  });
});
# leanpub-end-insert
~~~~~~~

There are two new things from Vitest. The line `vi.mock('axios')` replaces the whole library with an imitation. It has the same functions as the real axios, but all of them are mock functions which do nothing. This is true for every file that imports axios during these tests, so for our *src/App.jsx* file as well. No request leaves your machine.

However, our application expects a response from `axios.get()`. A mock function does nothing *by default*, but we can also tell it what it should return. `mockResolvedValueOnce` means: When this function is called the next time, return a promise that resolves with this value. The *once* at the end is important, because it's only used for one call. If you use it twice, the first request gets the first value and the second request the second one.

Our `mockPage` function creates such a fake response. It has the same structure as the real one from the Hacker News API, but only with the properties that our application uses: the `hits`, the `page`, and the number of pages.

The test itself renders the application and checks what's on the page at the beginning, which is the headline and the loading indicator. It passes, so let's add the interesting part and check whether the stories show up:

{title="Code Playground",lang="javascript"}
~~~~~~~
it('fetches stories and renders them', () => {
  ...

  expect(screen.getByText('Loading ...')).toBeInTheDocument();

  expect(screen.getByText('React')).toBeInTheDocument();
});
~~~~~~~

This test fails with `Unable to find an element with the text: React`, although nothing is wrong with our application. If you scroll through the HTML below the message, you can see that it still says "Loading ...". (The long `action` of the form, which contains an `Error`, comes from React and isn't the problem.) The promise from our mock resolves right away, but React needs a moment to render the stories. The test doesn't wait for it. That's what `findByText` is for. Replace the last line with the following two, and make the function of the test `async`:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
# leanpub-start-insert
  it('fetches stories and renders them', async () => {
# leanpub-end-insert
    ...

    expect(screen.getByText('Loading ...')).toBeInTheDocument();

# leanpub-start-insert
    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
# leanpub-end-insert
  });
});
~~~~~~~

`findByText` returns a promise and tries to find the element again and again, up to one second. Once it's there, the promise resolves with the element. If you forget the `await`, the message tells you that it received a `Promise` instead of an element.

There is one more thing to check: Some elements should *not* be on the page anymore, like the loading indicator. `getByText` cannot help us here, because it throws an error if there is no such element. For this case, there is `queryByText`, which returns `null` instead. We also check whether the application has called the right URL:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
...

const mockPage = (hits, page, nbPages) => { ... };

# leanpub-start-insert
const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';
# leanpub-end-insert

describe('App', () => {
  it('fetches stories and renders them', async () => {
    ...

    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
# leanpub-start-insert
    expect(screen.queryByText('Loading ...')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Something went wrong ...')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'More' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith(
      `${API_ENDPOINT}React&page=0`
    );
# leanpub-end-insert
  });
});
~~~~~~~

The `.not` in front of a matcher turns it into the opposite. There should be no "More" button, because our fake response has only one page. Now you know all three ways to look for an element:

* `getBy...` is for elements which are on the page right now. If there is none, the test fails.
* `queryBy...` is for elements which should *not* be there. If there is none, it returns `null`.
* `findBy...` is for elements which will be there soon. It waits for them, so it needs an `await`.

All three exist for roles, texts, and labels, and all three have a version with `All` for more than one element (e.g. `findAllByRole`).

Break it once: Remove `&page=${search.page}` from the `getUrl` function in the *src/App.jsx* file. If you check the first stories in your browser, everything looks fine, because the API returns the first page by default. But the test compares the URLs and fails. Undo the change.

If you see `Cannot read properties of undefined (reading 'data')` in the output of your own tests, a request didn't get a response. Then there is a `mockPage` missing, because every request needs one.

### Integration Testing: Errors

What we have tested so far is called the [happy path](https://en.wikipedia.org/wiki/Happy_path), where everything works. The other one is just as important, and it's much harder to check in the browser. In a test, we only need a promise that rejects:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
  ...

# leanpub-start-insert
  it('shows an error message when the request fails', async () => {
    const error = new Error('Network Error');
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    axios.get.mockRejectedValueOnce(error);

    render(<App />);

    expect(
      await screen.findByText('Something went wrong ...')
    ).toBeInTheDocument();
    expect(screen.queryByText('Loading ...')).not.toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);
  });
# leanpub-end-insert
});
~~~~~~~

`mockRejectedValueOnce` is the counterpart to `mockResolvedValueOnce`: The next call returns a promise that rejects with this error. So our application ends up in the `catch` block.

You know that we log the error there with `console.error()`. Without the lines about it, the test would pass too, but the error would show up in the output of all your tests, as if something was wrong. `vi.spyOn(console, 'error')` creates a mock for a function that already exists, which is called a **spy**. With `mockImplementation`, we replace what the function does, here with nothing. So the output stays clean, and we can check whether the error has been logged.

Break it once, but in the test this time: Replace `axios.get.mockRejectedValueOnce(error)` with `mockPage([storyOne], 0, 1)`, so that the request doesn't fail. The test waits for the error message for one second and then fails, as it should. This sounds obvious, but it's a common mistake to write a test for an error which passes even if there is no error at all. Undo the change.

### Integration Testing: User Interactions

Now let's use our application. We already know that a click on "Dismiss" calls a function, and that the reducer removes a story from the state. But does the story disappear from the page? This test needs the `userEvent` object again:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
import { render, screen } from '@testing-library/react';
# leanpub-start-insert
import { userEvent } from '@testing-library/user-event';
# leanpub-end-insert
import axios from 'axios';

...

describe('App', () => {
  ...

# leanpub-start-insert
  it('removes a story', async () => {
    const user = userEvent.setup();
    mockPage([storyOne, storyTwo], 0, 1);

    render(<App />);

    const buttons = await screen.findAllByRole('button', {
      name: 'Dismiss',
    });
    await user.click(buttons[0]);

    expect(screen.queryByText('React')).not.toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
  });
# leanpub-end-insert
});
~~~~~~~

Do the experiment from the last part again and remove `onRemoveItem={handleRemoveStory}` from the List element in the App component. The tests for the List component still pass, but this one finds the bug:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  App > removes a story
Error: expect(element).not.toBeInTheDocument()

expected document not to contain element, found
<a href="https://react.dev/">
  React
</a> instead
~~~~~~~

You will also find the error from the click in the output: `onRemoveItem is not a function`. Undo the change.

The next test tells a whole story. A user opens the application, searches for something else, and goes back to the first search with one of the last searches. There are three requests on the way, so we need three responses:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
  ...

# leanpub-start-insert
  it('searches with Submit and remembers the last search', async () => {
    const user = userEvent.setup();
    mockPage([storyOne], 0, 1);
    mockPage([storyTwo], 0, 1);
    mockPage([storyOne], 0, 1);

    render(<App />);
    await screen.findByRole('link', { name: 'React' });

    const input = screen.getByLabelText('Search:');
    await user.clear(input);
    await user.type(input, 'C#');
    expect(axios.get).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      await screen.findByRole('link', { name: 'Redux' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'React' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}C%23&page=0`
    );
    expect(localStorage.getItem('search')).toBe('C#');
  });
# leanpub-end-insert
});
~~~~~~~

First, the test waits for the initial stories. Then the user clears the input field and types "C#". At this point there should still be only one request, because our application searches with the "Submit" button and not with every key press. After the click, the new story shows up and the old one is gone. The URL contains `C%23`, which is the encoded version of "C#", and the search term is in the local storage. It doesn't matter that Redux has nothing to do with C#. The test decides what the fake API returns.

The second half of the story is the click on the last search. Add it to the end of the same test:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
  ...

  it('searches with Submit and remembers the last search', async () => {
    ...

    expect(localStorage.getItem('search')).toBe('C#');

# leanpub-start-insert
    await user.click(screen.getByRole('button', { name: 'React' }));

    expect(
      await screen.findByRole('link', { name: 'React' })
    ).toBeInTheDocument();
    expect(input).toHaveValue('React');
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}React&page=0`
    );
# leanpub-end-insert
  });
});
~~~~~~~

Here you can see why the role matters. "React" is the title of a story and the text of a button for a last search. With `getByText('React')`, the test could mean both of them. With the role, it's clear that the user clicks the button and then sees the link.

Break it once: Remove `encodeURIComponent()` from the `getUrl` function, so that only `search.term` is left. The output shows both URLs below each other:

{title="Command Line",lang="text"}
~~~~~~~
FAIL  App > searches with Submit and remembers the last search
AssertionError: expected last "vi.fn()" call to have been
called with [ Array(1) ]

- "https://hn.algolia.com/api/v1/search?tags=story&query=C%23&page=0",
+ "https://hn.algolia.com/api/v1/search?tags=story&query=C#&page=0",
~~~~~~~

Undo the change. There are four more features which are worth a test. If you want to practice, write them yourself first:

* The application remembers only the last five searches.
* If a user searches for the same term twice, and then for something else, there is only one button for the first term.
* The "More" button adds the next page to the list. After the last page, the button is gone.
* If there is a search term in the local storage, the application starts with it.

Let's start with the two tests for the last searches:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
  ...

# leanpub-start-insert
  it('remembers only the last five searches', async () => {
    const user = userEvent.setup();
    axios.get.mockResolvedValue({
      data: { hits: [], page: 0, nbPages: 0 },
    });

    render(<App />);

    const input = screen.getByLabelText('Search:');
    for (const term of ['A', 'B', 'C', 'D', 'E', 'F']) {
      await user.clear(input);
      await user.type(input, `${term}{Enter}`);
    }

    expect(
      screen.getByRole('button', { name: 'A' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'E' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'React' })
    ).not.toBeInTheDocument();
  });

  it('leaves one button for a term searched twice', async () => {
    const user = userEvent.setup();
    mockPage([], 0, 0);

    render(<App />);

    const input = screen.getByLabelText('Search:');
    for (const term of ['Redux', 'Redux', 'CSS']) {
      mockPage([], 0, 0);
      await user.clear(input);
      await user.type(input, `${term}{Enter}`);
    }

    expect(
      screen.getAllByRole('button', { name: 'Redux' })
    ).toHaveLength(1);
  });
# leanpub-end-insert
});
~~~~~~~

The `for...of` loop runs the code in its block once for each term in the array. And `{Enter}` is not typed as a text, but stands for the "Enter" key, so the user submits the form with the keyboard this time.

The stories don't matter for these two tests, so every request gets an empty list. In the first test, `mockResolvedValue` without the *once* returns the same response for all of them. After the initial search for "React" and six more searches, "F" is the current search, "A" to "E" are the buttons, and "React" has to be gone. In the second test, the last search for "CSS" is necessary, because the current search never has a button.

The other two tests follow the patterns that you know:

{title="src/App.test.jsx",lang="javascript"}
~~~~~~~
describe('App', () => {
  ...

# leanpub-start-insert
  it('adds the next page with More', async () => {
    const user = userEvent.setup();
    mockPage([storyOne], 0, 2);
    mockPage([storyTwo], 1, 2);

    render(<App />);

    await user.click(
      await screen.findByRole('button', { name: 'More' })
    );

    expect(await screen.findByText('Redux')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'More' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}React&page=1`
    );
  });

  it('starts with the search term of the last visit', () => {
    localStorage.setItem('search', 'Redux');
    mockPage([storyTwo], 0, 1);

    render(<App />);

    expect(screen.getByLabelText('Search:')).toHaveValue('Redux');
    expect(axios.get).toHaveBeenCalledWith(
      `${API_ENDPOINT}Redux&page=0`
    );
  });
# leanpub-end-insert
});
~~~~~~~

The last test looks harmless, but it needs both of its assertions. Break it once to see why: In the App component, replace `term: searchTerm` with `term: 'React'` in the initial state of the `searches`. The input field still says "Redux" after a reload, so the first assertion passes. But the stories are about React, and only the assertion about the URL notices it. Undo the change.

Now there are 24 tests, and all of them should pass. When you are done with your work for the day, you can also run them once without the watch mode:

{title="Command Line",lang="text"}
~~~~~~~
npm run test -- --run
~~~~~~~

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-integration).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_testing-unit-components...2026_testing-integration) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-integration-ts).
* Read more about [React Testing Library](https://www.robinwieruch.de/react-testing-library/). You will come across `fireEvent` and `waitFor` there. We didn't need them, because `userEvent` and `findBy` do a similar job.
* Break the application in as many ways as you can think of, one at a time: remove a prop, swap two values, or delete a line in the reducer. Do the tests notice each of them? Undo your changes afterward.

### Snapshot Testing

There is one more kind of test which you will find in many React projects. In a **snapshot test**, you don't write down what you expect. Instead, Vitest saves the HTML of your component in a file when the test runs for the first time (read: the snapshot). From then on, it compares the current HTML with the saved one, and the test fails if there is any difference. Let's add such a test for the List component, right at the beginning of its test suite:

{title="src/list.test.jsx",lang="javascript"}
~~~~~~~
describe('List', () => {
# leanpub-start-insert
  it('matches the snapshot', () => {
    const { container } = render(
      <List list={stories} onRemoveItem={vi.fn()} />
    );

    expect(container.firstChild).toMatchSnapshot();
  });
# leanpub-end-insert

  it('renders all properties of a story', () => {
    ...
  });

  ...
});
~~~~~~~

The `container` is the `<div>` element into which React Testing Library has rendered our component, so its first child is the `<ul>` element of the list. When the test runs, the output says `Snapshots  1 written`, and there is a new file called `src/__snapshots__/list.test.jsx.snap`. Open it, and you will see the HTML of the whole list. If you use Git, commit this file together with your tests.

Now change the text "Actions" in the header of the List component to "Action":

{title="Command Line",lang="text"}
~~~~~~~
FAIL  List > matches the snapshot
Error: Snapshot `List > matches the snapshot 1` mismatched

      <span>
-       Actions
+       Action
      </span>

Snapshots  1 failed
~~~~~~~

All the other tests still pass, because none of them has ever looked at this text. That's the strength of a snapshot: It notices everything, even the things that you didn't think of, and it takes only a few lines of code.

It's also its weakness. A snapshot doesn't know whether a change is a bug or an improvement. If you wanted to change the text, you have to accept the new HTML by pressing `u` (for *update*) on the command line where your tests are running. In a real project, this happens with every new class name and every additional `<span>` element. After the tenth time, developers press `u` without looking at the difference, and from then on the test is worthless. Worse, a snapshot which was saved with a bug in it protects the bug.

So press `u` once to see how the file changes. Then bring back the text "Actions", look at the difference, and press `u` again. If your components have class names from one of the styling sections, they are in your snapshot too. That's the only place where your tests differ from mine.

So it's best not to rely on snapshot tests alone. Use them for small components which don't change often, and always next to other tests. A test like "removes a story" tells you what's broken. A snapshot only tells you that something is different.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-snapshot).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_testing-integration...2026_testing-snapshot) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_testing-snapshot-ts).
* Read more about [snapshots in Vitest](https://vitest.dev/guide/snapshot.html). You can stop when you reach the section "File Snapshots".
* Write a snapshot test for the LastSearches component with two searches, and have a look at the new snapshot. Why is there only one button? Use `container` instead of `container.firstChild` and press `u`. Undo your changes afterward, and press `u` again to remove the snapshot.

### What the Tests Don't Catch

For this section, the application was broken in 47 different ways, one at a time, and all tests ran after each of them. 46 of these bugs were found by our normal tests, and the last one, the text "Actions", only by the snapshot. That's a good result, but it doesn't mean that the tests find every bug. You have already seen one which wasn't among the 47: the button for the comments that sorts by title. And there are bugs which these tests will never find:

* **How it looks.** Since jsdom doesn't draw anything, white text on a white background is fine for it.
* **Changes of the real API.** Our fake responses always have the same structure. If Hacker News renamed the `hits` tomorrow, all tests would pass, but your users would see a blank page.
* **Timing.** Our fake API responds right away and in the right order. The race condition is still there, and no test tells us about it.
* **Everything that you didn't think of.** For example, an empty search term should not lead to a request. Our application takes care of it, but there is no test for it.

The first two of them are the reason why there is another level at the top of the pyramid. An E2E test starts a real browser, opens your application, and can use the real API. The most popular tool for this is [Playwright](https://playwright.dev/docs/intro). Its tests look familiar once you know React Testing Library, because it has a `getByRole` as well.

Your tests stay in the project from now on, so keep them running while you continue with the next sections. And whenever you find a bug, write a test for it before you fix it. If the test fails first and passes afterward, you know that you have fixed the right thing, and this bug will not come back unnoticed.

### Exercises:

* Close three of the gaps, and break each feature once to see that your test finds it:
  * If there is an empty search term in the local storage, the application doesn't send a request. Hint: There is a `toHaveBeenCalled` matcher, and you can put `.not` in front of it.
  * If the list is sorted by "Title" in reverse order and a user clicks "Points", the points start with their normal order.
  * If a user types something into the input field without submitting it, "More" still loads the next page of the current search. Hint: To break it, replace `search.term` with `searchTerm` in the `handleMore` function.
* Optional: Read more about [writing tests with Playwright](https://playwright.dev/docs/writing-tests), and write an E2E test which opens your application and searches for a story. Put it into a new project next to this one, because `npm test` would run its file too, and fail.

### Interview Questions:

* Question: What is the difference between a unit test and an integration test?
  * Answer: A unit test checks one function or component in isolation. An integration test checks whether several of them work together.
* Question: What is a mock function?
  * Answer: A function which takes the place of a real one in a test. It remembers its calls and arguments, and you can decide what it returns.
* Question: What is the difference between `getBy`, `queryBy`, and `findBy`?
  * Answer: `getBy` fails if the element isn't there. `queryBy` returns `null` in this case, so you use it to check that something is not on the page. `findBy` waits for an element which shows up later.
* Question: Why should a test look for a button by its role and name, and not by its class name?
  * Answer: That's how a user finds the button. The class name can change without any difference for the user, but the test would fail.
