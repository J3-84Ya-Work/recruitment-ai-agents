# Recruitment AI Agents

**Live demo:** [recruitment-ai-agents.vercel.app](https://recruitment-ai-agents.vercel.app)

An interactive mockup of five AI agents for a staffing agency, showing how sourcing, triage, screening, demand tracking and social posting could run with a recruiter in the loop.

> Showcase build. Every company, customer, person and number is invented. It runs in the browser on demo data; nothing is sent to a server.

## What it does

- **Sourcing agent**: paste a job description; it checks the ATS first, searches job boards, then ranks the best matches with reasons.
- **Applicant triage**: every application is read against the JD and sorted into colour bands by fit.
- **Screening agent**: emails JD-specific questions to the shortlist, tracks replies and prepares a morning report.
- **Requirements view**: what clients need vs where coverage is thin; hand any gap to the sourcing agent in one click.
- **Social agent**: suggests, writes and schedules posts; nothing goes live without approval.
- **Assistant** for instant answers, plus a live **agent activity** log and a pilot scorecard.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · shadcn/ui

## Run locally

```bash
npm install
npm run dev
```

---

Built by [Jatin Chourasiya](https://jatinchourasiya.com).
