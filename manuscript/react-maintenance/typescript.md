## TypeScript in React

Every value in JavaScript has a type: `'React'` is a string, `3` is a number, and each of our stories is an object with a `title`, an `author`, and a few more properties. However, JavaScript itself doesn't care whether you use them correctly. If you write `item.titel` instead of `item.title` in the Item component, all titles disappear from the list, and the console stays empty. You only find the mistake if you look at the page.

**TypeScript** is JavaScript extended with types. We write down once what a story looks like, and TypeScript checks every place where we use one, before the code even runs. For the typo from above, it says `Property 'titel' does not exist on type 'Story'. Did you mean 'title'?` right in your editor. This shortens the feedback loop for you as a developer. In addition, the code becomes more self-documenting, because every component says which props it needs. And larger refactorings become less scary, because TypeScript shows you every place which doesn't fit anymore. You will come across it in many React projects, so it's useful to learn more [about TypeScript](https://www.typescriptlang.org/) whenever possible.

It's just as important to know what TypeScript doesn't do. The browser doesn't understand types, so Vite removes them before the code gets there. This means that nothing is checked anymore once a user opens the application. Also, Vite *only* removes the types and doesn't check them. So with `npm run dev`, the application works even if there are type errors. They show up in two other places: in your editor, and on the command line when you run `npm run build`.

In this section, we will convert the whole application to TypeScript, including its tests. From here on, the book continues in TypeScript, so there will be no extra link to a TypeScript version at the end of a section anymore. If you have used TypeScript from the beginning, your application is already where we will be at the end of this section. Read it for the explanations, or continue with the next section.

### TypeScript Setup

Stop your development server and install TypeScript together with the types for Node:

{title="Command Line",lang="text"}
~~~~~~~
npm install typescript@~7.1.2 @types/node --save-dev
~~~~~~~

The `~` tells npm to stay with version 7.1, because the next version of TypeScript may find more mistakes in the same code. That's how Vite's own TypeScript template does it as well. The types for Node are for our Vite configuration, which runs in Node and not in the browser. There are also types for React, but you don't need to install them. If you look into your *package.json* file, you will find `@types/react` and `@types/react-dom` there, because Vite has added them from the start.

Next, TypeScript needs to be configured. The following three files are the ones from Vite's TypeScript template, so you don't need to understand every line. Create them in your project's folder, next to the *package.json* file. The first one is for the code which runs in the browser:

{title="tsconfig.app.json",lang="javascript"}
~~~~~~~
# leanpub-start-insert
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
# leanpub-end-insert
~~~~~~~

The last line says which files should be checked, here everything in the *src/* folder. And `noEmit` means that TypeScript only checks our code and doesn't create any files, because translating the code is still the job of Vite. The second file is for the Vite configuration, which runs in Node:

{title="tsconfig.node.json",lang="javascript"}
~~~~~~~
# leanpub-start-insert
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
# leanpub-end-insert
~~~~~~~

The third file is where TypeScript starts to look. It has no settings of its own and only points to the other two:

{title="tsconfig.json",lang="javascript"}
~~~~~~~
# leanpub-start-insert
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
# leanpub-end-insert
~~~~~~~

The linter gets additional rules for TypeScript:

{title=".oxlintrc.json",lang="javascript"}
~~~~~~~
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
# leanpub-start-insert
  "plugins": ["react", "typescript", "oxc"],
# leanpub-end-insert
  ...
}
~~~~~~~

And since Vite doesn't check any types, we do it ourselves whenever we build the application for production. The command for it is `tsc`, the TypeScript compiler. If it finds an error, the build stops:

{title="package.json",lang="javascript"}
~~~~~~~
{
  ...
  "scripts": {
    "dev": "vite",
# leanpub-start-insert
    "build": "tsc -b && vite build",
# leanpub-end-insert
    ...
  },
  ...
}
~~~~~~~

Now TypeScript is there, but it has no files to check, because it only looks at files with the *.ts* and *.tsx* extensions. It's the same difference as between *.js* and *.jsx*: Use *.tsx* if there is JSX in the file. So rename all our JavaScript files, including the tests, the snapshot, and the Vite configuration. Afterward, your project should look like this, where I left out all the files that keep their name:

{title="Project Structure",lang="text"}
~~~~~~~
hacker-stories/
--src/
----__snapshots__/
------list.test.tsx.snap
----App.test.tsx
----App.tsx
----input-with-label.tsx
----last-searches.test.tsx
----last-searches.tsx
----list.test.tsx
----list.tsx
----main.tsx
----search-form.test.tsx
----search-form.tsx
----stories-reducer.test.ts
----stories-reducer.ts
----test-setup.ts
----use-storage-state.ts
--vite.config.ts
~~~~~~~

There are three places where one of the old names is written with its extension. Correct all of them, even though Vite is clever enough to find the renamed files without it. The first one is the script tag in the HTML file:

{title="index.html",lang="html"}
~~~~~~~
  <body>
    <div id="root"></div>
# leanpub-start-insert
    <script type="module" src="/src/main.tsx"></script>
# leanpub-end-insert
  </body>
~~~~~~~

The second one is the import of the App component:

{title="src/main.tsx",lang="javascript"}
~~~~~~~
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
# leanpub-start-insert
import App from './App.tsx'
# leanpub-end-insert

...
~~~~~~~

And the third one is the setup file for our tests:

{title="vite.config.ts",lang="javascript"}
~~~~~~~
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
# leanpub-start-insert
    setupFiles: './src/test-setup.ts',
# leanpub-end-insert
  },
})
~~~~~~~

If you continue with the styled application, there are two more things to know. With the SVG from the styling part, change the `types` in the *tsconfig.app.json* file to `["vite/client", "vite-plugin-svgr/client"]`, because TypeScript doesn't know what an SVG component is otherwise. And with CSS Modules, a typo in the name of a class is still not reported.

### 51 Errors

Start the development server again and open the application in the browser. Everything works, because Vite doesn't mind the missing types. Now let's ask TypeScript what it thinks about our code:

{title="Command Line",lang="text"}
~~~~~~~
npx tsc -b
~~~~~~~

With `npx`, you can run a command from one of your installed node packages. Don't forget the `-b`, because plain `npx tsc` ignores our two configurations, checks nothing, and tells you nothing about it. With the `-b`, there is a long list which ends with the following lines:

{title="Command Line",lang="text"}
~~~~~~~
Found 51 errors in 9 files.

Errors  Files
     6  src/App.test.tsx:28
     7  src/App.tsx:13
     6  src/input-with-label.tsx:4
     3  src/last-searches.tsx:1
    20  src/list.tsx:4
     1  src/main.tsx:6
     3  src/search-form.tsx:3
     3  src/stories-reducer.ts:1
     2  src/use-storage-state.ts:3
~~~~~~~

That looks worse than it is. These are not 51 mistakes in our application, but 51 places where TypeScript doesn't know enough yet. We will go through them file by file and watch the number fall. In the meantime, the application and the tests keep working, so you can take a break whenever you want. Only `npm run build` fails until we are done.

You can see the same errors as red lines in your editor when you open one of the renamed files. If there are none, check whether your editor or IDE needs a plugin for TypeScript.

### Types for Functions and Hooks

Let's start with the *src/main.tsx* file, because there is only one error. TypeScript tells us: `Argument of type 'HTMLElement | null' is not assignable to parameter of type 'Container'.` The `|` means "or". So it can be translated as: The `getElementById()` method returns an HTML element or `null` if there is no such element, but `createRoot()` needs one in any case. TypeScript doesn't look into our *index.html* file, but we know for sure that there is an element with this identifier. With an exclamation mark, we tell TypeScript "I know better, this is not `null`":

{title="src/main.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
createRoot(document.getElementById('root')!).render(
# leanpub-end-insert
  <StrictMode>
    <App />
  </StrictMode>,
)
~~~~~~~

Run `npx tsc -b` again, and there are 50 errors left. Next is our custom hook. When you look at it from the perspective of a programming language, it's just another function, and the parameters of a function need types. Without them, TypeScript says `Parameter 'key' implicitly has an 'any' type.` The type `any` stands for everything, so TypeScript couldn't check anything there. In our case, both parameters are strings. The type follows after a colon:

{title="src/use-storage-state.ts",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function useStorageState(key: string, initialState: string) {
# leanpub-end-insert
  const [value, setValue] = useState(
    localStorage.getItem(key) ?? initialState
  );

  ...
}
~~~~~~~

We didn't have to add types to the hooks in the function's body. That's because TypeScript can often work out a type on its own, which is called **type inference**. If the initial state of the `useState` hook is a string, then the current state is a string too, and the state updater function only takes a string:

{title="Code Playground",lang="javascript"}
~~~~~~~
const [value, setValue] = useState('React');
// value is inferred to be a string
// setValue only takes a string as argument
~~~~~~~

If the initial state doesn't say enough, for example because it's `null` in the beginning, you can tell a function which type to use between angle brackets. This is called a [generic](https://www.robinwieruch.de/typescript-generics/), and we will need it a few times:

{title="Code Playground",lang="javascript"}
~~~~~~~
const [value, setValue] = useState<string | null>(null);
// value is either a string or null
// setValue only takes a string or null as argument
~~~~~~~

Both errors in our hook are gone, but there are still 50, because two new ones showed up in the *src/App.tsx* file: `This expression is not callable.` They are about `setSearchTerm`. The hook returns an array with a string and a function, and TypeScript reads this as "an array where each entry is a string *or* a function". So it's not sure whether the second entry can be called. With `as const`, the array gets a fixed order, first the string and then the function:

{title="src/use-storage-state.ts",lang="javascript"}
~~~~~~~
function useStorageState(key: string, initialState: string) {
  ...

# leanpub-start-insert
  return [value, setValue] as const;
# leanpub-end-insert
}
~~~~~~~

Now there are 48 errors left.

### Types for Components

A function component is a function with one parameter: the props. So the props need a type, which describes an object with all its properties. We start with the smallest component. LastSearches receives a list of searches and a callback handler, and we could write their types directly into the function signature:

{title="src/last-searches.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function LastSearches({
  lastSearches,
  onLastSearch,
}: {
  lastSearches: { term: string; page: number }[];
  onLastSearch: (term: string) => void;
}) {
# leanpub-end-insert
  ...
}
~~~~~~~

Each search is an object with a `term` and a `page`, and the `[]` after the object turns it into a list of such objects. The type of a function looks like an arrow function: There are the parameters on the left side, and the type of the returned value on the right side. Here it's `void`, which means that we aren't interested in what the function returns.

It works, 45 errors are left, but there are two problems: The code is verbose, and the App component will need the type of a search as well. Let's get rid of both by giving our types a name. The ones that we need in more than one file get their own file, and since we will need a type for the stories soon, we can add it right away:

{title="src/types.ts",lang="javascript"}
~~~~~~~
# leanpub-start-insert
export type Story = {
  objectID: string;
  title: string;
  url?: string;
  author: string;
  num_comments: number;
  points: number;
};

export type Search = {
  term: string;
  page: number;
};
# leanpub-end-insert
~~~~~~~

The question mark behind `url` says that this property is optional. Some stories on Hacker News are only questions without a link, and then the API leaves it out.

In the component's file, import the type and use it for the props. The props get a named type too, which stands directly above the component:

{title="src/last-searches.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import type { Search } from './types';

type LastSearchesProps = {
  lastSearches: Search[];
  onLastSearch: (term: string) => void;
};
# leanpub-end-insert

function LastSearches({
  lastSearches,
  onLastSearch,
# leanpub-start-insert
}: LastSearchesProps) {
# leanpub-end-insert
  ...
}
~~~~~~~

Because types get removed before the code runs, we import them with `import type` instead of `import`. The number of errors is still 45, but the code is easier to read. All the other components will follow the same pattern.

Next is the InputWithLabel component. There are three new things in its props. First, `type` and `isFocused` are optional, because not every parent component passes them. Second, everything that React can display has the type `ReactNode`, which is the best fit for the `children` prop. And third, there is a type for the event of the `onChange` handler. `ChangeEvent` is generic as well, and `HTMLInputElement` says which kind of element has changed:

{title="src/input-with-label.tsx",lang="javascript"}
~~~~~~~
import { useEffect, useRef } from 'react';
# leanpub-start-insert
import type { ChangeEvent, ReactNode } from 'react';

type InputWithLabelProps = {
  id: string;
  value: string;
  type?: string;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  isFocused?: boolean;
  children: ReactNode;
};
# leanpub-end-insert

function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
  isFocused,
  children,
# leanpub-start-insert
}: InputWithLabelProps) {
# leanpub-end-insert
  ...
}
~~~~~~~

There is one error left in this file: `Property 'focus' does not exist on type 'never'.` The ref starts with `null`, so TypeScript has no idea that there will be an input element later. This is one of the cases where we have to help with a generic:

{title="src/input-with-label.tsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }: InputWithLabelProps) {
# leanpub-start-insert
  const inputRef = useRef<HTMLInputElement>(null);
# leanpub-end-insert

  ...
}
~~~~~~~

Now we are at 39 errors. The SearchForm component has three props without a type. You have seen everything that you need for them, so try it yourself first. As a hint: The data of a form has the type `FormData`, which comes from the browser, so there is nothing to import for it. This is the book's version:

{title="src/search-form.tsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import type { ChangeEvent } from 'react';

# leanpub-end-insert
import { InputWithLabel } from './input-with-label';

# leanpub-start-insert
type SearchFormProps = {
  searchTerm: string;
  onSearchInput: (event: ChangeEvent<HTMLInputElement>) => void;
  searchAction: (formData: FormData) => void;
};

function SearchForm({
  searchTerm,
  onSearchInput,
  searchAction,
}: SearchFormProps) {
# leanpub-end-insert
  ...
}
~~~~~~~

With 36 errors left, it's time for the *src/list.tsx* file, which has more than half of them. The props of the List and Item components are the easier part, because we have the `Story` type already:

{title="src/list.tsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';

# leanpub-start-insert
import type { Story } from './types';
# leanpub-end-insert

...

# leanpub-start-insert
type ListProps = {
  list: Story[];
  onRemoveItem: (item: Story) => void;
};

function List({ list, onRemoveItem }: ListProps) {
# leanpub-end-insert
  ...
}

# leanpub-start-insert
type ItemProps = {
  item: Story;
  onRemoveItem: (item: Story) => void;
};

function Item({ item, onRemoveItem }: ItemProps) {
# leanpub-end-insert
  ...
}
~~~~~~~

The `onRemoveItem` function is typed twice now. You *could* extract it to a type of its own, but it's only one line, and this way you can see at one glance what each component needs.

The remaining errors in this file are about sorting. We could say that a `sortKey` is a string, but then `'POINTS'` would be fine too, although our dictionary only knows `POINT`. It's better to list exactly the keys that exist. In TypeScript, this is called a **union type**:

{title="src/list.tsx",lang="javascript"}
~~~~~~~
import type { Story } from './types';

# leanpub-start-insert
type SortKey = 'NONE' | 'TITLE' | 'AUTHOR' | 'COMMENT' | 'POINT';

type Sort = {
  sortKey: SortKey;
  isReverse: boolean;
};

const SORTS: Record<SortKey, (list: Story[]) => Story[]> = {
# leanpub-end-insert
  NONE: (list) => list,
  ...
};

...

function List({ list, onRemoveItem }: ListProps) {
# leanpub-start-insert
  const [sort, setSort] = useState<Sort>({
# leanpub-end-insert
    sortKey: 'NONE',
    isReverse: false,
  });

# leanpub-start-insert
  const handleSort = (sortKey: SortKey) => {
# leanpub-end-insert
    ...
  };

  ...
}
~~~~~~~

The type of the dictionary is the most difficult one in our application, so let's read it slowly. A `Record` is an object where all keys have one type and all values have another type. Here the keys are our sort keys, and each value is a function which takes a list of stories and returns a list of stories. If you forget one of the keys, or if a button sorts by a key that doesn't exist, TypeScript reports it. And because it knows from the `Record` what goes into the sort functions, we don't need to touch any of them. That's type inference again.

This was the largest step: Only 16 errors are left.

### Types for the App Component

In the App component, most of the errors are about our handlers. The types for all of them are already there, so this is another good moment to try it yourself. Only the line for `handleSearchInput` gets too long, so the book splits it:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
import { useCallback, useEffect, useReducer, useState } from 'react';
# leanpub-start-insert
import type { ChangeEvent } from 'react';
# leanpub-end-insert
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
import { storiesReducer } from './stories-reducer';
# leanpub-start-insert
import type { Search, Story } from './types';
# leanpub-end-insert
import { useStorageState } from './use-storage-state';

...

# leanpub-start-insert
function getUrl(search: Search) {
# leanpub-end-insert
  ...
}

function App() {
  ...

# leanpub-start-insert
  const handleRemoveStory = (item: Story) => {
# leanpub-end-insert
    ...
  };

# leanpub-start-insert
  const handleSearchInput = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
# leanpub-end-insert
    setSearchTerm(event.target.value);
  };

# leanpub-start-insert
  const handleSearch = (term: string, page: number) => {
# leanpub-end-insert
    ...
  };

  ...

# leanpub-start-insert
  const handleLastSearch = (term: string) => {
# leanpub-end-insert
    ...
  };

  ...
}
~~~~~~~

There are 10 errors left, and only one of them is in this file. The `searchAction` needs a type for its `formData`. But if you add it, there is another error: The `get()` method may return a string, a file, or `null`, because a form can have all kinds of input fields, while our `handleSearch` function wants a string. We know that there is a text field with this name in our form, so we tell TypeScript with `as string`:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
function App() {
  ...

# leanpub-start-insert
  const searchAction = (formData: FormData) => {
    handleSearch(formData.get('search') as string, 0);
# leanpub-end-insert
  };

  ...
}
~~~~~~~

This is called a **type assertion**. It doesn't convert anything. It only tells TypeScript to believe us, so from here on it's our responsibility. For example, if there is a typo in `'search'`, there is no error, and submitting the form does nothing. That's why it is the only `as string` in our application. Use it when you know more than TypeScript, but not to silence an error which you don't understand.

There are 9 errors left, and none of them is in the *src/App.tsx* file. But this doesn't mean that everything in there has a type. We never told TypeScript what the API returns, so the data in the `result` of our request has the type `any`, and `result.data.hist` instead of `result.data.hits` would be fine. The `get()` method of axios is generic, which allows us to describe the response:

{title="src/App.tsx",lang="javascript"}
~~~~~~~
...
import { useStorageState } from './use-storage-state';

# leanpub-start-insert
type StoriesResponse = {
  hits: Story[];
  page: number;
  nbPages: number;
};
# leanpub-end-insert

...

function App() {
  ...

    try {
# leanpub-start-insert
      const result = await axios.get<StoriesResponse>(getUrl(search));
# leanpub-end-insert

      ...
    } catch (error) {
      ...
    }

  ...
}
~~~~~~~

The API returns more properties than these three, but we only describe the ones that we use. Now the typo would be an error. Keep in mind though that this type is a promise and not a check. TypeScript cannot look into the API. If the API returns something else one day, TypeScript doesn't notice it, and our application fails in the browser like it did before.

### Types for the Reducer

For the reducer, we need a type for the state and a type for the actions. We could describe an action as an object with a `type` which is a string, and a `payload` which is `any`. But then we wouldn't gain anything from it. We know all four actions, and we know the payload of each of them, so we use a union type again:

{title="src/stories-reducer.ts",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import type { Story } from './types';

type StoriesState = {
  data: Story[];
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
};

export type StoriesAction =
  | { type: 'STORIES_FETCH_INIT' }
  | {
      type: 'STORIES_FETCH_SUCCESS';
      payload: { list: Story[]; page: number; hasMore: boolean };
    }
  | { type: 'STORIES_FETCH_FAILURE' }
  | { type: 'REMOVE_STORY'; payload: Story };

function storiesReducer(
  state: StoriesState,
  action: StoriesAction
): StoriesState {
# leanpub-end-insert
  switch (action.type) {
    ...
  }
}
~~~~~~~

This is the place where TypeScript helps us the most. After `case 'REMOVE_STORY':` it knows that the payload is a story, and after `case 'STORIES_FETCH_SUCCESS':` it knows that there is a `list` in it. If you dispatch an action with a typo in the App component, or with the wrong payload, you get an error. This time, we also added a type for the returned value, which stands after the parentheses. TypeScript could infer it, but then it wouldn't notice if one of our cases returned something that isn't our state.

There is a new error in the reducer though: `Property 'type' does not exist on type 'never'.` It's in the `default` case. All four actions are handled above it, so there is no action left which could get there, and `never` is TypeScript's word for it. We added the `default` case to find typos in our actions. This is the job of TypeScript now, so delete the last two lines of the `switch` statement, `default:` and the line with the thrown error. This is how it ends afterward:

{title="src/stories-reducer.ts",lang="javascript"}
~~~~~~~
function storiesReducer(
  state: StoriesState,
  action: StoriesAction
): StoriesState {
  switch (action.type) {
    ...
    case 'REMOVE_STORY':
      return {
        ...state,
        data: state.data.filter(
          (story) => action.payload.objectID !== story.objectID
        ),
      };
  }
}
~~~~~~~

There is another reason for removing it. Let's say you add a fifth action later, but you forget its case in the reducer. Without a `default` case, TypeScript tells you that there is a way through the function which doesn't return a state: `Function lacks ending return statement and return type does not include 'undefined'.` With a `default` case which throws an error, this way would be covered, and you would only find out in the browser.

Run `npx tsc -b` once more. The number went up from 9 to 11! The reducer is fine, but now that it has types, TypeScript has started to check the test of the reducer as well.

### Types for the Tests

In the *src/stories-reducer.test.ts* file, there are five errors, one for each test. The first one ends with `Type 'string' is not assignable to type '"REMOVE_STORY"'.` When an object is assigned to a variable, TypeScript only remembers that its `type` is some string, because it could be changed later. We have to say that it's one of our actions, which is why we exported the type:

{title="src/stories-reducer.test.ts",lang="javascript"}
~~~~~~~
import { describe, expect, it } from 'vitest';

import { storiesReducer } from './stories-reducer';
# leanpub-start-insert
import type { StoriesAction } from './stories-reducer';
# leanpub-end-insert

...

describe('storiesReducer', () => {
  it('removes a story', () => {
# leanpub-start-insert
    const action: StoriesAction = {
      type: 'REMOVE_STORY',
      payload: storyOne,
    };
# leanpub-end-insert

    ...
  });

  it('starts to load and forgets the last error', () => {
# leanpub-start-insert
    const action: StoriesAction = { type: 'STORIES_FETCH_INIT' };
# leanpub-end-insert

    ...
  });

  ...
});
~~~~~~~

Do the same for the `action` in the other three tests, by adding `: StoriesAction` after the name of the variable. Then there are 6 errors left, all of them in the *src/App.test.tsx* file. Three are about the parameters of the `mockPage` function. The other three are about axios: `Property 'mockResolvedValueOnce' does not exist on type ...`. We have replaced axios with a mock, but TypeScript still sees the real `axios.get()`. Vitest has a function for this case. `vi.mocked()` returns what you pass to it, and only tells TypeScript that it's a mock:

{title="src/App.test.tsx",lang="javascript"}
~~~~~~~
import App from './App';
# leanpub-start-insert
import type { Story } from './types';
# leanpub-end-insert

...

# leanpub-start-insert
const mockPage = (hits: Story[], page: number, nbPages: number) => {
  vi.mocked(axios.get).mockResolvedValueOnce({
    data: { hits, page, nbPages },
  });
# leanpub-end-insert
};

...

describe('App', () => {
  ...

  it('shows an error message when the request fails', async () => {
    ...
# leanpub-start-insert
    vi.mocked(axios.get).mockRejectedValueOnce(error);
# leanpub-end-insert

    ...
  });

  ...

  it('remembers only the last five searches', async () => {
    const user = userEvent.setup();
# leanpub-start-insert
    vi.mocked(axios.get).mockResolvedValue({
# leanpub-end-insert
      data: { hits: [], page: 0, nbPages: 0 },
    });

    ...
  });

  ...
});
~~~~~~~

Run `npx tsc -b` for the last time. If there is no output at all, you have made it from 51 errors to zero. Now `npm run build` works again, and so do `npm test` and `npm run lint`.

If you look back, you will see that we only added types in a few places: to the parameters of our functions, to the props of our components, and to the data that comes from the outside. TypeScript works out the rest. Remember this when you use it in your own project: Start with the parameters of your functions, and add another type only if TypeScript asks for it.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_typescript).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_testing-snapshot...2026_typescript) from this section.
* Make the following mistakes, one after the other. What do you see in your editor, what does `npx tsc -b` say, and what happens in the browser? Undo each of them afterward:
  * Write `item.titel` in the Item component.
  * Remove the `onRemoveItem` prop from the `<List />` element in the App component.
  * Dispatch `'REMOVE_STORIES'` instead of `'REMOVE_STORY'`.
* Remove the case for `'STORIES_FETCH_FAILURE'` from the reducer and read the error. Then add a `default` case which throws an error. Is the forgotten case still reported? Undo your changes afterward.
* Change `formData.get('search')` to `formData.get('serach')` and submit the form. Who tells you about this mistake: TypeScript, the console, or your tests? Undo your change afterward.
* Read more about [TypeScript for JavaScript programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html).
* Read more about [using TypeScript with React](https://react.dev/learn/typescript). You can stop when you reach `useContext`, and continue with the section "Useful Types".

### Interview Questions:

* Question: Does the browser check the types of your application?
  * Answer: No, Vite removes the types before the code gets to the browser. They are only checked in the editor and with `tsc`, for example as a part of `npm run build`.
* Question: How do you define the props of a component with TypeScript?
  * Answer: With a type for the object that the function component receives as its parameter (e.g. `ItemProps`). It lists all props with their types, and a question mark makes a prop optional.
* Question: Why does `useState('React')` work without a type, while `useRef(null)` needs one?
  * Answer: TypeScript infers from `'React'` that the state is a string. From `null` it cannot know which HTML element will be there later.
* Question: You have described the response of an API with a type. Can you be sure that the API returns this data?
  * Answer: No, TypeScript believes the description. It cannot check what a server returns when the application is running.
