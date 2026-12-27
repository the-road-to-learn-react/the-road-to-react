# React Project Structure

So far, all of our React components are in one file. We could have put them into different files from the start, but for learning React, it was more practical to have everything in one place. But now the *src/App.jsx* file has more than 300 lines, and you have to scroll for a while to find the component that you want to change. So it's time to split it up into multiple files.

There is no right way to structure a React application, because the structure evolves naturally along with the project's requirements. In this section, we will start with a simple refactoring, which moves most of the components into their own files. The application itself doesn't change, so your users won't notice any of it. Afterward, we will have a look at how the structure of a larger project could look.

## From One File to Many Files

Everything that you define in a JavaScript file can only be used in this file, unless you export it. Such a file is also called a **module**. You already know both kinds of exports from the other side. The last line of our *src/App.jsx* file is a default export, and hooks like `useState` are named exports of React. For our own files, we will use named exports:

{title="Code Playground",lang="javascript"}
~~~~~~~
// default export and import
export default App;
import App from './App.jsx';

// named export and import
export { List };
import { List } from './list';
~~~~~~~

There can only be one default export in a file, but as many named exports as you like. With a named export, the name in the curly braces has to be the same in both files. That's why I prefer it: The List component is called `List` everywhere.

The `./` at the start of the path stands for the current folder. Without it, JavaScript looks for a node package, like it does for `'react'` or `'axios'`. You can omit the extension of a *.js* or *.jsx* file, because Vite finds it on its own.

Let's start with the List component. Create a new file called *src/list.jsx* in your editor, and copy the `SORTS` dictionary, the List component, and the Item component from the *src/App.jsx* file into it. You have already typed all of it once, so copy and paste is fine this time. Then add two new lines: At the top, import the `useState` hook, because the List component uses it. At the bottom, export the List component:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useState } from 'react';
# leanpub-end-insert

const SORTS = { ... };

function List({ list, onRemoveItem }) {
  ...
}

function Item({ item, onRemoveItem }) {
  ...
}

# leanpub-start-insert
export { List };
# leanpub-end-insert
~~~~~~~

Nothing has changed in the browser yet, because the App component still uses the List component from its own file. So next, delete `SORTS`, `List`, and `Item` from the *src/App.jsx* file, and import the List component from the new file instead. Do both before you save the file. If the import is missing, the page is blank, and the console of the browser's developer tools says `List is not defined`:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import axios from 'axios';

# leanpub-start-insert
import { List } from './list';
# leanpub-end-insert

function storiesReducer(state, action) {
  ...
}
~~~~~~~

Reload the page and check whether everything still works, for example by sorting the list and by dismissing a story. If the page is blank, have a look at the two new lines in the *src/list.jsx* file. Without the export, the console says that the file `does not provide an export named 'List'`. Without the import, it says `useState is not defined`. The linter doesn't find the latter mistake, so keep it in mind whenever you move a component which uses a hook.

Why did the Item component move along with the List component? Because only the List component uses it. We don't export it either, so no other file can use it by accident. The same goes for the `SORTS` dictionary. If we ever need the Item component somewhere else, we can still give it its own file.

