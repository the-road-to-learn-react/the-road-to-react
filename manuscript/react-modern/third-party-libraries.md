## Third-Party Libraries in React

So far, we have used the browser's native `fetch()` function to perform requests to the Hacker News API. It does the job, and because it comes with every browser, there is nothing to install. However, there are many libraries out there which solve such everyday problems in a more convenient way. In this section, you will learn how to add a third-party library to your project by replacing `fetch()` with a popular library called [axios](https://github.com/axios/axios).

Why would anyone use a library if the browser can do it too? There are two reasons in our case. First, we had to check `response.ok` ourselves, because the promise from `fetch()` doesn't reject if the server responds with an error. It's easy to forget this check. With axios, the promise rejects in this case without any help from us. And second, there is less code to write, because axios also turns the JSON into a JavaScript object for you. In addition, axios is used in many projects, so you will most likely come across it at work.

If you know how to install axios via npm and how to use it as a replacement for `fetch()`, go ahead and implement it yourself. Otherwise, the book will guide you through the implementation. First, install axios from the command line. If your development server is running there, open a second command line and navigate to your project's folder:

{title="Command Line",lang="text"}
~~~~~~~
npm install axios
~~~~~~~

Afterward, you will find axios in the `dependencies` of your *package.json* file next to React. Second, import axios in the file of your App component:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
# leanpub-start-insert
import axios from 'axios';
# leanpub-end-insert

...
~~~~~~~

If the message `Failed to resolve import "axios" from "src/App.jsx"` covers the page, axios isn't installed yet. The message may stay there after the installation, so reload the page in this case.

Third, use `axios.get()` instead of `fetch()`. It takes the URL as an argument and returns a promise as well. Delete the whole first `then()` with the check for `response.ok` and the `response.json()`, because axios does both for us. Only the payload needs a small change:

{title="src/App.jsx",lang="javascript"}
~~~~~~~
function App() {
  ...

  const handleFetchStories = useCallback(() => {
    if (!search.term) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

# leanpub-start-insert
    axios
      .get(getUrl(search))
# leanpub-end-insert
      .then((result) => {
        dispatchStories({
          type: 'STORIES_FETCH_SUCCESS',
# leanpub-start-insert
          payload: result.data.hits,
# leanpub-end-insert
        });
      })
      .catch((error) => {
        console.error(error);
        dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
      });
  }, [search]);

  ...
}
~~~~~~~

The `result` is the whole response, and axios puts the JavaScript object with the `hits` into its `data` property. This `data` has nothing to do with the `data` in our `stories` state. They just happen to have the same name. If you forget this change, you will see a blank page, and the console says `Cannot read properties of undefined (reading 'map')`.

For a user, the application works the same way. To see that the errors are still covered, add `page=x&` to the `API_ENDPOINT` again, like we did when we used `fetch()` for the first time:

{title="Code Playground",lang="javascript"}
~~~~~~~
const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?page=x&tags=story&query=';
~~~~~~~

The page shows "Something went wrong ...", and there is an `AxiosError: Request failed with status code 400` in the console, this time without a check of our own. Undo this change afterward. Keep in mind that axios cannot know about every failure though. For example, if a server sends a maintenance page with a status code for success, there is no error for axios, but there are no `hits` either.

The `get()` stands for an [HTTP GET request](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/GET), which is used to read data. It's what `fetch()` does by default too. If you want to send data to an API, for example to create a new story, you need a POST request with `axios.post()`.

So should you always use axios? No. For an application like ours, `fetch()` with a check for `response.ok` is just as good. We will continue with axios, but whenever you want to install a library, ask yourself whether it saves you enough work to be worth it.

This question is about more than convenience, because every library is code from someone else that runs on your machine and in your application. On 31 March 2026, an attacker took over the npm account of axios' lead maintainer and [published two versions with malware](https://github.com/axios/axios/issues/10636), 1.14.1 and 0.30.4. They were removed after about three hours. The versions that you get today are not affected, but it can happen to every library. There are a few things that you can do about it:

* Keep the *package-lock.json* file and add it to your Git repository. It makes sure that everybody on the team installs the same versions, and not one that has just been published.
* Don't be the first one to install a new version. When you add the next library to a project, put `--min-release-age=7` at the end of the `npm install` command, and npm only takes versions which are older than seven days. The two versions from above were gone long before that.
* Run `npm audit` from time to time. It tells you about known security problems in your dependencies.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_third-party-libraries).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_explicit-data-fetching...2026_third-party-libraries) from this section.
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_third-party-libraries-ts).
* Read more about [the first steps with axios](https://axios.rest/pages/getting-started/first-steps). The examples there use `await`, which we will get to know in the next section.
* Optional: Read more about [popular libraries in React](https://www.robinwieruch.de/react-libraries/).
* Run `npm audit` on the command line and check what it says about your project.

### Interview Questions:

* Question: How do you add a third-party library to a React project?
  * Answer: By installing it with `npm install` on the command line and importing it in the file where you need it.
* Question: What is the difference between axios and `fetch()` if the server responds with an error?
  * Answer: The promise from axios rejects, so the error ends up in the `catch()`. The promise from `fetch()` doesn't reject, so you have to check `response.ok` yourself.
* Question: Why would you use `fetch()` instead of axios?
  * Answer: It comes with the browser, so there is no dependency that you have to install and keep up to date.
* Question: Why should you add the *package-lock.json* file to your Git repository?
  * Answer: Because it contains the exact versions of all dependencies, so that everybody on the team installs the same ones.
