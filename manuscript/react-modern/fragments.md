## React Fragments

You may have noticed that all of our React components return JSX with one top-level HTML element. When we introduced the Search component a while ago, we had to add a `<div>` tag (read: container element), because otherwise the label and input elements couldn't be returned side by side without a wrapping top-level element:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function Search({ search, onSearch }) {
  return (
    <div>
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
        value={search}
        onChange={onSearch}
      />
    </div>
  );
}
~~~~~~~

However, this `<div>` ends up in the HTML of our application, even though nobody needs it there. It's only there to satisfy React. Fortunately, there is another way to return sibling elements side by side. Replace the `<div>` with a **React fragment**, which has to be imported from React:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { Fragment, useEffect, useState } from 'react';
# leanpub-end-insert

...

function Search({ search, onSearch }) {
  return (
# leanpub-start-insert
    <Fragment>
# leanpub-end-insert
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
        value={search}
        onChange={onSearch}
      />
# leanpub-start-insert
    </Fragment>
# leanpub-end-insert
  );
}
~~~~~~~

A fragment wraps sibling elements into a single top-level element, but the fragment itself doesn't show up in the HTML. See for yourself by inspecting the input field in the "Elements"-tab of your browser's developer tools (in Firefox: "Inspector"-tab). The label and the input field are still there, but the `<div>` around the two of them is gone.

A more popular alternative these days is using fragments in their shorthand version. You may remember the empty tags from the App component that Vite generated for us at the beginning. Since the shorthand version doesn't need an import, remove `Fragment` from the import again:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useState } from 'react';
# leanpub-end-insert

...

function Search({ search, onSearch }) {
  return (
# leanpub-start-insert
    <>
# leanpub-end-insert
      <label htmlFor="search">Search: </label>
      <input
        id="search"
        type="text"
        value={search}
        onChange={onSearch}
      />
# leanpub-start-insert
    </>
# leanpub-end-insert
  );
}
~~~~~~~

So whenever you don't want to introduce an additional element that's only there to satisfy React, you can use fragments as helper "elements". Most of the time, the shorthand version is all you need. Only if you have to give a fragment a `key`, because you are returning more than one element for each item of a list, you need the longer version (e.g. `<Fragment key={item.objectID}>`).

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_fragments).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_custom-hooks...2026_fragments) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_fragments-ts).
* Remove the fragment and read the error message that shows up in the browser. It already tells you how to fix the problem. Undo your change afterward.

### Interview Questions:

* Question: What is a fragment in React?
  * Answer: A fragment wraps multiple elements into a single top-level element without adding an element to the HTML.
* Question: What is the difference between a fragment and a `<div>` as a wrapping element?
  * Answer: The `<div>` shows up in the HTML of the application, the fragment doesn't.
* Question: When do you need `<Fragment>` instead of the shorthand version `<>`?
  * Answer: For example, when the fragment needs a `key`, because the shorthand version can't have one.