The name of the file is written in lowercase letters, even though the component is called `List`. We will use a dash if there is more than one word, for example *search-form.jsx* for the SearchForm component. This naming convention is called [kebab-case](https://www.robinwieruch.de/javascript-naming-conventions/). There is a practical reason for it: Windows and macOS usually don't care whether a file is called *List.jsx* or *list.jsx*, but most servers do. So a small mistake in the path may work on your machine and fail later when you deploy the application. If all letters are lowercase, this cannot happen. Only *App.jsx* keeps the name that it got from Vite. You will see projects where the files are named like their components too. That's fine as long as it's the same for all files.

Next are the SearchForm and InputWithLabel components. The former needs the latter, so we move both of them in one step. The InputWithLabel component can be used for every kind of input field, not only for our search, so it gets its own file. It uses two hooks, which we have to import:

{title="src/input-with-label.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useRef } from 'react';
# leanpub-end-insert

function InputWithLabel({ ... }) {
  ...
}

# leanpub-start-insert
export { InputWithLabel };
# leanpub-end-insert
~~~~~~~

The SearchForm component doesn't use any hook, but it has to import the InputWithLabel component:

{title="src/search-form.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { InputWithLabel } from './input-with-label';
# leanpub-end-insert

function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  ...
}

# leanpub-start-insert
export { SearchForm };
# leanpub-end-insert
~~~~~~~

Then delete both components from the *src/App.jsx* file and import the SearchForm component there. The App component doesn't need to import the InputWithLabel component, because it doesn't render it itself. It also doesn't need the `useRef` hook anymore, so remove it from the first import. The four hooks that are left fit on one line:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useCallback, useEffect, useReducer, useState } from 'react';
# leanpub-end-insert
import axios from 'axios';

import { List } from './list';
# leanpub-start-insert
import { SearchForm } from './search-form';
# leanpub-end-insert

...
~~~~~~~

If you are not sure whether you still need an import, run `npm run lint` on the command line. It tells you about everything that is imported but never used.

One component is left, which is the LastSearches component. Try it yourself: Which hooks or components does it need, and what does it have to export? This is the result:

{title="src/last-searches.jsx",lang="javascript"}
~~~~~~~
function LastSearches({ lastSearches, onLastSearch }) {
  ...
}

# leanpub-start-insert
export { LastSearches };
# leanpub-end-insert
~~~~~~~

It doesn't import anything, because it only uses its props. In the *src/App.jsx* file, delete the component and add the import. The order of the imports doesn't matter to JavaScript. I sort them by the name of the file, so that they are easier to find:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import axios from 'axios';

# leanpub-start-insert
import { LastSearches } from './last-searches';
# leanpub-end-insert
import { List } from './list';
import { SearchForm } from './search-form';

...
~~~~~~~

Files are not only there for components. The custom hook and the reducer don't belong to the App component in particular, so they can have their own files too. There is no JSX in them, so their files end with *.js* instead of *.jsx*. The hook uses two other hooks, which it has to import:

{title="src/use-storage-state.js",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import { useEffect, useState } from 'react';
# leanpub-end-insert

function useStorageState(key, initialState) {
  ...
}

# leanpub-start-insert
export { useStorageState };
# leanpub-end-insert
~~~~~~~

The reducer is just a JavaScript function, so it doesn't need anything from React:

{title="src/stories-reducer.js",lang="javascript"}
~~~~~~~
function storiesReducer(state, action) {
  ...
}

# leanpub-start-insert
export { storiesReducer };
# leanpub-end-insert
~~~~~~~

Delete both functions from the *src/App.jsx* file and import them. This is what's left in there:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useCallback, useEffect, useReducer, useState } from 'react';
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
# leanpub-start-insert
import { storiesReducer } from './stories-reducer';
import { useStorageState } from './use-storage-state';
# leanpub-end-insert

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

function getUrl(search) {
  ...
}

function App() {
  ...
}

export default App;
~~~~~~~

Now the file has only about 130 lines, and most of them are about one thing: how the App component brings everything together. Our *src/* folder looks like this:

{title="Project Structure",lang="text"}
~~~~~~~
src/
--App.jsx
--index.css
--input-with-label.jsx
--last-searches.jsx
--list.jsx
--main.jsx
--search-form.jsx
--stories-reducer.js
--use-storage-state.js
~~~~~~~

As a rule of thumb: If a component is used by different components, or if it could be reused somewhere else (e.g. InputWithLabel), give it its own file. If it only belongs to one other component (e.g. Item), keep both in the same file until you have a reason to split them.

## From Files to Folders

For our application, a flat list of files is all we need, and we will keep it like this for the rest of the book. However, imagine a project with a hundred components. At some point, you will want to group them in folders. There are two popular ways to do it. The first one is a **technical-oriented folder structure**, which groups the files by what they are:

{title="Project Structure",lang="text"}
~~~~~~~
src/
--App.jsx
--components/
----input-with-label.jsx
----last-searches.jsx
----list.jsx
----search-form.jsx
--hooks/
----use-storage-state.js
--reducers/
----stories-reducer.js
~~~~~~~

It's easy to understand, but once the project grows, the *components/* folder becomes the next place where you have to search for a while. In addition, if you want to change something about the search, you have to jump between different folders. That's when many projects move on to a **domain-oriented folder structure**, which groups the files by what they are used for:

{title="Project Structure",lang="text"}
~~~~~~~
src/
--App.jsx
--search/
----last-searches.jsx
----search-form.jsx
--shared/
----input-with-label.jsx
----use-storage-state.js
--stories/
----list.jsx
----stories-reducer.js
~~~~~~~

Everything about the search is in one folder now, and everything about the stories is in another one. The *shared/* folder holds what can be used by all of them. If you move files like this, you have to adapt the paths of the imports. For example, the SearchForm component would have to go one folder up with `../` to find the InputWithLabel component:

{title="Code Playground",lang="javascript"}
~~~~~~~
import { InputWithLabel } from '../shared/input-with-label';
~~~~~~~

A component can also have its own folder. This makes sense once there is more than one file for it, for example for its style and its tests:

{title="Project Structure",lang="text"}
~~~~~~~
list/
--index.jsx
--list.module.css
--list.test.jsx
~~~~~~~

If you import a folder like `'./list'`, Vite looks for a file called *index.jsx* in it. So the other files wouldn't even notice that the *list.jsx* file has become a folder. You only have to restart the development server, because otherwise the page is blank.

You don't have to decide on a structure at the start of a project. Begin with a few files, and add a folder when you feel that you need it. And if keeping everything in one file feels right for a small application, there is no rule against it.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_project-structure).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_paginated-fetch...2026_project-structure) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_project-structure-ts).
* Read more about [JavaScript's import and export statements](https://www.robinwieruch.de/javascript-import-export/).
* Read more about [how a folder structure grows along with a React project](https://www.robinwieruch.de/react-folder-structure/). You can stop when you reach the section about boundaries between features, because the rest is for very large projects.
* Move your files into the domain-oriented folder structure from this section. Which imports do you have to change? The book continues with the flat list of files, so commit your changes first, and then try it on a branch like in the roadmap, for example with `git switch -c folders`. Afterward, commit again and go back with `git switch -`. If you don't use Git, try it in a copy of your project.

### Interview Questions:

* Question: What is the difference between a named export and a default export?
  * Answer: A file can have many named exports, but only one default export. A named export is imported with its name in curly braces, whereas you can choose the name when you import a default export.
* Question: When should a component get its own file?
  * Answer: When it's used by different components or when it could be reused somewhere else. A component that only belongs to one other component can stay in the same file.
* Question: What do you have to check when you move a component to another file?
  * Answer: The new file has to import everything that the component uses (e.g. hooks and other components) and to export the component. The old file has to import it.
* Question: What is the difference between a technical-oriented and a domain-oriented folder structure?
  * Answer: The former groups the files by what they are (e.g. components, hooks), the latter by what they are used for (e.g. search, stories).
