## CSS Modules in React

CSS Modules are an advanced **CSS-in-CSS** approach. The CSS file stays the same, but its use in React components changes. In this section, we continue with the code from the CSS in React section. If you have added the SVG icon in the meantime, you can keep it. The Item component in the book will just look a bit different from yours.

But first, why should we change something that works? Remember that CSS is global. Our application has only one CSS file, but in a larger project, there are many of them. Let's say one of your colleagues creates a login form with its own CSS file and doesn't know that there is already a class called `button`:

{title="Code Playground",lang="css"}
~~~~~~~
.button {
  font-weight: bold;
}
~~~~~~~

As soon as this file is imported somewhere, the text of *all* the buttons in our application is bold, even though you haven't changed anything about them. If both files define the same property, it gets even more confusing, because then the file which is loaded last wins. CSS Modules solve this problem by giving every class a unique name.

To use CSS Modules in Vite, the name of the CSS file has to end with *.module.css*. So rename the *src/App.css* file to *src/App.module.css*, either in your editor or on the command line:

{title="Command Line",lang="text"}
~~~~~~~
mv src/App.css src/App.module.css
~~~~~~~

There is no need to change anything in the file. However, if you reload the page, it is blank now, because the App component still imports the old file, which the browser cannot find anymore. So let's change the import. This time, we give it a name, because we get a JavaScript object from a CSS Module. The name (here: `styles`) is up to you:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useStorageState } from './use-storage-state';
# leanpub-start-insert
import styles from './App.module.css';
# leanpub-end-insert
~~~~~~~

Reload the page. The application is back, but it has lost most of its style. Let's see why. Add a `console.log(styles)` below the imports for a moment, and have a look at the console of the browser's developer tools:

{title="Browser Console",lang="text"}
~~~~~~~
{
  container: "_container_1qhog_1",
  headline: "_headline_1qhog_9",
  form: "_form_1qhog_15",
  ...
}
~~~~~~~

For every class in the CSS file, there is a property in the object. Its value is the actual name of the class in the browser, which is different for every CSS file. The letters and numbers may be different on your machine. So there is no class called `container` anymore, but we can access its new name with `styles.container`. Remove the log again and use the object for the elements of the App component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
# leanpub-start-insert
    <div className={styles.container}>
      <h1 className={styles.headline}>My Hacker Stories</h1>
# leanpub-end-insert

      ...

      {stories.hasMore && (
        <button
          type="button"
# leanpub-start-insert
          className={`${styles.button} ${styles.button_large}`}
# leanpub-end-insert
          onClick={handleMore}
        >
          More
        </button>
      )}
    </div>
  );
}
~~~~~~~

The `className` attribute is still a string. If there is only one class, we can use the property as it is. For the "More" button, which has two classes, we put both names together with a template literal. Don't forget the space between them.

All the other components need the object as well. A class is not available everywhere anymore, so every file has to import the CSS file itself. Start with the SearchForm component:

{title="src/search-form.jsx",lang="javascript"}
~~~~~~~
import { InputWithLabel } from './input-with-label';
# leanpub-start-insert
import styles from './App.module.css';
# leanpub-end-insert

function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
# leanpub-start-insert
    <form className={styles.form} action={searchAction}>
# leanpub-end-insert
      ...

      <button
        type="submit"
# leanpub-start-insert
        className={`${styles.button} ${styles.button_large}`}
# leanpub-end-insert
        disabled={!searchTerm}
      >
        Submit
      </button>
    </form>
  );
}
~~~~~~~

Continue with the InputWithLabel component:

{title="src/input-with-label.jsx",lang="javascript"}
~~~~~~~
import { useEffect, useRef } from 'react';

# leanpub-start-insert
import styles from './App.module.css';
# leanpub-end-insert

