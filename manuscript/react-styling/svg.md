## SVGs in React

In a modern React application, we'll likely need to use SVGs. Instead of giving every button element text, for example, we might want to make it lightweight with an icon. In this section, we'll use a scalable vector graphic (SVG) as an icon in one of our React components. We continue with the styled buttons from the previous section.

The "Dismiss" button is a good candidate for it, because it shows up next to every story. We will use a cross (here: `x-mark`) from [Heroicons](https://heroicons.com/), which offers lots of free icons. Create a new file called *src/x-mark.svg* for it:

{title="src/x-mark.svg",lang="html"}
~~~~~~~
# leanpub-start-insert
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
</svg>
# leanpub-end-insert
~~~~~~~

If a line of code is too long for the page, some versions of the book break it and put a `\` at the end. This backslash isn't part of the code, so leave it out and keep typing on the same line.

You can import an SVG file in Vite without any configuration. What you get is the URL of the image, which you can pass to an `<img>` tag like in HTML. In the Item component, let the image take the place of the text "Dismiss":

{title="src/list.jsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';

# leanpub-start-insert
import xMark from './x-mark.svg';
# leanpub-end-insert

...

function Item({ item, onRemoveItem }) {
  return (
    <li className="item">
      ...
        <button
          type="button"
          className="button button_small"
          onClick={() => onRemoveItem(item)}
        >
# leanpub-start-insert
          <img src={xMark} alt="Dismiss" width="18" height="18" />
# leanpub-end-insert
        </button>
      </span>
    </li>
  );
}
~~~~~~~

There is a cross in every row now. For a logo or a larger illustration, this is all you need. However, move the mouse over one of the buttons: The background turns black, but the cross stays black too, so you cannot see it anymore. The color of the lines in our SVG is `currentColor`, which stands for the color of the surrounding text. But an `<img>` tag displays the SVG like a photo. It doesn't know anything about the text around it.

It would work if the `<svg>` tag itself was a part of our JSX. You could copy it into the component, but this gets messy with more than a few icons. Instead, there is a plugin for Vite which turns an SVG file into a React component. Install it on the command line:

{title="Command Line",lang="text"}
~~~~~~~
npm install vite-plugin-svgr --save-dev
~~~~~~~

The `--save-dev` flag says that we only need the plugin for developing and building the application. Next, use the plugin in Vite's configuration:

{title="vite.config.js",lang="javascript"}
~~~~~~~
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
# leanpub-start-insert
import svgr from 'vite-plugin-svgr'
# leanpub-end-insert

// https://vite.dev/config/
export default defineConfig({
# leanpub-start-insert
  plugins: [react(), svgr()],
# leanpub-end-insert
})
~~~~~~~

If you add `?react` to the path of an SVG file, the import gives you a React component instead of a URL. Like every other component, its name has to start with a capital letter. So change the import, and use the component instead of the `<img>` tag. It accepts all the attributes of an SVG as props:

{title="src/list.jsx",lang="javascript"}
~~~~~~~
import { useState } from 'react';

# leanpub-start-insert
import XMark from './x-mark.svg?react';
# leanpub-end-insert

...

function Item({ item, onRemoveItem }) {
  return (
    <li className="item">
      ...
        <button
          type="button"
          className="button button_small"
# leanpub-start-insert
          aria-label="Dismiss"
# leanpub-end-insert
          onClick={() => onRemoveItem(item)}
        >
# leanpub-start-insert
          <XMark width="18" height="18" />
# leanpub-end-insert
        </button>
      </span>
    </li>
  );
}
~~~~~~~

Move the mouse over the button again: Now the cross turns white like every other text in our buttons. If the page is blank instead, and the console of the browser's developer tools says `Failed to execute 'createElement'`, the plugin is missing in your *vite.config.js* file.

However, the cross sits a bit too high in its button, because the browser treats an SVG like a letter and leaves some space below it. Fix it with a new rule at the end of the *src/App.css* file:

{title="src/App.css",lang="css"}
~~~~~~~
# leanpub-start-insert
.button_small > svg {
  display: block;
}
# leanpub-end-insert
~~~~~~~

There is one more new line in the component, which you cannot see on the page. The image had the text "Dismiss" as its `alt` attribute, but the new component has no text at all. People who cannot see the icon use a screen reader, which reads the page to them, and it wouldn't know what the button is for. The `aria-label` attribute gives the button a name again. Add it to every button that has only an icon.

If you are using TypeScript, it doesn't know yet that you can import a component from an SVG file. Add `"vite-plugin-svgr/client"` to the `types` in your *tsconfig.app.json* file to fix it.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_svg).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_css...2026_svg) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_svg-ts).
* Pick another icon from [Heroicons](https://heroicons.com/), and show it next to the text of the "Submit" button. Does this button need an `aria-label` too?
* Install the library [react-icons](https://github.com/react-icons/react-icons), which comes with thousands of icons as React components, and use one of them for the "Dismiss" button. You don't need the Vite plugin for it. Undo your changes afterward, and remove the library with `npm uninstall react-icons`.

### Interview Questions:

* Question: What are the two ways to use an SVG file in a React application with Vite?
  * Answer: You can import its URL and use it in an `<img>` tag, or you can import it as a React component with the help of a plugin.
* Question: When do you need the SVG as a component?
  * Answer: When its style depends on the elements around it, for example if an icon should have the color of the text next to it.
* Question: Why does a button with only an icon need an `aria-label`?
  * Answer: Because there is no text in it. Without the label, a screen reader cannot tell its user what the button does.
