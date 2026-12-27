## Tailwind CSS in React

With the previous approaches, you come up with a name for a class, write the style for it in a CSS file, and use the name in your component. **Utility-first CSS** skips the first two steps. There are lots of small ready-made classes, and each of them does only one thing: `flex` stands for `display: flex`, and `p-5` for a bit of padding. You put them together directly in your JSX. The most popular library for this approach is [Tailwind CSS](https://tailwindcss.com/).

This section doesn't build on the previous ones. It starts with the unstyled application from the React Project Structure section. If you use Git, commit your changes, go back to the branch from before the styling, and create a new branch from there. If you are already back on this branch, or if you haven't styled anything yet, commit your changes as usual. Then you only need the last command:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "CSS Modules"
git switch -
npm install
git switch -c tailwind
~~~~~~~

If you don't use Git, go back to your unstyled folder, make another copy of it, and continue there. If you don't have an unstyled folder anymore, remove the style yourself: Delete the *src/App.css* or *src/App.module.css* file and all of its imports, remove *every* `className` attribute, and delete everything in the *src/index.css* file. If you have added the SVG icon, replace it with the text "Dismiss" again, and remove its `aria-label`, its file, its import, and its plugin in the *vite.config.js* file. If you leave the old class names in there, they don't do anything, but you will soon lose track of which class belongs to what.

Tailwind comes with a plugin for Vite, so we have to install two packages:

{title="Command Line",lang="text"}
~~~~~~~
npm install tailwindcss @tailwindcss/vite --save-dev
~~~~~~~

Then use the plugin in Vite's configuration:

{title="vite.config.js",lang="javascript"}
~~~~~~~
import react from '@vitejs/plugin-react'
# leanpub-start-insert
import tailwindcss from '@tailwindcss/vite'
# leanpub-end-insert
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
# leanpub-start-insert
  plugins: [react(), tailwindcss()],
# leanpub-end-insert
})
~~~~~~~

And finally, delete the rule for the `<span>` tags in the *src/index.css* file, and import Tailwind there instead. It's the only line of CSS that we need in this section:

{title="src/index.css",lang="css"}
~~~~~~~
# leanpub-start-insert
@import 'tailwindcss';
# leanpub-end-insert
~~~~~~~

Check the result in the browser: The application looks even plainer than before. The headline is as small as the rest of the text, and the buttons have lost their border. That's intended. Tailwind removes the browser's default styles first, so that you can start from scratch. If none of the classes in the following steps has an effect, check whether you have added the plugin to the *vite.config.js* file. You won't get a message if it's missing.

