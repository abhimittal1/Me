# Abhishek Mittal: portfolio

Source for [abhishekmittalai.com](https://www.abhishekmittalai.com). React (Create React App) + Tailwind on the front end, one Vercel serverless function for the chat assistant.

## Where the content comes from

- `src/data/profile.json` holds everything about me: summary, experience, education, skills, featured projects, achievements and certifications. Every section and the chat assistant read from it, so updating the site means editing this one file (and replacing `public/Abhishek_Mittal.pdf`).
- The full project archive table (`/archive`), each project's README (`/project/:repo`), the contribution graph and the footer's last-pushed line load live from GitHub.

## Chat assistant

`api/chat.js` takes `{ message, history }`, builds a system prompt from `profile.json`, and calls OpenAI (`gpt-4o`). It caps message length, history and reply size, and limits tool calls to three rounds. When a visitor leaves an email or asks something the profile can't answer, it emails me over SMTP.

Check it without hitting OpenAI:

```sh
npm run test:api
```

## Running locally

```sh
npm install
npx vercel dev      # site and /api/chat together on http://localhost:3000
```

`npm start` also works but serves only the front end, so the chat will show an error.

## Environment variables (set in Vercel)

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | yes | Chat replies |
| `SMTP_USER`, `SMTP_PASSWORD` | no | Lead and unanswered-question emails (Gmail needs an app password) |
| `SMTP_HOST`, `SMTP_PORT` | no | Default `smtp.gmail.com`, `587` |
| `NOTIFY_EMAIL` | no | Where those emails go; defaults to `SMTP_USER` |
