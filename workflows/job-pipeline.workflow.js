// Example Claude Code Workflow for ai-job-application-kit.
//
// A Workflow is a deterministic multi-agent orchestration script. This one runs the
// full job-search pipeline as parallel stages:
//   1. Search    - find candidate roles from the user's saved preferences
//   2. Filter    - drop roles already applied to, drop roles that conflict with the
//                  user's work-authorization needs (sponsorship), keep the rest
//   3. Rank      - score each surviving role for fit against the candidate profile
//   4. Tailor    - (optional) produce resume-tailoring notes for the top N roles
//
// How to run: from a Claude Code session in this repo, ask Claude to run this
// workflow (include the word "workflow"), or point the Workflow tool at this file:
//   Workflow({ scriptPath: "workflows/job-pipeline.workflow.js", args: { topN: 3 } })
//
// This is an EXAMPLE template. The agent prompts assume the bundled skills
// (job-search, job-apply, resume-tailor) are installed and that the user's profile
// lives at config/claude-job-profile.json (or ~/.claude-job-profile.json), with
// durable facts in memory/*.md. Adjust the prompts to your setup.

export const meta = {
  name: 'job-pipeline',
  description: 'Search -> filter (de-dupe + work authorization) -> rank -> optional resume-tailor notes',
  phases: [
    { title: 'Search', detail: 'find candidate roles from saved preferences' },
    { title: 'Process', detail: 'filter, rank, and tailor each role independently' },
  ],
}

// How many top-ranked roles to generate resume-tailoring notes for.
const topN = (args && args.topN) || 3

// JSON shapes the agents must return, so downstream stages get structured data.
const ROLES_SCHEMA = {
  type: 'object',
  required: ['roles'],
  properties: {
    roles: {
      type: 'array',
      items: {
        type: 'object',
        required: ['title', 'company', 'url'],
        properties: {
          title: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          url: { type: 'string' },
          source: { type: 'string' },
        },
      },
    },
  },
}

const FILTER_SCHEMA = {
  type: 'object',
  required: ['keep', 'reason'],
  properties: {
    keep: { type: 'boolean' },
    reason: { type: 'string' },
    sponsorshipFlag: { type: 'string', description: 'clear | unconfirmed | conflict' },
    alreadyApplied: { type: 'boolean' },
  },
}

const RANK_SCHEMA = {
  type: 'object',
  required: ['score', 'whyFits', 'concerns'],
  properties: {
    score: { type: 'number', description: '0-100 fit score' },
    whyFits: { type: 'string' },
    concerns: { type: 'string' },
    applicationAngle: { type: 'string' },
  },
}

// --- Stage 1: search -------------------------------------------------------
phase('Search')
const found = await agent(
  `Using the job-search skill and the saved preferences in config/claude-job-profile.json
   (or ~/.claude-job-profile.json) plus memory/profile.md, find candidate roles that match
   the user's target titles, locations, and remote preference. Return the raw candidate list.`,
  { label: 'search', phase: 'Search', schema: ROLES_SCHEMA }
)
const roles = (found && found.roles) || []
log(`Found ${roles.length} candidate roles`)

// --- Stages 2-4: filter -> rank -> (optional) tailor, per role -------------
// Pipeline so each role flows through all stages independently with no barrier.
phase('Process')
const processed = await pipeline(
  roles,
  // Stage 2: filter
  role =>
    agent(
      `Apply the standing filters to this role and return the verdict.
       Role: ${JSON.stringify(role)}
       1. De-dupe: check memory/applications.md (the user's local applied log); set alreadyApplied
          true and keep=false if this company+role was already applied to.
       2. Work-authorization filter (see memory/sponsorship-filter.md): if the user's profile sets
          requiresSponsorship=true and the posting explicitly forbids sponsorship or requires
          citizenship/clearance, set keep=false and sponsorshipFlag="conflict". If silent, keep=true
          and sponsorshipFlag="unconfirmed". Otherwise sponsorshipFlag="clear".`,
      { label: `filter:${role.company}`, phase: 'Process', schema: FILTER_SCHEMA }
    ).then(verdict => ({ role, verdict })),
  // Stage 3: rank (only kept roles; dropped ones short-circuit to null)
  (prev, role) => {
    if (!prev || !prev.verdict.keep) return null
    return agent(
      `Score this role's fit (0-100) against the candidate profile in memory/profile.md and
       memory/experience.md. Give whyFits, concerns, and a one-line applicationAngle.
       Role: ${JSON.stringify(role)}`,
      { label: `rank:${role.company}`, phase: 'Process', schema: RANK_SCHEMA }
    ).then(rank => ({ ...prev, rank }))
  },
  // Stage 4: tag rank, defer the topN tailor decision to after the pipeline
  prev => prev
)

// Keep only survivors with a score, sort by fit.
const ranked = processed
  .filter(Boolean)
  .filter(p => p.rank && typeof p.rank.score === 'number')
  .sort((a, b) => b.rank.score - a.rank.score)

log(`${ranked.length} roles passed filters; tailoring resume notes for top ${topN}`)

// Optional resume-tailoring notes for the top N (barrier is fine here; small N).
const tailored = await parallel(
  ranked.slice(0, topN).map(p => () =>
    agent(
      `Using the resume-tailor skill's guidance (minimal, truthful, one-page edits), list the specific
       resume bullet swaps you would make to tailor sources/resume.tex to this role. Do NOT compile;
       just propose the edits and flag any JD requirement that is a genuine gap.
       Role: ${JSON.stringify(p.role)}`,
      { label: `tailor:${p.role.company}`, phase: 'Process' }
    ).then(notes => ({ company: p.role.company, title: p.role.title, score: p.rank.score, notes }))
  )
)

return {
  searched: roles.length,
  kept: ranked.length,
  topRoles: ranked.map(p => ({
    company: p.role.company,
    title: p.role.title,
    url: p.role.url,
    score: p.rank.score,
    sponsorshipFlag: p.verdict.sponsorshipFlag,
    whyFits: p.rank.whyFits,
    applicationAngle: p.rank.applicationAngle,
  })),
  tailoringNotes: tailored.filter(Boolean),
}
