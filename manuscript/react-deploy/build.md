# Deploying a React Application

Now it's time to get out into the world with your React application. There are many ways to deploy a React application to production, and many competing providers that offer this service. We'll keep it simple here by narrowing it down to one provider. Afterward, you'll be equipped to check out other hosting providers on your own.

## Build Process

So far, everything we've done has been the *development stage* of the application. The development server takes our source code, translates it for the browser, and serves it on localhost, which means on your own machine. As a result, our application isn't available for anyone else.

The next step is to take the application to the *production stage* by putting it on a remote server. This is called **deployment**. Before we can do this, the source code needs to be packaged into a few files which every browser understands. This is the job of Vite's bundler, which you know from the setup of the project: It puts our files and all the libraries together and leaves out what isn't needed in production (e.g. the tests and the messages which help you during development). In addition, there is a process called **minification** at work, which removes all the spaces and shortens the names of variables, so that the code size gets smaller.

You have already run the script for it in the beginning of the book. Let's do it again and see what comes out of it this time:

{title="Command Line",lang="text"}
~~~~~~~
npm run build
~~~~~~~

Since the TypeScript section, this script does two things. First, it checks the types with `tsc -b`. If there is a mistake, it stops here, so you cannot deploy it by accident. And second, Vite bundles the application. The output should look similar to this:

{title="Command Line",lang="text"}
~~~~~~~
dist/index.html                   0.46 kB │ gzip:  0.29 kB
dist/assets/index-DOSkhulL.css    0.02 kB │ gzip:  0.04 kB
dist/assets/index-DBDEeNiB.js   288.17 kB │ gzip: 93.50 kB

✓ built in 753ms
~~~~~~~

If there is also a message about `PLUGIN_TIMINGS`, you can ignore it. It only tells you which part of the build took the most time.

The result is a *dist/* folder in your project (short for distribution) with everything that your users need:

* **index.html:** The same small HTML file as in your project, but the script tag links to the bundled JavaScript file now.
* **assets/index-DBDEeNiB.js:** All our components, React, and axios in one JavaScript file. Open it in your editor to see what minification means. It's about 288 kB large, but a server usually sends it compressed (read: gzip), so there are only about 94 kB to download.
* **assets/index-DOSkhulL.css:** The CSS from our *src/index.css* file. If you kept one of the styled versions, there is more in it.
* **favicon.svg:** The icon from the *public/* folder. All files in this folder are copied as they are.

The cryptic part in the names is called a **hash**. It's computed from the content of the file, so it will be different on your machine if your code is not exactly the same as mine. Browsers like to keep files, so that they don't have to download them for every visit. If you change your code, the file gets another name, and the browser of your user knows that it has to download the new version.

There is one consequence of all this that you should keep in mind: Everything in the *dist/* folder is sent to the browser of your users, and everybody can read it there. So never put a password or a secret key for an API into the source code of a React application.

What happens if you open the *dist/index.html* file with a double-click? You will see a blank page, because the browser doesn't load our JavaScript file this way. It needs a server which delivers the files. You could take the *dist/* folder to a hosting provider now, but let's use a local server first to see whether everything works:

{title="Command Line",lang="text"}
~~~~~~~
npm run preview
~~~~~~~

Open the URL from the command line, which is `http://localhost:4173/` this time. You should see the same application, but this is the version that your users will get. For example, open the *Network* tab in the browser's developer tools and reload the page: There is only one request for the stories, because Strict Mode doesn't run our effect twice in production.

In contrast to `npm run dev`, a change in your source code doesn't show up here. The preview only serves what's in the *dist/* folder. So after every change, you have to run `npm run build` again and reload the page.

If you want to see your application on your phone, stop the preview with `Control + C` and start it again in the following way. The first two dashes tell npm that the rest is meant for Vite:

{title="Command Line",lang="text"}
~~~~~~~
npm run preview -- --host
~~~~~~~

Now the command line shows a second URL next to the word "Network". You can open it on every device in the same Wi-Fi, as long as your computer is running and its firewall allows it. For the rest of the world, we need a real server, and that's what the next section is about.

### Exercises:

* The browser tab still says "hacker-stories". Change the `<title>` in the *index.html* file to something nicer before you show the application to your friends. Which commands do you have to run until you see it in the preview?
* Add a type error to your source code on purpose and run `npm run build`. Does it still update the *dist/* folder? Undo your change afterward.
* Change the headline, build the application again, and compare the name of the JavaScript file with the one from before. Undo your change afterward.
* Optional: Read more about [building for production with Vite](https://vite.dev/guide/build).

### Interview Questions:

* Question: What does the build process do with your source code?
  * Answer: It bundles the source code and the libraries into a few optimized files for the browser. Tests and messages for developers are left out, and the rest gets minified.
* Question: Why is there a hash in the file names?
  * Answer: The hash depends on the content of the file. If the content changes, the name changes too, so the browser downloads the new version instead of using the old one that it has kept.
* Question: Why doesn't a change in the source code show up in `npm run preview`?
  * Answer: It only serves the files from the *dist/* folder. You have to run `npm run build` again to update them.
* Question: Can you hide a secret key in a React application?
  * Answer: No, because all the code is sent to the browser, where everybody can read it.
