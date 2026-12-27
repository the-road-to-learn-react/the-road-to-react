# Styling in React

There are many ways to style a React application, and there are lengthy debates about the best **styling strategy** and **styling approach**. We'll go over a few of them without giving any of them too much weight. Each one comes with its pros and cons, but it's mostly a matter of what fits best for developers and their teams.

This part of the book is a side path, so you can skip it and continue with the Testing section. If you want to come along, commit your changes and create a new branch (or work in a copy of your project's folder) before you start. The Side Paths section in the roadmap explains how to do it, and how you get back to the application without styling afterward.

We will begin with common CSS in React. Then we will explore two alternatives: CSS Modules, which is a more advanced approach for **CSS-in-CSS**, and Tailwind CSS, which is the most popular approach for **utility-first CSS**. There is a third strategy called **CSS-in-JS**. We will not use it, but you will learn at the end of this part what it's about:

![](images/css-style-strategies.png)

In between, we'll also cover how to include scalable vector graphics (SVGs), such as a logo or icons, in our React application. You don't have to go through all of these sections. If you only want to read one of them, read the next one, because knowing CSS helps you with all the other approaches.

If you don't want to build common UI components (e.g. button, dialog, dropdown) from scratch, you can always pick a [popular UI library for React](https://www.robinwieruch.de/react-libraries/), which provides these components by default. However, it is better for learning React if you try building these components yourself before using a pre-built solution. As a result, we won't use any of the UI component libraries.

## CSS in React

Common CSS in React is similar to the standard CSS you may have already learned. You give an HTML element a `class` attribute (in React it's `className`), and a CSS file defines the style for this class.

There is already one CSS file in our project: The *src/index.css* file, which is imported in the *src/main.jsx* file. So far, it holds the rule that puts a gap between the values of a story. This rule applies to every `<span>` tag, which is too much for a styled application, so delete it. Use the file for a few general rules instead:

{title="src/index.css",lang="css"}
~~~~~~~
# leanpub-start-insert
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
# leanpub-end-insert
~~~~~~~

The first rule makes sizes more predictable: If an element has a width of 200 pixels, its padding and its border are included in them. The second rule removes the space around the page and uses the default font of the user's operating system. Essentially, this file is the place for everything that should apply to your whole project. Don't be surprised that the values of a story stick together again. We will get to the list later in this section.

Next, we will style the App component. Create a new file called *src/App.css* and define two CSS classes in it:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
.container {
  min-height: 100vh;
  padding: 20px;

  background: linear-gradient(to left, #b6fbff, #83a4d4);
  color: #171212;
}

.headline {
  font-size: 48px;
  font-weight: 300;
  letter-spacing: 2px;
}
# leanpub-end-insert
~~~~~~~

Then import the file in the *src/App.jsx* file. We don't need a name for the import, because there is nothing in the file that we want to use in JavaScript. Vite takes care of adding the CSS to the page:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import { useStorageState } from './use-storage-state';
# leanpub-start-insert
import './App.css';
# leanpub-end-insert

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';
~~~~~~~

And finally, use the classes for the elements of the App component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
# leanpub-start-insert
    <div className="container">
      <h1 className="headline">My Hacker Stories</h1>
# leanpub-end-insert

      ...
    </div>
  );
}
~~~~~~~

Once you have saved both files, you should see the first styles taking effect: a large headline on a blue background, which fills at least the height of the window (`100vh`). If you used `class` out of habit, the style works too, but React complains about it in the console of the browser's developer tools: "Invalid DOM property `class`. Did you mean `className`?"

You will edit the *src/App.jsx* file a few more times while the application is running. As you know from the Paginated Fetch section, some stories may show up twice when you save the file after clicking the "More" button. Reload the page, and they are gone.

Let's continue with the form. Add the following classes at the end of the *src/App.css* file:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
.form {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  padding-bottom: 20px;
}

.label {
  padding-left: 5px;

  border-top: 1px solid #171212;
  border-left: 1px solid #171212;

  font-size: 24px;
}

.input {
  width: 200px;

  border: none;
  border-bottom: 1px solid #171212;
  background: transparent;

  font-size: 24px;
}
# leanpub-end-insert
~~~~~~~

The first class is for the SearchForm component:

{title="src/search-form.jsx",lang="javascript"}
~~~~~~~
function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
# leanpub-start-insert
    <form className="form" action={searchAction}>
# leanpub-end-insert
      ...
    </form>
  );
}
~~~~~~~