Now we can style the App component. The `<hr />` tag gets a class too, because it has lost its margin:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  return (
# leanpub-start-insert
    <div className="min-h-screen bg-linear-to-l from-cyan-100 to-blue-300 p-5">
      <h1 className="my-8 text-5xl font-light tracking-wide">
        My Hacker Stories
      </h1>
# leanpub-end-insert

      ...

# leanpub-start-insert
      <hr className="my-2" />
# leanpub-end-insert

      ...

      {stories.hasMore && (
# leanpub-start-insert
        <button
          type="button"
          className="cursor-pointer border p-2 hover:bg-black hover:text-white"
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

If you know CSS, you can guess the meaning of most classes. Here are some of them:

* `min-h-screen` is a minimum height of `100vh`.
* `p-5` is a padding on all sides, `my-8` is a margin at the top and at the bottom (read: on the y-axis). The numbers are steps on a scale, where one step is usually 4 pixels. So `p-5` stands for 20 pixels.
* `text-5xl` is a font size, `font-light` a font weight, and `tracking-wide` a letter spacing.
* `bg-linear-to-l` is a gradient to the left. It starts with the color `from-cyan-100` and ends with `to-blue-300`. The higher the number, the darker the color.
* `hover:bg-black` is a black background, but only while the mouse is over the element.

You don't need to learn them by heart. There is a search in the [documentation](https://tailwindcss.com/docs/styling-with-utility-classes), and if you are using VSCode, there is an [extension](https://tailwindcss.com/docs/editor-setup) which completes the names while you are typing and shows you the CSS behind them.

Let's continue with the SearchForm component. In addition to the classes from above, there is the prefix `disabled:` for classes which should only apply while the button is disabled. The lines are getting long now. If one of them ends with a `\` in your version of the book, leave the backslash out and keep typing on the same line:

{title="src/search-form.jsx",lang="javascript"}
~~~~~~~
function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
# leanpub-start-insert
    <form
      className="mb-5 flex flex-wrap items-baseline gap-2"
      action={searchAction}
    >
# leanpub-end-insert
      ...

# leanpub-start-insert
      <button
        type="submit"
        className="cursor-pointer border p-2 hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-50"
        disabled={!searchTerm}
      >
# leanpub-end-insert
        Submit
      </button>
    </form>
  );
}
~~~~~~~

The InputWithLabel component gets a border on two sides of the label and one below the input field:

{title="src/input-with-label.jsx",lang="javascript"}
~~~~~~~
function InputWithLabel({ ... }) {
  ...

  return (
    <>
# leanpub-start-insert
      <label className="border-t border-l pl-1 text-2xl" htmlFor={id}>
        {children}
      </label>
# leanpub-end-insert
      &nbsp;
      <input
        ref={inputRef}
# leanpub-start-insert
        className="w-50 border-b text-2xl"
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

The buttons in the LastSearches component are smaller than the other ones:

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
          className="mr-1 mb-1 cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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

What's left is the list, and it's the most difficult part. On a phone, we want to have four columns, and the title should have a row of its own above them. On a larger screen, there should be five columns side by side:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
function Item({ item, onRemoveItem }) {
  return (
# leanpub-start-insert
    <li className="grid grid-cols-4 items-center gap-2 py-1 sm:grid-cols-[4fr_3fr_80px_80px_80px]">
      <span className="col-span-full truncate sm:col-auto">
        <a
          className="underline focus-visible:-outline-offset-2"
          href={item.url}
        >
          {item.title}
        </a>
      </span>
      <span className="truncate">{item.author}</span>
# leanpub-end-insert
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
# leanpub-start-insert
        <button
          type="button"
          className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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

The classes without a prefix apply to every screen: `grid-cols-4` creates the four columns, and `col-span-full` lets the title take all of them. The prefix `sm:` is Tailwind's way to write a media query. It doesn't mean "on small screens", but "on screens which are at least 640 pixels wide". So you start with the style for the phone and add what's different on a larger screen. If there is no ready-made class for a value, you can put it in square brackets, with an underscore instead of each space, like we did for the five columns. And `truncate` ends a long text with three dots, but it would also cut off the outline around a focused link, so `focus-visible:-outline-offset-2` moves the outline inside.

The header of the list uses the same columns, and all of its buttons have the same classes as the "Dismiss" button:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
function List({ list, onRemoveItem }) {
  ...

  return (
    <ul>
# leanpub-start-insert
      <li className="grid grid-cols-4 items-center gap-2 py-1 sm:grid-cols-[4fr_3fr_80px_80px_80px]">
        <span className="col-span-full sm:col-auto">
          <button
            type="button"
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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

The application looks similar to the one from the CSS in React section, but not identical, because we used Tailwind's own colors and sizes. Make the window of your browser narrow to see the four columns.

The biggest drawback shows up while typing: The long strings make the JSX harder to read, and we repeated the same classes for one button after another. With CSS, you would create a class for it. With Tailwind, you create a component, because a Button component needs these classes only once.

There is one thing to keep in mind if a class depends on a value in JavaScript. Tailwind searches your files for the names of its classes and creates only the CSS for the ones that it finds. So always write the complete name:

{title="Code Playground",lang="javascript"}
~~~~~~~
// does not work, because Tailwind cannot find the complete name
className={`text-${isActive ? 'red' : 'gray'}-600`}

// works
className={isActive ? 'text-red-600' : 'text-gray-600'}
~~~~~~~

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_tailwind).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_project-structure...2026_tailwind) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_tailwind-ts).
* Extract a Button component with the classes that all the small buttons have in common, and use it in the *src/list.jsx* and *src/last-searches.jsx* files. Don't forget the margin between the last searches.
* Some stories don't have a `url`, but their title is underlined like a link. Fix it by using the `underline` class only if there is a URL.
* Read more about [responsive design in Tailwind](https://tailwindcss.com/docs/responsive-design).

### Interview Questions:

* Question: What is utility-first CSS?
  * Answer: An approach where you style an element with many small ready-made classes, each for one CSS property or a few of them, instead of writing your own classes in a CSS file.
* Question: What does the class `sm:grid-cols-4` do in Tailwind?
  * Answer: It creates a grid with four columns on screens which are at least 640 pixels wide. On smaller screens, it does nothing.
* Question: How do you avoid repeating the same Tailwind classes for every button?
  * Answer: Create a Button component which has these classes, and use this component everywhere.
* Question: Why doesn't a class name like `text-${color}-600` work in Tailwind?
  * Answer: Tailwind searches the source code for complete class names. It doesn't run the code, so it never finds the name and doesn't create the CSS for it.

## Which Styling Approach Should You Use?

The drawing at the beginning of this part shows a third strategy, which we haven't covered yet: **CSS-in-JS**. Instead of a CSS file, you write the CSS in your JavaScript file and get a React component from it. One of the best-known libraries for it is called Styled Components:

{title="Code Playground",lang="javascript"}
~~~~~~~
const StyledItem = styled.li`
  display: flex;
  align-items: center;
`;

// used like every other component
<StyledItem>...</StyledItem>
~~~~~~~

Earlier editions of this book had a section about it, because it was a popular way to style React applications for many years. The idea is still a good one: The style is part of the component, and it can depend on props. However, in 2025 the maintainer of Styled Components announced that the library is in [maintenance mode](https://opencollective.com/styled-components/updates/thank-you) and advised against using it, or most of its alternatives, for new projects. It still gets updates, so you don't have to worry if you find it in an existing project. But I wouldn't start with it anymore.

This leaves us with the three approaches that you have seen in this part:

* **CSS:** There is nothing to install, and everything you learn about it is useful for every website, with or without React. However, the names of the classes are global, so you need to be careful with them in a larger project.
* **CSS Modules:** It's the same CSS, but the names cannot get in each other's way. In return, there is more to type for each class.
* **Tailwind CSS:** You don't need any names, you see the style right next to the element, and the ready-made sizes and colors go well together. On the other hand, the JSX gets longer, and you have to learn the names of the classes. It's also not a replacement for knowing CSS: If you don't know what a grid is, `grid-cols-4` won't help you.

With all three of them, you won't get a message if you misspell a class.

If you work in a team, the decision has usually been made already, so go with it. If you can choose, here is my rule of thumb: Start with common CSS if you are not confident with CSS yet. Move on to CSS Modules once your project has more than a few CSS files. And if you know CSS well, try out Tailwind for your next project, because this is what you will find in many new React applications. None of them is wrong, and React doesn't care which one you use. Just don't mix them in one project without a reason.

This is the end of the side path. The next section continues with the application without styling. Commit your changes, and go back to it as described in the Side Paths section of the roadmap. If you like your styled application better, you can keep it: After you have gone back, run `git merge styling` or `git merge tailwind`, and then `npm install`. Merge only one of the two branches, because they change the same lines, and Git doesn't know which version you want. If you don't use Git, go back to your unstyled folder, or just stay in the folder of the styled version that you want to keep.
