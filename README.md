# ai-job-application-kit

A Claude Code toolkit that turns your resume into an automated job-search pipeline. It chains
search, filter, resume-tailor, and apply into one flow using bundled Claude skills and an example
Claude Code Workflow. Drop in your resume, fill a short profile, and let the skills find roles,
tailor your resume per job, and fill out applications for you.

## What it does

- **Searches jobs** across LinkedIn, Hacker News, and X via the [job-search](skills/job-search) skill.
- **Filters results** by your preferences, de-dupes against jobs you have already applied to, and
  applies an optional work-authorization / sponsorship filter so you only see roles that fit.
- **Tailors your resume** to each job description with minimal, targeted edits using the
  [resume-tailor](skills/resume-tailor) skill, then compiles a PDF.
- **Auto-fills applications** on LinkedIn, Greenhouse, Ashby, Lever, Rippling, and Workday with the
  [job-apply](skills/job-apply) skill.

## Quick start

1. Clone this repository.
2. Install the skills into Claude Code. See [SETUP.md](SETUP.md) for the exact steps.
3. Copy `config/claude-job-profile.template.json` to `config/claude-job-profile.json` (or to
   `~/.claude-job-profile.json`) and fill it in with your details.
4. Drop your resume (and any job descriptions) into [sources/](sources).
5. Optionally fill in your `memory/*.md` files from the provided `*.template.md` files.
6. Run `/job-preferences`, `/job-search`, `/job-apply`, the resume-tailor skill, or the example
   [workflow](workflows).

## Repository layout

| Path | What it holds |
| --- | --- |
| [skills/](skills) | The four Claude skills: `job-search`, `job-preferences`, `resume-tailor`, `job-apply`. |
| [workflows/](workflows) | An example Claude Code Workflow that wires the pipeline end to end. |
| [config/](config) | The job profile template (`claude-job-profile.template.json`). Copy and fill it in. |
| [sources/](sources) | Your resume and job descriptions. Gitignored. |
| [searches/](searches) | Saved search results. Gitignored. |
| [memory/](memory) | Durable facts. The `*.template.md` files are tracked; your filled `*.md` files are gitignored. |
| [AGENTS.md](AGENTS.md) | The operating contract the skills follow. |
| [SETUP.md](SETUP.md) | Install and configuration instructions. |

```
ai-job-application-kit/
├── skills/            # job-search, job-preferences, resume-tailor, job-apply
├── workflows/         # example end-to-end pipeline
├── config/            # claude-job-profile.template.json
├── sources/           # your resume + JDs (gitignored)
├── searches/          # saved results (gitignored)
├── memory/            # *.template.md tracked, your *.md gitignored
├── AGENTS.md          # operating contract
└── SETUP.md           # install + config
```

## Privacy

Your real data never gets committed. Your resume, filled profile, filled memory files, and saved
searches all live in gitignored paths (`sources/`, `searches/`, `config/claude-job-profile.json`,
and your filled `memory/*.md`). Only the templates are tracked in version control. The repo's
`.gitignore` enforces this, so cloning, customizing, and pushing your own fork will not leak your
personal information.

## Credits & license

Licensed under the MIT License. The `job-search`, `job-preferences`, and `job-apply` skills are
adapted from [neonwatty/job-apply-plugin](https://github.com/neonwatty/job-apply-plugin) (MIT). See
[NOTICE](NOTICE) for attribution details.
