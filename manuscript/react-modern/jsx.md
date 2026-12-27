## React JSX

Everything returned from a React component will be displayed in the browser. Until now, we have only returned HTML from the App component. However, the returned output of the App component not only resembles HTML, but can also be mixed with JavaScript. In fact, this output is called **JSX (JavaScript XML)**, which combines HTML and JavaScript. Let's see how this works by defining a variable in the function and by displaying it in the headline:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
# leanpub-start-insert
  const title = 'React';
# leanpub-end-insert

  return (
    <div>
# leanpub-start-insert
      <h1>Hello {title}</h1>
# leanpub-end-insert
    </div>
  );
}

export default App;
~~~~~~~

Check whether your application is still running (or start it again with `npm run dev`) and look for the `title` in the browser. The output should still read "Hello React", but now a part of it comes from a JavaScript variable. If you change the variable in the source code and save the file, the browser should reflect that change without a reload. The feature behind it is called **Hot Module Replacement**: The development server notices that one of our files has changed and replaces only this file in the browser.

Everything in the function's body runs every time the component renders, so the `title` variable gets defined anew every time as well. That's not a problem, but it isn't necessary either, because the variable doesn't need anything from within the function (e.g. a parameter). So we can also define it outside of the component by moving the line to the top of the file:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
const title = 'React';
# leanpub-end-insert

function App() {
  return (
    <div>
      <h1>Hello {title}</h1>
    </div>
  );
}

export default App;
~~~~~~~

As a React developer, you will come across both scenarios: variables (and functions) defined outside and within a component. As a rule of thumb: If a variable does not need anything from within the function component's body, then define it outside of the component. If it does, it has to be defined inside.

Next, try to define an HTML input field (read: `<input>` tag) and an HTML label (read: `<label>` tag) below the headline yourself. It should also be possible to focus the input field when clicking the label, either by nesting the input field in the label or by using dedicated HTML attributes for both. The following code snippet will show you the book's implementation of this task, and you may be surprised that JSX slightly differs from HTML:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
const title = 'React';

function App() {
  return (
    <div>
      <h1>Hello {title}</h1>

# leanpub-start-insert
      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
# leanpub-end-insert
    </div>
  );
}

export default App;
~~~~~~~

There are two differences. First, every tag has to be closed in JSX. In HTML, it's fine to write `<input id="search" type="text">`. If you did the same in JSX, you have just seen your first error message, which covers the whole page:

{title="Browser",lang="text"}
~~~~~~~
[PARSE_ERROR] Expected corresponding JSX closing tag for 'input'.
~~~~~~~

The `/` at the end of the `<input />` tag fixes it. If you haven't made this mistake, remove the `/` for a moment to see the error message, and then put it back. We will talk more about such messages in the next section.

Second, for our input field and label combination, we specified three attributes: `htmlFor`, `id`, and `type`. While `id` and `type` should be familiar from native HTML, `htmlFor` might be new to you. It's the `for` attribute from HTML, which connects the label with the `id` of the input field.

You may be wondering why this attribute has another name. JSX is closer to JavaScript than to HTML, because all the attributes become the properties of a JavaScript object. Later you will see that such a property often ends up in a variable of the same name. However, no variable can be called `for` (known from the for-loop) or `class`, because these are reserved words in JavaScript. That's why React uses `htmlFor` and `className` for them. Once the actual HTML is rendered for the browser, you will see the native attributes again:

![](images/rendering-jsx.png)

If you use `for` anyway, the label still works, but React tells you about the right name with a message in the browser's developer tools. For attributes which consist of more than one word, React uses the [camelCase](https://bit.ly/3jljQFn) naming convention, so expect to come across attributes like `onClick` instead of `onclick` as you learn more about React. You can find all the [supported HTML attributes](https://react.dev/reference/react-dom/components/common) in React's documentation.