And the other two are for the InputWithLabel component:

{title="src/input-with-label.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }) {
  ...

  return (
    <>
# leanpub-start-insert
      <label className="label" htmlFor={id}>
        {children}
      </label>
# leanpub-end-insert
      &nbsp;
      <input
        ref={inputRef}
# leanpub-start-insert
        className="input"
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

Note that we didn't import the *src/App.css* file in either of these two files. We could do it, but it wouldn't make a difference, because CSS is global: Once a CSS file is imported somewhere in the application, its classes are available for every component. This is convenient, but it will also be a problem that we have to talk about in the CSS Modules section.

Next up are the buttons. All of them should share the same basic style, but the "Submit" and "More" buttons should be larger than the others. So we define a base class, and two more classes for the differences. Again, add them at the end of the file:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
.button {
  padding: 5px;

  border: 1px solid #171212;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.button:hover {
  background: #171212;
  color: #ffffff;
}

.button:disabled {
  opacity: 0.5;
  pointer-events: none;
}

.button_small {
  margin: 0 5px 5px 0;

  font-size: 12px;
}

.button_large {
  padding: 10px;

  font-size: 16px;
}
# leanpub-end-insert
~~~~~~~

An element can have more than one class if you separate their names with a space. The "Submit" button in the SearchForm component gets the base style and the large variation of it:

{title="src/search-form.jsx",lang="javascript"}
~~~~~~~
function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
    <form className="form" action={searchAction}>
      ...

# leanpub-start-insert
      <button
        type="submit"
        className="button button_large"
        disabled={!searchTerm}
      >
# leanpub-end-insert
        Submit
      </button>
    </form>
  );
}
~~~~~~~

The same goes for the "More" button in the App component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
    <div className="container">
      ...

      {stories.hasMore && (
# leanpub-start-insert
        <button
          type="button"
          className="button button_large"
          onClick={handleMore}
        >
# leanpub-end-insert
          More
        </button>
      )}
    </div>
  );
}
~~~~~~~

Whereas the buttons of the last searches use the small variation:

