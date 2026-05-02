# Beyond Horizon User Directory

This is a small responsive user directory for the Beyond Horizon technical task.
It loads users from the JSONPlaceholder API and gives the page enough controls
to browse the data without needing a build step.

## Features

- Loads user data from `https://jsonplaceholder.typicode.com/users`
- Search by name, username, email, phone, website, city, company, or company tagline
- Filter by city
- Sort by name, city, or company
- Save favourite profiles in `localStorage`
- Open a profile dialog for more contact details
- Switch between light and dark mode
- Responsive layout for desktop, tablet, and mobile

## Files

- `index.html` contains the page structure and reusable card template.
- `src/styles.css` contains the responsive layout and visual states.
- `src/app.js` contains the fetch, filtering, sorting, favourites, dialog, and theme logic.

## Run Locally

Open `index.html` in a browser.

If the browser blocks local requests, run a small static server from the project
folder instead:

```bash
npx serve .
```

## Deploy

This project is a static site, so it can be deployed to Vercel, Netlify, GitHub
Pages, or normal web hosting.

For Vercel or Netlify:

- Build command: leave empty
- Publish/output directory: `.`

## Security Notes

- The API request uses HTTPS: `https://jsonplaceholder.typicode.com/users`.
- User data is rendered with `textContent`, not raw HTML, to reduce XSS risk.
- External profile links are opened with `noopener noreferrer`.
- Vercel security headers are configured in `vercel.json`.
- CSRF protection is not required here because the app has no login session and
  no server-side state-changing requests.
- SQL injection protection is not required here because the app has no database
  or SQL queries.

## Notes

The app has no framework dependency. I kept the code plain so the behaviour is
easy to trace during review.