We will revisit the HTML input field and its label later. For now, let's use a more complex JavaScript data type in JSX. Instead of the string `title`, define a JavaScript object called `welcome` which has a `greeting` (e.g. `'Hey'`) and a `title` (e.g. `'React'`) as properties. Afterward, try to render both properties of the object in JSX side by side in the `<h1>` tag.

The following code snippet will show you the solution to the task. The `title` variable is gone, because the object replaces it. We can access the properties of the object within the curly braces:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
const welcome = {
  greeting: 'Hey',
  title: 'React',
};
# leanpub-end-insert

function App() {
  return (
    <div>
# leanpub-start-insert
      <h1>
        {welcome.greeting} {welcome.title}
      </h1>
# leanpub-end-insert

      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
}

export default App;
~~~~~~~

What happens if you render the whole object by using `{welcome}` in the headline? Try it yourself, but don't be surprised: The page will be blank. React can display strings and numbers, but it doesn't know how to display an object. Undo this change, and "Hey React" should show up again.

So everything in curly braces is JavaScript. To be more precise, you can use everything there that results in a value (read: a JavaScript expression), for example a variable, a calculation like `{1 + 1}`, or a function call. An if-statement, on the other hand, doesn't result in a value, so you cannot use it there. Let's try it with a function. Replace the `welcome` object with a function that returns the title, and call this function within the curly braces:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
# leanpub-start-insert
function getTitle(title) {
  return title;
}
# leanpub-end-insert

function App() {
  return (
    <div>
# leanpub-start-insert
      <h1>Hello {getTitle('React')}</h1>
# leanpub-end-insert

      <label htmlFor="search">Search: </label>
      <input id="search" type="text" />
    </div>
  );
}

export default App;
~~~~~~~

The browser itself doesn't understand JSX. That's why Vite translates it to JavaScript before the browser gets to see it. In a simplified version, this is what happens to our headline from the beginning:

{title="Code Playground",lang="javascript"}
~~~~~~~
// the JSX that we write ...
<h1>Hello {title}</h1>

// ... gets translated to JavaScript by Vite
jsx('h1', { children: ['Hello ', title] })

// ... and gets rendered as HTML by React
<h1>Hello React</h1>
~~~~~~~

The `jsx()` function comes with React and gets imported automatically. You could write your components with such functions yourself, so React does not require you to use JSX at all. However, most people find JSX more intuitive, because it looks like the HTML that shows up in the browser. JSX is also the reason why our file has the *.jsx* extension instead of *.js*: The extension tells Vite and your editor that there is JSX in the file.

Whereas the previous way of thinking was to decouple markup (read: HTML) from logic (read: JavaScript), React puts both together as one unit in a React component. JSX was initially invented for React, but these days other libraries use it as well. Anyway, JSX is one of my favorite things about React. Without any extra templating syntax (except for the curly braces), we are able to use JavaScript in HTML.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_jsx).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_meet-the-react-component...2026_jsx) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_jsx-ts).
* Read more about [JavaScript variables](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Variables) if you are not sure about the difference between `const` and `let`.
* Render more JavaScript values in JSX: a number, a boolean, `null`, and an array of strings. Which of them show up in the browser? You should see the number and all the strings of the array, but without a space between them. A boolean and `null` display nothing.
  * Optional: Try to render a JavaScript array in JSX by using the array's built-in `map()` method to return JSX for each item in the list. If it's too complicated, don't worry, because you will learn more about this soon.

### Interview Questions:

* Question: What is JSX?
  * Answer: A syntax extension for JavaScript which allows us to write HTML in JavaScript and to use JavaScript in this HTML.
* Question: Does the browser understand JSX?
  * Answer: No, a tool like Vite translates it to JavaScript before the browser gets to see it.
* Question: What can you use within the curly braces in JSX?
  * Answer: Every JavaScript expression (e.g. a variable, a calculation, or a function call), but not a statement like an if-statement.
