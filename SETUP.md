# Setup

This guide gets the AI Job Application Kit working on your machine. The kit is a set of Claude Code skills plus an example workflow that search for jobs, tailor your resume, and auto-fill applications. Work through the steps in order.

## 1. Install the skills

Claude Code loads skills from `~/.claude/skills/<name>/SKILL.md`. Each folder under this repo's `skills/` is one skill. You have two options.

### Option A: Copy the skill folders

Copy each skill folder from this repo into `~/.claude/skills/`:

```bash
cp -R skills/job-search      ~/.claude/skills/job-search
cp -R skills/job-apply       ~/.claude/skills/job-apply
cp -R skills/job-preferences ~/.claude/skills/job-preferences
cp -R skills/resume-tailor   ~/.claude/skills/resume-tailor
```

If `~/.claude/skills/` does not exist yet, create it first with `mkdir -p ~/.claude/skills`.

### Option B: Install the upstream plugin (for the three job-apply skills)

The `job-search`, `job-apply`, and `job-preferences` skills come from the `neonwatty/job-apply-plugin` marketplace. Instead of copying those three folders, you can install the upstream plugin from that marketplace so you stay in sync with future updates. See the plugin repo for current install instructions: https://github.com/neonwatty/job-apply-plugin

If you use Option B for the three job-apply skills, you still copy `resume-tailor` from this repo using Option A.

### After installing

Restarting Claude Code, or starting a new session, picks up newly added skills. Once loaded, invoke them like this:

- `/job-search` to find roles
- `/job-apply` to fill an application form
- `/job-preferences` to set or update your search filters
- For `resume-tailor`, just ask Claude to "tailor my resume" for a given role or job description

## 2. Create your job profile

The job-apply and job-search skills read your profile from `~/.claude-job-profile.json` by default. Copy the template:

```bash
# Repo-local copy (optional, handy for editing alongside the kit)
cp config/claude-job-profile.template.json config/claude-job-profile.json

# Default location the skills read from
cp config/claude-job-profile.template.json ~/.claude-job-profile.json
```

Open the file you created and fill in your real details (name, contact info, work authorization, links, default answers, and so on). This file is gitignored, so your real data stays out of version control.

## 3. Add your resume

Put your resume into `sources/`:

- `sources/resume.pdf` — your resume PDF (used for uploads on application portals)
- `sources/resume.txt` — a plain-text extract (used by skills that read your experience as text)
- `sources/resume.tex` — a LaTeX source, required by `resume-tailor` so it can make surgical edits and recompile a tailored PDF

The whole `sources/` directory is gitignored, so nothing you drop in there gets committed.

## 4. Connect MCP servers

The skills drive a real browser and read your inbox, so they rely on MCP servers. At a high level:

- Chrome MCP — uses your existing logged-in Chrome session for authenticated LinkedIn browsing (search, Easy Apply, connection insights).
- Playwright MCP — drives external application portals (Greenhouse, Ashby, Workday, and similar) and handles file uploads like your resume PDF.
- Gmail MCP (optional) — lets the skills de-duplicate roles against application and confirmation emails in your inbox.

Configure these the standard way for your setup. See the Claude Code MCP documentation for how to add and authenticate MCP servers, then enable the ones above. Exact server config varies by version and platform, so follow the official docs rather than hardcoding values from here.

## 5. (Optional) Fill in memory

Some workflows read durable context from `memory/`. For any `memory/*.template.md` file, copy it to the same name without the `.template` part and fill it in. For example:

```bash
cp memory/profile.template.md memory/profile.md
```

Your filled-in memory files are gitignored, so only the `.template.md` versions stay in the repo.

## 6. Run it

With everything in place, a typical run looks like:

1. `/job-preferences` — set your titles, salary floor, remote vs onsite, locations, and filters.
2. `/job-search` — find and score roles against your preferences.
3. Ask Claude to "tailor my resume" for a role you like (`resume-tailor` makes targeted edits and compiles a tailored PDF).
4. `/job-apply <url>` — fill out a specific application form.
5. The example workflow in `workflows/` ties these together for a fuller end-to-end pass.

That is it. Set preferences once, then search, tailor, and apply as roles come up.
