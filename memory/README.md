# memory/

This folder holds **durable facts** the assistant reads before doing any non-trivial work (searching jobs, tailoring a resume, or filling out an application). Think of it as your single source of truth so answers stay consistent across sessions.

## How it works

- Every `*.template.md` file here is **tracked in git** and ships with the kit.
- To use one, **copy it to the same name without `.template`** and fill in YOUR details.
  - `profile.template.md` -> `profile.md`
  - `experience.template.md` -> `experience.md`
  - and so on.
- Your filled-in `*.md` files are **gitignored**, so your personal data never gets committed.

This keeps the public template clean while your private facts stay local.

## What each template is for

| Template | Copy to | Purpose |
| --- | --- | --- |
| `profile.template.md` | `profile.md` | Core positioning: headline, target roles, strong-fit domains, short summary. |
| `experience.template.md` | `experience.md` | SOURCE OF TRUTH for any resume or application claim: work history with metrics, plus education. |
| `resume-preferences.template.md` | `resume-preferences.md` | Resume format rules: one-page, ATS-friendly, quantified, no em dashes. |
| `application-style.template.md` | `application-style.md` | How to write application answers, plus company-specific angles you add. |
| `job-search-workflow.template.md` | `job-search-workflow.md` | How to find and rank roles, including de-duping against roles you already applied to. |
| `sponsorship-filter.template.md` | `sponsorship-filter.md` | Work-authorization filter for screening out postings that exclude your status. |
| `immigration.template.md` | `immigration.md` | Neutral work-authorization positioning statement to reuse in applications. |

## Other local files (not templated)

- **`applications.md`** — your live application log (what you applied to, when, status). This is **gitignored** and intentionally **not** shipped as a template. Create it yourself and update it as you apply.
- Optional, if you find them useful:
  - **`decisions.md`** — meaningful decisions and rationale.
  - **`handoff.md`** — current status, next steps, and risks.
  - **`context.md`** — extra durable facts or environment notes.

These optional files are also gitignored. Keep them only if they help you.
