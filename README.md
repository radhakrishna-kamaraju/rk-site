# radhakrishnakamaraju.com

**My personal site, and the small platform behind it: one server, three live apps, deployed by `git push`.**

**Live:** [radhakrishnakamaraju.com](https://radhakrishnakamaraju.com) · [AI Upskilling Planner](https://radhakrishnakamaraju.com/upskill/) · [Smart Factory Line](https://radhakrishnakamaraju.com/factory/) · [Agent Caseback](https://radhakrishnakamaraju.com/agents/) · [Build an agent or not](https://radhakrishnakamaraju.com/build-an-agent-or-not/) · [Résumé (PDF)](https://radhakrishnakamaraju.com/Radhakrishna-Kamaraju-Resume.pdf)

![Homepage: "Hello, I'm RK. I build AI agents and share what I learn."](docs/screenshot-home.png)

## Why I built it

After twenty years in automotive IT, I wanted one place that shows what I build rather than describes it: the projects, the lessons, and notes for anyone starting the same journey. I also wanted to run it the way I'd expect a client's platform to be run: cheap, secure, and boring to deploy.

## The pieces

| Repo | What it is | Live |
|---|---|---|
| **rk-site** (this repo) | Static site served by Caddy, plus the AI Upskilling Planner and the résumé | [radhakrishnakamaraju.com](https://radhakrishnakamaraju.com) |
| [industrial-ai-index](https://github.com/radhakrishna-kamaraju/industrial-ai-index) | AI-readiness assessment for manufacturers, with a report written by Claude | [industrial-ai.radhakrishnakamaraju.com](https://industrial-ai.radhakrishnakamaraju.com) |
| [rk-assistant](https://github.com/radhakrishna-kamaraju/rk-assistant) | The "Ask this site" assistant, answering only from public site content | `POST /api/ask` on the main domain |

## Architecture

```mermaid
flowchart TB
    V[Visitor] -->|HTTPS| DNS[Cloudflare DNS]
    DNS --> T

    subgraph VPS[One Linux VPS]
        T[Traefik<br/>HTTPS certificates, routing by host and path]
        T -->|radhakrishnakamaraju.com| S[rk-site<br/>Caddy, static files]
        T -->|/api/ask on the main domain| A[rk-assistant<br/>Node]
        T -->|industrial-ai.radhakrishnakamaraju.com| I[industrial-ai-index<br/>Node]
        S -.->|knowledge-site.md, re-fetched every 15 min| A
        C[cron, every 5 min<br/>git pull, rebuild if changed] -.-> S & A & I
    end

    A --> CL[Claude API]
    I --> CL
```

Each app is its own Docker container. None publishes a port: Traefik is the only way in.

## Design decisions

| Decision | Why | Trade-off |
|---|---|---|
| **One VPS, one container per app, no published ports** | Traefik routes by hostname and path and issues every HTTPS certificate. Adding an app takes a few labels in `docker-compose.yml`, not a server change. | Everything shares one machine, so a bad day for the VPS takes everything down. |
| **Deploy by `git push`** | A cron job pulls every 5 minutes and rebuilds only what changed. No CI service, and no secrets in GitHub: API keys live only in `.env` files on the server. | Up to 5 minutes of delay, and no automatic rollback (the fix is to revert and push). |
| **The assistant's knowledge is built from the real pages** | A two-stage Docker build runs `scripts/build-knowledge.js` over the actual planner data and publishes `/knowledge-site.md`. The assistant can't describe a page that doesn't exist, or miss one that does. | A new kind of page has to be added to the script once. |
| **The AI Upskilling Planner runs entirely in the browser** | Six questions in, an 8-week plan out. No backend, no API cost, nothing sent to a server. The plan's answers live in the URL, so sharing a plan means sharing the link. Ticked weeks are remembered only in the visitor's own browser. | No personalisation beyond the curated tracks until the optional AI step (phase 2). |
| **Résumé as code** | `resume/resume.html` is rendered to PDF by Playwright (`resume/build.py`). It's versioned in git like everything else: every change has a history, restyling is a CSS edit, and the site and the PDF stay in step. | Rebuilding needs a headless browser. |
| **Hardened static serving** | Caddy adds `nosniff`, `X-Frame-Options: DENY` and a strict referrer policy. Fonts are self-hosted, so the page sends no third-party requests. | Font files to keep up to date by hand. |

## The AI Upskilling Planner

An 8-week AI plan for busy IT professionals. Answer six short questions (role, time, current AI use, goal) and get one task a week built around your real work, across six role tracks: Builders, Quality engineers, Analysts and product owners, Delivery leads, Portfolio leaders and Operations.

![A Portfolio leaders plan for a program manager: level, time per week, artefacts and domain, then the week-by-week cards](docs/screenshot-upskill.png)

## What broke, and what's next

**The planner could show nothing.** After the last question, the page saves the answers into the address bar so the plan can be shared. In some browser contexts, such as a sandboxed preview, the browser refuses that and throws an error. Because it happened *before* the plan was drawn, the visitor got a blank result. The fix makes the address-bar update optional: if the browser refuses it, the plan still renders, and only the shareable link is lost.

**Deploys silently stopped for a day.** The build step that generates the assistant's knowledge file wrote to an `/out` folder that doesn't exist inside the build container. Every build after that change failed, and because a failed build leaves the running container in place, the site looked fine while nothing new went live. I noticed only when the assistant didn't know about the new Shipped log. The step now creates its folder. The real lesson is the missing check after each deploy, which is now the first item under Next.

**The Ask box sent some questions twice**, which used up the rate limit early. This page now ignores a second submit while a question is being answered. The full story is in [rk-assistant](https://github.com/radhakrishna-kamaraju/rk-assistant#what-broke-and-whats-next).

**Next:**
- An automated check after each deploy, failing loudly if the site, the planner or the knowledge file doesn't respond, or if the live version isn't the latest commit.
- Phase 2 of the planner: an optional AI "tailor this to me" step.
- A photo in the photography section.

## This repo

- `site/index.html`: the whole page, styles and the assistant widget included.
- `site/upskill/`: the AI Upskilling Planner. `index.html` is the page and `data.js` holds the 8-week content for the six role tracks.
- `site/agents/`: Agent Caseback. One page that replays a recorded run of two AI agents (one assesses a project, one audits the assessment). The steps, quotes and timings are data inside the page; no model runs for visitors.
- `site/build-an-agent-or-not/`: Build an agent or not, a go/no-go check before building an AI agent. `data.js` holds the 20 questions and the verdict rules; the page scores the answers in the browser with plain rules (no model, nothing sent), and the share link carries the answers, never the idea text. The criteria follow Anthropic's public article on turning ideas into agents.
- `site/shipped/`: the Shipped log. `data.js` holds the entries (add new ones at the end); the page, the homepage strip and the assistant's knowledge are all built from it.
- `site/fonts/`: self-hosted Space Grotesk and IBM Plex Mono.
- `site/Radhakrishna-Kamaraju-Resume.pdf`: the public résumé, generated from `resume/resume.html`.
- `scripts/build-knowledge.js`: run by the Docker build; writes `/knowledge-site.md` from the real page content. When you add a page or tool, add it to this script.
- `scripts/build-seo.js`: run by the Docker build; writes `/sitemap.xml` and `/llms.txt`, and adds canonical, Open Graph and structured-data (JSON-LD `Person`) tags to every page. Who I am (job title, profiles for `sameAs`) is defined once at the top of this script.
- `site/robots.txt`: allows search engines and AI crawlers, training crawlers included, and points to the sitemap.
- `scripts/indexnow.sh` and `site/<key>.txt`: tell Bing and the other IndexNow engines about changes right after a deploy.
- `Dockerfile`, `Caddyfile`, `docker-compose.yml`: the container and its Traefik labels.

## Deploy

Push to `main`. A cron job on the VPS pulls every 5 minutes and rebuilds the container only when something changed.

After a rebuild, the cron job should also run `sh scripts/indexnow.sh`, so Bing hears about the change within minutes.

## Run locally

```
docker compose up --build
```

On the VPS, Traefik serves it. To preview on a laptop, add `ports: ["8081:80"]` to the service and open http://localhost:8081.

## Update the résumé

Edit `resume/resume.html`, run `python3 resume/build.py` (needs `pip install playwright` and `playwright install chromium`), and commit both the HTML and the PDF.

Built by [Radhakrishna Kamaraju](https://radhakrishnakamaraju.com) · [LinkedIn](https://www.linkedin.com/in/radhakrishna-kamaraju/) · [GitHub](https://github.com/radhakrishna-kamaraju)
