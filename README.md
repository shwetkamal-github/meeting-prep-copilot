# Meeting Prep Copilot (Paperflite APM prototype)

A Gemini agent investigates a sample deal with tools, then writes a cited meeting brief.

Live demo: https://meeting-prep-copilot.vercel.app

- `index.html` – the app (scenarios, brief, Slack and mobile views, agent trail, saved fallback briefs)
- `scenarios.js` – sample data for 4 fictional deals, shared by page and server
- `api/agent.js` – serverless function: agent loop with tool calling, then reason and write steps, with retries and a backup model

## How it works
1. **Investigate (agent):** Gemini gets tools for meeting details, Paperflite engagement, CRM history, call and email search, and web search. It decides what to check and records each finding as a fact linked to its source signals.
2. **Reason (fixed step):** looks at all facts together to find what changed, conflicts between stakeholders, open loops and what wins the meeting.
3. **Write (fixed template):** produces the brief. Every line must cite at least one fact, so there is no evidence-free advice.

## 1. Get a free Gemini API key
1. Go to https://aistudio.google.com and sign in with a Google account.
2. Click **Get API key** → **Create API key** and select or create a project. Copy the key. Never paste it into `index.html` or commit it to the repo.

## 2. Deploy to Vercel (pick one)

**A. With GitHub (no installs)**
1. Create a new GitHub repo and upload all files in this folder (keep the `api` folder).
2. Go to https://vercel.com → sign in with GitHub → **Add New → Project** → import the repo.
3. Before clicking Deploy, open **Environment Variables** and add:
   - `GEMINI_API_KEY` = your key
   - `GEMINI_MODEL` = a model available on your tier (this deployment uses `gemini-3.5-flash-lite`)
   - `GEMINI_FALLBACK_MODEL` = a backup model (this deployment uses `gemini-3.1-flash-lite`)
4. Click **Deploy**. You get a public link like `https://meeting-prep-copilot.vercel.app`.

**B. With the Vercel CLI (needs Node.js 18+)**
```
npx vercel login
npx vercel                              # first deploy, accept the defaults
npx vercel env add GEMINI_API_KEY       # paste the key, select Production
npx vercel env add GEMINI_MODEL         # e.g. gemini-3.5-flash-lite
npx vercel env add GEMINI_FALLBACK_MODEL
npx vercel --prod                       # redeploy with the variables
```

After changing any environment variable, redeploy (**Deployments → ⋯ → Redeploy**) for it to take effect.

## 3. Test
Open the link, pick a meeting, click **Generate brief**. The agent trail fills in live, and a run can take up to a minute.
Your computer does not need to stay on; the app runs on Vercel.

## Notes
- **Rate limits:** free-tier quotas are small (a few requests per minute, a limited number per day), and each brief uses several model calls. The server retries busy (503) and rate-limited (429) responses, then tries the backup model.
- **Saved briefs:** if live generation fails, every meeting falls back to a saved brief, labelled as saved on the page.
- **Model names:** if you see "model not found," check the exact model ID in AI Studio's model picker or Rate Limit page, update `GEMINI_MODEL`, and redeploy.
- **Sample data:** all companies, people and deals are fictional. External signals (news, LinkedIn, reviews) are sample data behind the `search_web` tool; production would connect live search and enrichment APIs.
- **Local run:** create `.env.local` with the variables above, then run `npx vercel dev`.