{title="src/last-searches.jsx",lang="javascript"}
~~~~~~~
function LastSearches({ lastSearches, onLastSearch }) {
  return (
    <>
      {lastSearches.map((search) => (
        <button
          key={search.term}
          type="button"
# leanpub-start-insert
          className="button button_small"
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

How to name CSS classes is a whole other topic. There are [naming conventions](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Organizing#bem) like BEM, which would call our class `button--small`. Choose whatever suits you and your team.

The list is the last thing that's missing. We treated it like a table when we implemented the sorting, so let's give it proper columns. CSS grid is made for this:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
.list {
  padding: 0;

  list-style: none;
}

.item {
  display: grid;
  grid-template-columns: 4fr 3fr 90px 90px 90px;
  align-items: center;
  gap: 10px;
  padding: 5px 0;
}

.item > span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.item > span > a {
  color: inherit;
}

.item > span > a:focus-visible {
  outline-offset: -2px;
}
# leanpub-end-insert
~~~~~~~

The `.item` class creates five columns. Comments, points, and actions get 90 pixels each. The title and the author share the rest of the space with a ratio of 4 to 3. If a text is too long for its column, it ends with three dots. The last rule is for everybody who uses the keyboard to move from link to link: Because we hide everything that doesn't fit into a column, the browser's outline around the focused link would be cut off, so we move it inside.

In the *src/list.jsx* file, the header and the items use the same class. That's why the header finally lines up with the columns below it. All the buttons in the header get the small variation, no matter which column they sort:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  ...

  return (
# leanpub-start-insert
    <ul className="list">
      <li className="item">
# leanpub-end-insert
        <span>
# leanpub-start-insert
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('TITLE')}
          >
# leanpub-end-insert
            Title
          </button>
        </span>
        <span>
# leanpub-start-insert
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('AUTHOR')}
          >
# leanpub-end-insert
            Author
          </button>
        </span>
        <span>
# leanpub-start-insert
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('COMMENT')}
          >
# leanpub-end-insert
            Comments
          </button>
        </span>
        <span>
# leanpub-start-insert
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('POINT')}
          >
# leanpub-end-insert
            Points
          </button>
        </span>
        <span>Actions</span>
      </li>

      ...
    </ul>
  );
}
~~~~~~~

And this is the Item component in the same file:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
function Item({ item, onRemoveItem }) {
  return (
# leanpub-start-insert
    <li className="item">
# leanpub-end-insert
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
# leanpub-start-insert
        <button
          type="button"
          className="button button_small"
          onClick={() => onRemoveItem(item)}
        >
# leanpub-end-insert
          Dismiss
        </button>
      </span>
    </li>
  );
}
~~~~~~~

Now make the window of your browser as narrow as a phone. Five columns side by side are too much for it, so there isn't much left of the titles. A media query solves the problem. If the window isn't wider than 600 pixels, we use only four columns, and the title gets a row of its own above them:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
@media (max-width: 600px) {
  .item {
    grid-template-columns: 1fr 1fr 1fr 1fr;
  }

  .item > span:first-child {
    grid-column: 1 / -1;
  }
}
# leanpub-end-insert
~~~~~~~

That's the basic usage of CSS in React. There is a second way to style an element without any CSS file, which is the `style` attribute. In JSX, it takes a JavaScript object, so there are two pairs of curly braces: The outer ones for JavaScript in JSX, and the inner ones for the object. The names of the CSS properties are written in camelCase (e.g. `fontWeight` instead of `font-weight`):

{title="Code Playground",lang="javascript"}
~~~~~~~
<span style={{ fontWeight: item.points > 100 ? 'bold' : 'normal' }}>
  {item.points}
</span>
~~~~~~~

This approach is called **inline style**. It's useful for quick prototyping, and if a style depends on a value in JavaScript, like it does here. For everything else, use a CSS file: It keeps the JSX concise, and an inline style knows neither media queries nor `:hover`.

You may also come across Sass, which is an extension of CSS. For a long time, you needed such an extension to nest one CSS rule in another one. These days, CSS has nesting built in, so you may not need Sass anymore. If you want to use it anyway, [Vite supports it](https://vite.dev/guide/features.html#css-pre-processors).

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_css).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_project-structure...2026_css) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_css-ts).
* Read more about [CSS nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting/Using). Afterward, move the rules for `.button:hover` and `.button:disabled` into the rule for `.button`.
* Pass a `className` prop from the App component to the SearchForm component, either with the value `button_small` or `button_large`, and use it for the "Submit" button. Undo your change afterward.
* Show the user which sort is active by giving the active button in the header another class.

### Interview Questions:

* Question: How do you assign a CSS class to an element in JSX?
  * Answer: With the `className` attribute. If there is more than one class, separate them with a space.
* Question: Which components can use the classes from an imported CSS file?
  * Answer: All of them, because CSS is global. It doesn't matter in which file the CSS file is imported.
* Question: When would you use an inline style?
  * Answer: When the style depends on a value in JavaScript. For everything else, a CSS file is the better choice, for example because inline styles don't support media queries.
* Question: Why does the `style` attribute have two pairs of curly braces?
  * Answer: The outer ones are for using JavaScript in JSX, the inner ones belong to the JavaScript object with the styles.
