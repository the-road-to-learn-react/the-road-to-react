## Requirements

To follow this book, you'll need to be familiar with the basics of web development, i.e. how to use HTML, CSS, and JavaScript. For JavaScript this means that you have worked with variables, functions, arrays, objects, and if/else statements before. You don't need to know all the newer JavaScript features, because we will get to know them along the way. It also helps to understand [APIs](https://www.robinwieruch.de/what-is-an-api-javascript/), as they will be covered in this learning experience. Along with these skills, you'll need the following tools to code with me while reading this book.

### Editor and Terminal

For this learning experience, you will need an editor to write code and a terminal to run commands. For beginners, I recommend using an [IDE](https://bit.ly/3OWCnan), for example [Visual Studio Code](https://code.visualstudio.com/) (also called VSCode), as it's an all-in-one solution that provides an advanced editor with an integrated terminal, and because it's a popular choice among web developers. I have provided a [setup guide](https://www.robinwieruch.de/developer-setup/) to get you started with general web development. It's not part of this book, because it comes with different instructions for Windows and macOS. Optionally, you can also check out my complete [macOS setup guide](https://www.robinwieruch.de/mac-setup-web-development/).

If you have never used a terminal before: It's a window where you type commands instead of clicking buttons. In VSCode, you can open it by selecting *Terminal* and then *New Terminal* from the menu bar. Type a command, press enter, and you will see the output below it. Whenever the book asks you to run a command, this is the place to type it. If there is more than one command, run them one after the other.

If you don't want to set up everything on your local machine, an online editor is also a viable alternative. For example, you can open a [new React project with Vite](https://vite.new/react) on StackBlitz. While such an online editor is a great tool for sharing code, a local machine setup is a better tool for learning the different ways to create a web application. Also, if you want to develop applications professionally, a local setup will be required.

Throughout this learning experience, I will use the term *command line*, which will be used synonymously for the terms *command line tool*, *terminal*, and *integrated terminal*. The same applies to the terms *editor*, *text editor*, and *IDE*, depending on what you decided to use for your setup.

### Node and npm

Before we can begin, you'll need to have [Node and npm](https://nodejs.org/en/) installed. Usually JavaScript runs in the browser. Node is a program that runs JavaScript outside of the browser, for example on your own machine. Our React application will still run in the browser, but the tools that we need for developing it (e.g. Vite) run with Node.

When you install Node, you get npm (node package manager) with it. We'll use npm to install libraries (here: node packages) that you will need along the way. These node packages can be small utilities or whole frameworks. React is a node package too.

On the Node website, choose the version that is marked as LTS (long-term support). At the time of writing, this is Node 26. After the installation, open a new command line and verify the versions of Node and npm:

{title="Command Line",lang="text"}
~~~~~~~
node --version
npm --version
~~~~~~~

Each command should output a version number, for example `v26.15.1` for Node and `11.21.3` for npm. If you don't see a version number, you need to install Node first. If you have already installed Node, make sure that it's either Node 26 or Node 24 (24.15 or newer), because some of the tools that we'll use later in this book need a recent version.

If you're new to npm or need a refresher, this [npm crash course](https://www.robinwieruch.de/npm-crash-course/) I created will get you up to speed. You may also hear about [yarn](https://yarnpkg.com/) and [pnpm](https://pnpm.io/). Both can be used as a replacement for npm. However, I do not recommend using them as a beginner. It's enough to know about your options.

### Git and GitHub

Optionally, I recommend managing your project with **Git** while we go through this book. Git is a version control system, which means that you can save the state of your project (read: commit it) whenever you want. So you can see what changes were made if you make a mistake, or go back to a version that worked. **GitHub** is a website where you can store your projects online. It's a great way to share your code later with other people, but you don't need it for using Git on your own machine.

You can verify whether Git is already installed with `git --version`. If it's not, you can [install it from the Git website](https://git-scm.com/install/). Afterward, tell Git your name and your email. You only have to do this once on your machine, but without it your first commit will most likely fail:

{title="Command Line",lang="text"}
~~~~~~~
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
~~~~~~~

Git saves your name and email with every commit. So if you share your project on GitHub one day, other people will be able to see them.

We don't have a project yet, but we will create it in the next section. Once you have it, come back here and run the following commands in the project's folder:

{title="Command Line",lang="text"}
~~~~~~~
git init
git add .
git commit -m "Setup"
~~~~~~~

The first command creates a Git repository for your project. You need it only once, and you can ignore the hints that it may show you about the name of a branch. The other two commands add all your changes and commit them with a message. Run these two again after every section of this book, each time with a new message (e.g. the name of the section). From the second commit on, Git can show you everything that you have changed between the last two commits:

{title="Command Line",lang="text"}
~~~~~~~
git diff HEAD~1 HEAD
~~~~~~~

If the output fills the whole command line, you can leave it by pressing `q`. If you want to learn more about Git and how to use it with GitHub, I've written a [short guide](https://www.robinwieruch.de/git-essential-commands/) about it.

### Exercises:

* Optional: Read more about [the terminal in VSCode](https://code.visualstudio.com/docs/terminal/getting-started).
* Optional: Read more about [the first-time setup of Git](https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup).