function InputWithLabel({ ... }) {
  ...

  return (
    <>
# leanpub-start-insert
      <label className={styles.label} htmlFor={id}>
# leanpub-end-insert
        {children}
      </label>
      &nbsp;
      <input
        ref={inputRef}
# leanpub-start-insert
        className={styles.input}
# leanpub-end-insert
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}
~~~~~~~

Then the LastSearches component:

{title="src/last-searches.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
import styles from './App.module.css';

# leanpub-end-insert
function LastSearches({ lastSearches, onLastSearch }) {
  return (
    <>
      {lastSearches.map((search) => (
        <button
          key={search.term}
          type="button"
# leanpub-start-insert
          className={`${styles.button} ${styles.button_small}`}
# leanpub-end-insert
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}
~~~~~~~

And finally, the *src/list.jsx* file. Here is the import, the start of the header, and the Item component. The buttons for "Author", "Comments", and "Points" get the same two classes as the one for "Title":

{title="src/list.jsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';

# leanpub-start-insert
import styles from './App.module.css';
# leanpub-end-insert

...

function List({ list, onRemoveItem }) {
  ...

  return (
# leanpub-start-insert
    <ul className={styles.list}>
      <li className={styles.item}>
# leanpub-end-insert
        <span>
          <button
            type="button"
# leanpub-start-insert
            className={`${styles.button} ${styles.button_small}`}
# leanpub-end-insert
            onClick={() => handleSort('TITLE')}
          >
            Title
          </button>
        </span>
        ...
      </li>

      ...
    </ul>
  );
}

function Item({ item, onRemoveItem }) {
  return (
# leanpub-start-insert
    <li className={styles.item}>
# leanpub-end-insert
      ...
        <button
          type="button"
# leanpub-start-insert
          className={`${styles.button} ${styles.button_small}`}
# leanpub-end-insert
          onClick={() => onRemoveItem(item)}
        >
          Dismiss
        </button>
      </span>
    </li>
  );
}
~~~~~~~

The application has its style back. If you inspect one of the buttons in the *Elements* tab, you will find the new names there. The class `button` from your colleague's login form cannot do any harm now, because none of our buttons has a class with this name anymore.

If one of your elements has no style, check the spelling of its class. React doesn't tell you about a class that doesn't exist: `styles.buton` is just `undefined`, like every missing property of a JavaScript object, so the element ends up without this class. TypeScript doesn't find this mistake either.

You can access all of our classes with a dot, because JavaScript allows underscores in the name of a property. A dash is different: JavaScript would read `styles.button-large` as a subtraction, so you would have to write `styles['button-large']`. That's why many developers use camelCase for their classes (e.g. `buttonLarge`) when they work with CSS Modules.

If the template literals become too verbose for you, have a look at the small library [clsx](https://github.com/lukeed/clsx), which you will find in many React projects. After installing it with `npm install clsx`, you can pass the classes to it one by one. It ignores everything that is treated as false, so it's also a good fit for a class that depends on a condition:

{title="Code Playground",lang="javascript"}
~~~~~~~
import clsx from 'clsx';

...

className={clsx(
  styles.button,
  styles.button_small,
  sort.sortKey === 'TITLE' && styles.button_active
)}
~~~~~~~

In our application, all the components share one CSS file, because this way we only had to rename it. In a larger project, a component usually has its own CSS Module next to it, for example a *list.module.css* file next to the *list.jsx* file. Then the question is where to put the style that many components need, like our `button` class. In React, the answer is often not a shared CSS file, but a shared component: If there is one Button component with its own CSS Module, all the other components can use it without knowing anything about its style.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_css-modules).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_css...2026_css-modules) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_css-modules-ts).
* Play the role of the colleague: Create a *src/login-form.css* file with the `button` class from the beginning of this section, and import it in the *src/App.jsx* file. Do your buttons change? What happens if you do the same with the code from the CSS in React section?
* Create a Button component with its own *button.module.css* file, and use it for all the buttons of the application. How do you tell it whether the button should be small or large?

### Interview Questions:

* Question: Which problem do CSS Modules solve?
  * Answer: The names of CSS classes are global, so two files can use the same name by accident. CSS Modules give every class a unique name.
* Question: What do you get when you import a CSS Module?
  * Answer: A JavaScript object. Its properties are the names of the classes in the CSS file, and its values are the unique names in the browser.
* Question: What happens if you use a class that doesn't exist in the CSS Module?
  * Answer: The property is `undefined`, so the element doesn't get the class. React doesn't warn you about it.
* Question: How do you use two classes of a CSS Module for one element?
  * Answer: Put both of them into one string, for example with a template literal or with a library like clsx.
