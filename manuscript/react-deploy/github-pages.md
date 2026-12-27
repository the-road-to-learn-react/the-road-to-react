## Deploy to GitHub Pages

After we've built a full-fledged application in React, the final step is deployment. It brings your ideas into the world, because other people can use what you have built. We will use **GitHub Pages** for it. It's a service from GitHub which puts the files of a website online for free, as long as your repository is public (read: everybody can see your code). GitHub Pages can only deliver files, it doesn't run any code of ours on a server. That's all we need, because our *dist/* folder is nothing but files, and the stories come from the Hacker News API.

In the end, your application will have an address like this one, where `<username>` is your name on GitHub:

{title="Browser",lang="text"}
~~~~~~~
https://<username>.github.io/hacker-stories/
~~~~~~~

We will get there in three steps: push the project to GitHub, prepare it for its new address, and let GitHub build and deploy it with every push.

### Push the Project to GitHub

If you haven't used Git so far, go back to the end of the requirements section now, which explains how to install it. Afterward, the end of the setup section shows you how to tell Git your name and save your project with a first commit. If you have been using it all along, make sure that your latest changes are committed, and that you are not on the branch of a side path anymore. You can see it with `git branch`, where a star marks the current branch. If your latest code is still on such a branch, for example because you kept the styled application, bring it to your own branch first: Run `git switch main` (or `master`), and then `git merge` with the name of the one branch that you want to keep (e.g. `git merge styling`).

Next, you need an account on [GitHub](https://github.com/). Once you are signed in, click the plus icon in the upper-right corner and select *New repository*. Then fill out the form:

* **Owner:** Your own name, in case it isn't selected already.
* **Repository name:** `hacker-stories`. You can choose another name, but remember it, because we will need it twice.
* **Visibility:** *Public*. With a free account, GitHub Pages only works for public repositories.
* Leave everything else as it is. In particular, don't add a README, a *.gitignore* file, or a license, because your project already has its own files.

Click *Create repository*. GitHub shows you a page with a few commands for your new and still empty repository. The ones we need are for pushing an existing repository. Run them in your project's folder, but replace `<username>` with your name on GitHub, and `hacker-stories` in case you have chosen another name. If GitHub shows you an address which starts with `git@`, use the one from the book:

{title="Command Line",lang="text"}
~~~~~~~
git remote add origin https://github.com/<username>/hacker-stories.git
git branch -m main
git push -u origin main
~~~~~~~

The first command tells Git where the repository on GitHub is, and gives this place the short name `origin`. The second one names your current branch `main`. Depending on your version of Git, it may have had this name already, or it was called `master`. GitHub writes the command with a capital `-M`, which would replace another branch with this name without asking, so the small one is safer. And the third one uploads all your commits. You only need the `-u` for the first time. It connects your branch with the one on GitHub, so from now on `git push` is enough.

With the first push, GitHub wants to know who you are. If you are on Windows, a window should open where you can sign in, because the needed tool comes with Git. If the command line asks you for a password instead, don't be surprised that the password of your account doesn't work there. GitHub doesn't accept it anymore. In this case, install the [GitHub CLI](https://cli.github.com/), run `gh auth login`, and choose *GitHub.com*, *HTTPS*, *Yes* for authenticating Git, and the login with a web browser. Afterward, push again. You can find the details in [GitHub's documentation](https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git).

If the push says `Repository not found`, there is most likely a typo in the address. Running the first command again doesn't help, because it only says `error: remote origin already exists.` Copy the address from the page on GitHub, change it with the following command, and push again:

{title="Command Line",lang="text"}
~~~~~~~
git remote set-url origin https://github.com/<username>/hacker-stories.git
git push -u origin main
~~~~~~~

Reload the page on GitHub. You should see the files of your project there, except for the *node_modules/* and *dist/* folders, because they are listed in the *.gitignore* file.

### Prepare the Project for Its Address

If we deployed the *dist/* folder as it is, we would see a blank page. Have a look at the *dist/index.html* file from the last section to find out why:

{title="dist/index.html",lang="html"}
~~~~~~~
<script type="module" crossorigin src="/assets/index-DBDEeNiB.js"></script>
~~~~~~~

The path starts with a `/`, so the browser looks for the file directly after the domain, here `https://<username>.github.io/assets/...`. But our application isn't there. It's one level deeper, in `/hacker-stories/`, because every one of your repositories can have its own page. The browser gets a 404 for the JavaScript file, and without JavaScript there is no React.

Vite has an option for this case, which is called `base`. It's the path where the application lives, and Vite puts it in front of all the paths in the *dist/* folder:

{title="vite.config.ts",lang="javascript"}
~~~~~~~
...

export default defineConfig({
# leanpub-start-insert
  base: '/hacker-stories/',
# leanpub-end-insert
  ...
})
~~~~~~~

The `base` has to be the name of your repository, spelled exactly the same, with a slash on both sides. If you have chosen another name on GitHub, use this one.

The change affects your own machine as well. When you run `npm run dev` the next time, the URL on the command line is `http://localhost:5173/hacker-stories/`. This way, you will notice a wrong path while you are developing. You can see the same with `npm run build` and `npm run preview`.

### Let GitHub Build and Deploy

We could build the application on our machine and upload the *dist/* folder. But then we would have to do it again after every change, and sooner or later we would forget to run the tests before. It's better to let a machine do it. GitHub offers such machines with a service called **GitHub Actions**: You write down in a file what should be done, and GitHub does it whenever you push your code. Such a file is called a **workflow**.

First, tell GitHub Pages that the files will come from a workflow. Open your repository on GitHub and click *Settings* in the row below its name. In the sidebar, click *Pages*. Under *Build and deployment*, there is a menu with the name *Source*. Select *GitHub Actions* there. GitHub may suggest a few templates now, but we don't need them, because we write the file ourselves.

Second, create a new file in your project. GitHub only finds it if it's in the *.github/workflows/* folder, so mind the dot and the spelling. In VSCode, you can type the whole path as the name of a new file next to your *package.json* file, and the folders are created for you. The name of the file itself is up to you:

{title=".github/workflows/deploy.yml",lang="yaml"}
~~~~~~~
# leanpub-start-insert
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist
      - uses: actions/deploy-pages@v5
        id: deployment
# leanpub-end-insert
~~~~~~~

This isn't JavaScript, but a format called **YAML**, which is often used for configuration. If you have never seen it before, think of it as a JavaScript object without the curly braces. Each line has a name and a value with a colon in between. The indentation tells what belongs to what, so the number of spaces matters, and tabs are not allowed. Lines which start with a dash are the items of a list.

Let's go through the file from top to bottom. The first part is about when it runs and what it is allowed to do:

* `name` is the title of the workflow. You will see it on GitHub.
* `on` says when the workflow runs: with every `push` to the `main` branch. The second entry, `workflow_dispatch`, adds a button on GitHub for starting it by hand.
* `permissions` is what the workflow may do in your name. It can read your code (`contents`) and write to GitHub Pages (`pages`). The `id-token` lets it prove to GitHub Pages that the files really come from this workflow.
* `concurrency` takes care of two pushes in a short time. Both runs belong to the same group, so the newer one cancels the older one.

The second part is the work itself. A workflow has one or more `jobs`, and ours has only one with the name `deploy`:

* `runs-on` is the kind of machine that GitHub starts for us, here one with the latest version of Ubuntu, which is a Linux system. It's empty in the beginning and gets thrown away at the end.
* `environment` is the place we deploy to. GitHub shows its `url` next to the job. The `${{ }}` is a placeholder, similar to the `${}` in a template literal. The value comes from the step with the `id` called `deployment`, which is the last line of the file.
* `steps` is the list of things to do, one after the other. A step with `run` is a command, just like on your command line. A step with `uses` is an action (read: a ready-made step which somebody else has written). The part after the `@` is its version, and what's below `with` are its options.

And these are the steps in plain words:

* `actions/checkout` copies your repository to the machine.
* `actions/setup-node` installs the LTS version of Node. With `cache`, GitHub keeps the downloaded node packages for the next run.
* `npm ci` installs the dependencies. In contrast to `npm install`, it takes exactly the versions from the *package-lock.json* file and never changes this file.
* `npm run lint`, `npm test`, and `npm run build` are our own scripts. If one of them fails, the workflow stops, and your users keep the version that they already have. You don't need to change the test script, because Vitest doesn't wait for changes on such a machine.
* `actions/configure-pages` checks that GitHub Pages is switched on, `actions/upload-pages-artifact` packs the *dist/* folder, and `actions/deploy-pages` puts it online.

Remember what you have read about third-party libraries, because an action is code from someone else too. All of these come from GitHub itself. If you use one from somebody else, look at who is behind it first.

Third, commit the two changed files and push them:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "GitHub Pages"
git push
~~~~~~~

On GitHub, open the *Actions* tab of your repository. There should be a run with the message of your commit. Click it, and then click the job to watch the steps. This may take a few minutes. Once there is a green check mark, go to *Settings* and then to *Pages* again, where you will find the address of your application. It can take up to ten minutes until the page is there.

That was the last step, and your React application is online! Send the link to your friends, or open it on your phone. From now on, every push to the `main` branch updates it. If you still see the old version after the run is done, reload the page, because the browser may keep it for a few minutes. And if you ever break something, the tests will most likely stop it before your users see it.

### When the Deployment Goes Wrong

* **The push gets rejected with a message about the `workflow` scope:** Your computer uses an older login for GitHub, which isn't allowed to change workflows. Install the [GitHub CLI](https://cli.github.com/), run `gh auth login` as described above, and push again.
* **There is no run in the *Actions* tab:** Check the path of the file, *.github/workflows/deploy.yml*. Also, the name of your branch has to be the one in the file. You can see it with `git branch`.
* **The run has a red cross:** Click it to see which step failed. If it's one of our scripts, run the same command on your machine. If it's `configure-pages`, the *Source* isn't set to *GitHub Actions* yet. Do it now, and then select *Re-run jobs* and *Re-run all jobs* in the upper-right corner of the run.
* **The page is blank:** Compare the `base` in your *vite.config.ts* file with the name of your repository. You will find a 404 for the JavaScript file in the console of the browser's developer tools.
* **The page says 404:** Check the address, which has to end with the name of your repository, spelled exactly the same. Otherwise, give it a few more minutes.

GitHub Pages is a good fit for learning projects and demos, but GitHub doesn't allow using it for an online business. There are many other providers for a React application, for example Netlify, Vercel, and Cloudflare. You will find instructions for them in [Vite's documentation](https://vite.dev/guide/static-deploy). Most of them give your application an address of its own without a folder at the end. If you go there, remove the `base` again.

### Exercises:

* Compare your source code against the author's [source code](https://github.com/the-road-to-learn-react/hacker-stories/tree/2026_github-pages).
  * Recap all the [source code changes](https://github.com/the-road-to-learn-react/hacker-stories/compare/2026_performance...2026_github-pages) from this section.
* Change something that you can see on the page, for example the `<title>` in the *index.html* file. Commit and push it, and watch how it gets online without any further work.
* Change the headline in the App component without changing the test for it, and push it. What happens to the run and what happens to your page? Undo your change afterward, then commit and push again.
* Optional: Read more about [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions).
* Optional: If you own a domain, [connect it to your page](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site). What do you have to change in the *vite.config.ts* file for it?

### Interview Questions:

* Question: Why can GitHub Pages host a React application without running any code on a server?
  * Answer: The build creates HTML, CSS, and JavaScript files. The server only has to deliver them, and React runs in the browser.
* Question: What is the `base` in the Vite configuration for?
  * Answer: It's the path where the application lives, if it's not directly after the domain. Without it, the browser looks for the JavaScript file in the wrong place, and the page is blank.
* Question: What is the difference between `npm install` and `npm ci`?
  * Answer: The latter installs exactly the versions from the *package-lock.json* file and never changes this file. So every machine gets the same dependencies.
* Question: What is the benefit of deploying with a workflow instead of by hand?
  * Answer: It runs with every push and always does the same steps. If the linter, a test, or the build fails, the broken version doesn't get deployed.
