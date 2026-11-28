# S. Roobin — Portfolio

Static multi-page portfolio (HTML, CSS, vanilla JS). Works on GitHub Pages with no build step.

Pages: `index.html`, `about.html`, `projects.html`, `experience.html`, `contact.html`

- `css/style.css` and `js/main.js` are shared by every page.
- `assets/Roobin_S.pdf` is the linked resume. Replace the file (same name) to update it.

## Features
- Four editor color themes (gruvbox dark, tokyo night, dracula, solarized light) with a picker in the nav, remembered between visits
- Terminal-style intro, skills shown as a code window, git-log style experience timeline
- Command menu: press Ctrl+K (or Cmd+K, or /) to jump to pages, copy email, download the resume or switch theme. Try typing `sudo hire roobin`.
- Projects: search, filter by type, click a technology to filter, "View details" dialog
- Skill and technology chips link to `projects.html?q=<tech>`
- Contact form with validation, sent through FormSubmit (falls back to the visitor's email app)
- Copy buttons for email and phone, scroll progress bar, back-to-top, skip link, print-friendly pages

## Adding a project link
In `projects.html`, open a card's hidden `.project-more` block and add a button:
`<a class="btn btn-ghost" href="REPO_URL" target="_blank" rel="noopener">Source code</a>`

## Contact form: one-time setup
The first message sent through FormSubmit triggers an activation email to roobinsivan120@gmail.com.
Click the link in it once; after that, messages arrive in your inbox.

## Adding a theme
Add a `[data-theme="name"]` block in `css/style.css` (copy one of the existing four), an `<option>` in the theme select in each page, and the name to the `THEMES` list in `js/main.js` and to the allowed list in each page's `<head>` script.