* Question: Why is it `htmlFor` and `className` in JSX instead of `for` and `class`?
  * Answer: Because JSX is closer to JavaScript than to HTML, and `for` and `class` are reserved words in JavaScript.

## When Something Goes Wrong

In the last section, you saw two mistakes which are part of the daily life of every React developer: an error message that covers the whole page and a page that is blank. Since you are typing all the code yourself, more of them will follow. That's nothing to worry about, because most of the time there is a message which tells you what to do. You just have to know where to look for it.

**There is an error message on the page.** In this case, Vite wasn't able to translate your code, usually because a character is missing or there is one too many. The message comes with the file, the line, and a part of your code. It also shows up on the command line where your development server is running. This is the message for the `<input>` tag without the `/` at the end:

{title="Browser",lang="text"}
~~~~~~~
[PARSE_ERROR] Expected corresponding JSX closing tag for 'input'.

[ src/App.jsx:12:7 ]

11 |       <input id="search" type="text">
12 |     </div>

[PARSE_ERROR] Unexpected token. Did you mean `{'}'}` or `&rbrace;`?

[ src/App.jsx:14:1 ]

14 | }
~~~~~~~

I shortened it here, but there are two messages for one mistake, and only the first one helps. So always start with the first message. The numbers tell you where the problem was noticed: line 12, character 7. The mistake itself is often a bit earlier, here in line 11. Once you have fixed it and saved the file, the message disappears on its own.

**The page is blank.** In this case, Vite was able to translate your code, but it failed while it was running in the browser. The message is in the browser's developer tools. Open them with a right-click on the page, select *Inspect*, and go to the *Console* tab. For example, if there is a typo in the name of a variable, let's say `{tilte}` instead of `{title}`, you will find the following message there:

{title="Browser Console",lang="text"}
~~~~~~~
Uncaught ReferenceError: tilte is not defined
~~~~~~~

Next to the message, there is a link to the file and the line of the mistake.

If you are using Safari, open its settings and select *Show features for web developers* in the *Advanced* tab first. Afterward, the menu item is called *Inspect Element*. The messages in this book are the ones from Chrome. Firefox and Safari word some of them differently, but they mean the same. For example, Safari says `Can't find variable: tilte` here.

Rendering a whole object, like you did in the last section, leads to this message:

{title="Browser Console",lang="text"}
~~~~~~~
Uncaught Error: Objects are not valid as a React child
(found: object with keys {greeting, title}).
~~~~~~~

Below the red message, there is a yellow one which recommends adding an error boundary. You can ignore it for now.

**The page looks fine, but something is odd.** Have a look at the *Console* tab there as well. React often knows what's wrong without stopping your application. For example, this is what it tells you about the `for` attribute:

{title="Browser Console",lang="text"}
~~~~~~~
Invalid DOM property `for`. Did you mean `htmlFor`?
~~~~~~~

**There is no message at all.** Then go through the following list:

* Did you save the file?
* Is the development server still running? Check the command line where you started it. If it stopped, start it again with `npm run dev`.
* Did you reload the page? Sometimes the browser holds on to an old mistake which you have already fixed.
* Does the page still ignore your changes? Then stop the development server with `Control + C` and start it again, even if it seems to run.
* Does the linter find something? Run `npm run lint` in a second command line.
* What's different from the author's version? You will find the link to the source code changes in the exercises at the end of every section with code changes.

If none of this helps, copy the message into a search engine or ask an AI what it means. You are most likely not the first person who sees it.

### Exercises:

* Make a few mistakes on purpose and find the message for each of them. Undo every mistake before you continue with the next one:
  * Remove the closing `</div>` tag. Does the message point to the right line? No, this time there is only the message about the unexpected token, and it points to the end of the function. It often means that a closing tag is missing somewhere above.
  * Remove the last line with `export default App;`. Does the application show up again when you bring the line back, or do you have to reload the page?
