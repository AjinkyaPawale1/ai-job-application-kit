# workflows/

Claude Code Workflows are deterministic, multi-agent orchestration scripts. A
workflow file defines a fixed sequence of steps, and each step can call a skill
or spin up an agent to do part of the job. Because the sequence is scripted
rather than improvised, runs are repeatable and the hand-off between steps is
predictable.

## Bundled example: `job-pipeline.workflow.js`

This example chains the job skills into a single end-to-end pass:

1. **Search** — find candidate roles (uses the `job-search` skill).
2. **Filter** — de-duplicate postings across sources, then drop roles that do
   not match your work-authorization needs.
3. **Rank** — score the remaining roles against your preferences and order them.
4. **Tailor (optional)** — for top matches, run the `resume-tailor` skill to
   produce a per-job resume.

The output is a short list of ranked, work-authorization-eligible roles, with
tailored resumes for the ones you choose to pursue.

## Running a workflow

In Claude Code you do not execute these files by hand. Ask Claude to run the
workflow (use the word "workflow" and name the file), or invoke it through the
workflow tooling. Claude orchestrates the steps and reports back as it goes.

## Notes

- Workflows are examples and starting points. Edit the steps, swap skills, or
  add your own stages to fit how you search and apply.
- A workflow only does what its steps and the underlying skills support; it does
  not submit applications or take irreversible actions on its own.
