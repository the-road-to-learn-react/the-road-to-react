# A Roadmap for React

So far, you have learned everything that you need to know about React's fundamentals. With this knowledge, you *could* take a break from this book and create a small React application yourself. There will for sure be questions popping up, but you can always go back to the fundamentals and find the answers there. My favorite approach: Learn the fundamentals, learn how to connect to an API, find an API that delivers data which you are personally interested in, and build something with it! In the end, learning React is best done by getting your hands dirty.

Whether you take this break or not, our own application isn't finished yet. There is one path to its end, and every section on this path continues with the code from the section before, just like you are used to:

![](images/react-roadmap.png)

This is what you can expect along the way:

* **Real-world features:** We will sort the stories, remember the last searches, and load more stories with the click of a button. There isn't much new to learn about React here. Instead, you will apply everything that you already know to larger tasks.
* **Project structure:** By then, the *src/App.jsx* file will have become quite long, so we will split it up into multiple files.
* **Testing** and **TypeScript:** Tests tell us whether our application still works after we have changed something, and types find many mistakes before we even run it. From the TypeScript section on, the book continues with TypeScript instead of JavaScript.
* **Performance:** We will see which components re-render without a reason, and let React Compiler take care of it.
* **Build and GitHub Pages:** Finally, we will deploy the application, so that you can send a link to your friends.

## Side Paths

Three parts of the book are optional. You can read them when you get there, come back to them later, or skip them:

* **Styling:** There are different ways to style a React application, and you will only need one of them. If you skip this part, the application works just as well, but it stays as plain as it is now.
* **Performance by hand:** React Compiler does its work without us. As a part of the performance section, you can learn how to do the same yourself, because this is what you will find in many existing projects.
* **TanStack Query:** This popular library takes care of remote data. It replaces a good part of the code that we have written ourselves, and it solves a few problems that we have left open.

After each of them, the book continues with the code from before the side path. So you need a way to get back. If you use Git, that's what branches are for. A branch lets you change your project without losing the version that you started from. Before you start with a side path, commit your changes as usual, and then create a branch with a name of your choice:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "Project Structure"
git switch -c styling
~~~~~~~

If Git says `nothing to commit`, everything is saved already. From here, you can change whatever you want. When you are done with the side path, stop the development server, commit your changes again, and then go back to where you came from:

{title="Command Line",lang="text"}
~~~~~~~
git add .
git commit -m "Styling"
git switch -
npm install
~~~~~~~

The dash in `git switch -` stands for the previous branch, so your files look the same as before the side path. The last command is only necessary if you have installed a library on the way. Nothing is lost: With `git switch styling` followed by `npm install`, you can go back to the other version whenever you want.

If you don't use Git, work in a copy of your project's folder instead: Stop the development server, copy the folder, open the copy in your editor, and start the server there. You don't need to run `npm install`, because the *node_modules* folder is copied too. When you are done with the side path, go back to your original folder in the same way. Or continue with my source code. For example, the styling part starts after the section about the project structure, so you would open the source code link at the end of that section. On GitHub, click on *Code* and then on *Download ZIP*, unzip the file, and run `npm install` and `npm run dev` in the new folder.

By the way, if you like the styled application better, you can keep it, because the following sections work with it too. Your components will just have a few more attributes than the ones in the book. If you use Git, bring the changes from the side path to your own branch: Commit them, go back with `git switch -`, run `git merge styling`, and then `npm install`. If you have two styled versions on two branches, merge only one of them. If you don't use Git, just stay in the copy.

## Beyond This Book

I kept the selection of topics to a minimum on purpose, because otherwise this book would be a never-ending story. There is one feature of React which you may miss: React Context. It passes information to components deep down in the component tree without using props for every component in between. Our application is too small to show the problem that it solves. So it would be a premature optimization in the eyes of an experienced developer, and an obstacle in the eyes of a beginner. However, you will come across it in almost every larger React application, so I recommend reading about [React Context](https://react.dev/learn/passing-data-deeply-with-context) and [React's useContext Hook](https://www.robinwieruch.de/react-usecontext-hook/) once you have finished the book.

The same goes for React's ecosystem, which is huge. Every year I sum up [the most popular libraries](https://www.robinwieruch.de/react-libraries/) for all kinds of tasks. And if you are already curious about frameworks like Next.js, I will come back to them at the end of the book. Our path prepares you for all of it.

We've reached the middle of The Road to React, and I hope you have enjoyed it so far. If you like the book, it would mean a lot to me if you shared it with your friends who are interested in learning React. Also, a review on [Amazon](https://www.amazon.com/dp/B077HJFCQX) or [Goodreads](https://tinyurl.com/4bhcssu7) would be very much appreciated. And now, let's continue with our application!
