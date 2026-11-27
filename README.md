# Meeting Prep Copilot (Paperflite APM prototype)

A Gemini agent investigates a sample deal with tools, then writes a cited meeting brief.

- `index.html` – the app (scenarios, brief, Slack and mobile views, agent trail)
- `scenarios.js` – sample data for 4 fictional deals, shared by page and server
- `api/agent.js` – serverless function: agent loop with tool calling, then reason and write steps

## 1. Get a free Gemini API key
1. Go to https://aistudio.google.com and sign in with a Google account.
2. Click **Get API key** → **Create API key**. Copy it. Never paste it into index.html.

## 2. Deploy to Vercel (pick one)

**A. With GitHub (no installs)**
1. Create a new GitHub repo and upload all files in this folder (keep the `api` folder).
2. Go to https://vercel.com → sign in with GitHub → **Add New → Project** → import the repo.
3. Before clicking Deploy, open **Environment Variables** and add `GEMINI_API_KEY` = your key.
4. Click **Deploy**. You get a public link like `https://meeting-prep-copilot.vercel.app`.

**B. With the Vercel CLI (needs Node.js 18+)**
```
npx vercel login
npx vercel            # first deploy, accept the defaults
npx vercel env add GEMINI_API_KEY   # paste the key, select Production
npx vercel --prod     # redeploy with the key
```

## 3. Test
Open the link, pick a meeting, click **Generate brief**. The agent trail fills in live.
Your computer does not need to stay on; the app runs on Vercel.

## Optional
- Use a different model: add env var `GEMINI_MODEL` (default `gemini-2.5-flash`).
- Local run: create `.env.local` with `GEMINI_API_KEY=...`, then `npx vercel dev`.
- If live AI fails, the Northwind meeting falls back to a saved brief.
