## Setting up a React Project

As mentioned before, we'll use [Vite](https://bit.ly/3BsG1TH) to set up our React application. Vite, a French word which translates to "quick", is a modern build tool for web frameworks and libraries (e.g. React). It comes with sensible defaults (read: built-in configuration) and can be extended for specific use cases (e.g. SVGs, linting, TypeScript) later on. The core of Vite consists of two parts. The development server runs your React application on your local machine while you are working on it (read: development environment). The bundler outputs highly optimized files for the application that your users will see in the end (read: production environment).

There are two ways to create a React project with Vite. The way I would recommend is creating the project on your local machine, because then you can work on it in your own editor. If you cannot or don't want to install anything, you can use an [online editor](https://vite.new/react) instead. The link opens a new React project with Vite on StackBlitz. It installs and starts the project for you, so you can jump to the project structure below. If you are only reading at the moment, without a computer by your side, continue with the section Meet the React Component and come back here later.

Since the online editor works out of the box, we will focus on the setup for your local machine in this section. In the previous section, you installed Node and npm. The latter enables you to install third-party dependencies (read: libraries, frameworks, etc.) from the command line. So open your command line tool and move to a folder where you want to create your React project. As a crash course for navigating on the command line:

* use `pwd` (on Windows: `cd`) to display the current folder
* use `ls` (on Windows: `dir`) to display all folders and files in the current folder
* use `mkdir <folder_name>` to create a folder
* use `cd <folder_name>` to move into a folder
* use `cd ..` to move one folder up

After navigating to the folder where you want to create your React project, type the following command. We'll refer to this project as *hacker-stories*, but you may choose any project name you like:

{title="Command Line",lang="text"}
~~~~~~~
npm create vite@latest hacker-stories -- --template react
~~~~~~~

Don't leave out the two dashes `--` in the middle. They tell npm that everything after them is meant for Vite. That's how Vite finds out that we want to have a project with React (here: `--template react`).

If npm asks whether it's okay to install `create-vite`, confirm it by pressing enter. Afterward, Vite asks you a few questions. You can select an answer with the arrow keys and confirm it with enter. These are the answers for this book:

* **Which linter to use?** Oxlint, which is already selected. A linter checks your code for common mistakes. The alternative ESLint does the same job, but it comes with another configuration file and other messages.
* **Add Vite DevTools?** No, which is already selected. These are additional tools for looking into Vite itself. We won't need them.
* **Install with npm and start now?** No, which means that you have to switch from *Yes* to *No* here. With *Yes*, Vite would install and start the project for you, so you could skip the three commands below. However, it's good to know them, so let's run them ourselves.

If Vite asks you to select a framework, don't confirm the selected answer, because you would get a project without React. Most likely the two dashes in the middle of the command are missing. Press `Control + C` to cancel, and type the command again. If the question still shows up, select *React* and then *JavaScript* yourself. For any other question from a newer version of Vite, you can go with the answer that's already selected.

In the end, the command line shows you what to do next: navigate into the project's folder, install all the third-party dependencies of the project, and run it on your machine:

{title="Command Line",lang="text"}
~~~~~~~
cd hacker-stories
npm install
npm run dev
~~~~~~~

The installation may take a moment. Don't worry if npm prints a few lines which start with `npm warn` during the installation. Only a line which starts with `npm error` tells you that something went wrong. If it says `Could not read package.json`, you are not in your project's folder yet, so run `cd hacker-stories` first. And if you see `vite: command not found`, you have skipped the `npm install` command. After the last command, the command line should output a URL where you can find your project running in the browser:

{title="Command Line",lang="text"}
~~~~~~~
VITE v8.4.6  ready in 1290 ms

Local:   http://localhost:5173/
~~~~~~~

Open the browser with the given URL and verify that you can see the React project running there. It's a demo page from Vite with a few logos, a button which counts your clicks, and some links.

Note that the command line doesn't accept a new command now, because the development server is still running in there. Keep it running while you are working on your project. If you need to run another command, open a second command line (in VSCode: *Terminal* and then *New Terminal* again) and navigate to your project's folder there. If you want to stop the development server, press `Control + C`. And if you want to start it again the next day, navigate to your project's folder and run `npm run dev`. You don't need the other commands again.

Optionally, you can use TypeScript (read: JavaScript extended with types) from the start if you already feel confident with it. In this case, use `--template react-ts` instead of `--template react` for the first command. Keep in mind that only your editor and `npm run build` report type errors, not the development server. The book itself uses JavaScript until we get to the TypeScript section, but you will find the same code in TypeScript at the end of each section with code changes.

We will continue developing this project in the next sections. For the rest of this section, we will go through the project structure and the scripts (e.g. `npm run dev`). At the end, you can save the project with Git. If you don't use it, the undo function of your editor is enough whenever the book asks you to undo a change.

## Project Structure

First, let's open the project in your editor. In VSCode, select *File* and then *Open Folder* from the menu bar and choose the *hacker-stories* folder. If you open a new terminal in VSCode afterward, it already starts in this folder, so you can run `npm run dev` there in case the development server isn't running anymore. This is the folder structure that you should see, or a variation of it depending on the Vite version:

{title="Project Structure",lang="text"}
~~~~~~~
hacker-stories/
--node_modules/
--public/
----favicon.svg
----icons.svg
--src/
----assets/
------hero.png
------react.svg
------vite.svg
----App.css
----App.jsx
----index.css
----main.jsx
--.gitignore
--.oxlintrc.json
--index.html
--package-lock.json
--package.json
--README.md
--vite.config.js
~~~~~~~

There are three files which matter for us in the beginning. In the order in which they are used:

* **index.html:** The HTML that is displayed in the browser when starting the project. If you open it, you shouldn't see much content though. However, you should see a script tag which links to the next file.
* **src/main.jsx:** The entry point to the React world. We will have a closer look at this file in a later section.
* **src/App.jsx:** The file where we will implement our React components. It will be used for your entire application in the beginning, but later you may want to split up your React components into multiple files, where each file maintains one or more components on its own. We will get to this point later.

And this is a breakdown of the other folders and files. You don't need to remember all of it:

* **package.json:** This file shows you a list of all third-party dependencies (read: node packages, which are located in the *node_modules/* folder) and other essential project configuration related to Node and npm.
* **package-lock.json:** This file tells npm the exact version of every node package that has been installed. We'll not touch this file.
* **node_modules/:** This folder contains all node packages that have been installed. Since we used Vite to create our React application, there are various node packages (e.g. React) already installed for us. We'll not touch this folder.
* **.gitignore:** This file lists all folders and files that shouldn't be added to your Git repository, because they should only be located on your local machine. The *node_modules/* folder is one example. It is enough to share the *package.json* and *package-lock.json* files with other developers on the team, so they can install the dependencies on their end with `npm install` without having to share the entire *node_modules/* folder with everybody.
* **vite.config.js:** A file to configure Vite. If you open it, you should see Vite's React plugin showing up there. If you used Vite with another framework, you would see the plugin of this framework instead.
* **.oxlintrc.json:** A file to configure Oxlint, the linter that we chose when creating the project.
* **public/:** This folder holds static files for the project, like a [favicon](https://bit.ly/3QvRupG) which is shown in the browser's tab.
* **src/index.css** and **src/App.css:** The files to style your overall application and its components. Both come with styles for the demo page.
* **src/assets/:** The images of the demo page.

## npm Scripts

After you have learned about the folder and file structure of your React project, let's go through the available commands. All your project-specific commands can be found in your *package.json* file under the `scripts` property. They may look similar to these depending on your Vite version (the `...` stands for the rest of the file):

{title="package.json",lang="javascript"}
~~~~~~~
{
  ...
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  ...
}
~~~~~~~

These scripts are executed with the `npm run <script>` command on the command line, always in the project's folder. The commands are as follows:

{title="Command Line",lang="text"}
~~~~~~~
# Runs the application locally for the browser
npm run dev

# Checks the code for common mistakes
npm run lint

# Builds the application for production
npm run build

# Runs the production-ready build locally
npm run preview
~~~~~~~

The lines which start with a `#` are only comments, so you don't need to type them. You already know the first command. Whenever we change something in our source code throughout the coming sections, make sure to check the result in your browser to get visual feedback. The second command prints the mistakes that the linter finds in your code. For our new project, the output should be `Found 0 warnings and 0 errors.`

The last two commands belong together. While `npm run build` creates the production-ready files, `npm run preview` allows you to test them on your local machine. In order to make it work, you have to execute `npm run build` before running `npm run preview`, otherwise the browser will tell you that it cannot find the page. Both `npm run dev` and `npm run preview` should show you the same application in the browser. However, what you see with `npm run dev` is not optimized for production, so it should only be used while you are developing the application. We will need the production-ready files when we deploy the application at the end of this book.

## Git Repository

If you decided to use Git, this is the moment to save the state of your project for the first time. The development server keeps its command line busy, so use a second one in your project's folder. First, tell Git your name and your email. You only have to do this once on your machine, but without it your first commit will most likely fail:

{title="Command Line",lang="text"}
~~~~~~~
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
~~~~~~~

Git saves your name and email with every commit. So if you share your project on GitHub one day, other people will be able to see them.

Next, run the following commands:

{title="Command Line",lang="text"}
~~~~~~~
git init
git add .
git commit -m "Setup"
~~~~~~~

The first command creates a Git repository for your project. You need it only once, and you can ignore the hints that it may show you about the name of a branch. The other two commands add all your changes and commit them with a message. Run these two again after every section of this book, each time with a new message (e.g. the name of the section). You cannot run the next command yet, because it needs two commits. But from the second commit on, it shows you everything that you have changed between the last two commits:

{title="Command Line",lang="text"}
~~~~~~~
git diff HEAD~1 HEAD
~~~~~~~

If the output fills the whole command line, you can leave it by pressing `q`.

If you commit before you start with the exercises of a section, you can throw away your changes afterward: `git restore .` brings every file that you have changed back to your last commit. New files stay there, so delete them by hand. Be careful with this command, because you cannot undo it.

If you want to learn more about Git and how to use it with GitHub, I've written a [short guide](https://www.robinwieruch.de/git-essential-commands/) about it.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_setup).
  * Optional: If you are using TypeScript, check out the author's source code [here](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_setup-ts).
* Try the npm scripts yourself:
  * Start your React application with `npm run dev` on the command line and check it out in the browser. Stop it by pressing `Control + C` and see what the browser shows when you reload the page.
  * Run the `npm run build` script and verify that a *dist/* folder was added to your project. Afterward, run `npm run preview` and open the URL from the command line to see the production-ready application in the browser.
* Optional: Read more about [the first-time setup of Git](https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup).
* Optional: Read more about [getting started with Vite](https://bit.ly/3RPAZWz).
* Optional: Read more about [how to start a React project](https://www.robinwieruch.de/react-starter/).

### Interview Questions:

* Question: What does Vite do for a React application?
  * Answer: It runs the application with a development server while you are working on it, and it bundles the application into optimized files for production.
* Question: What is the difference between `npm run dev` and `npm run build`?
  * Answer: The former starts a development server for working on the application. The latter creates the optimized files for production in the *dist/* folder.
* Question: Why don't you share the *node_modules/* folder with other developers?
  * Answer: Because everybody can install the same node packages with `npm install`. The *package.json* and *package-lock.json* files tell npm which packages and versions to install.
