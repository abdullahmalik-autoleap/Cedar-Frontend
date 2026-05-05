---
name: feedback
description: >
  Scours Jira and Zendesk for feedback, support tickets, and feature requests
  on a given topic. Delivers a structured trend analysis and prioritized list
  of high-impact feature opportunities. Triggered by /feedback <topic>.
---

# /feedback Workflow

When the user invokes `/feedback <topic>` (e.g. `/feedback scheduling`, `/feedback estimates`, `/feedback parts ordering`):

---

## Phase 0 — Credentials

Read `.env.local` and extract:

```
ZENDESK_SUBDOMAIN   → e.g. autoleap.zendesk.com
ZENDESK_EMAIL       → e.g. farhad@autoleap.com
ZENDESK_API_TOKEN   → raw token (not a password)

JIRA_SUBDOMAIN      → e.g. autoleap.atlassian.net
JIRA_EMAIL          → e.g. casey@autoleap.com
JIRA_API_TOKEN      → raw token
```

Compute the two Base64 auth strings **once** before any API calls:

- **Zendesk Basic auth:** `base64("{ZENDESK_EMAIL}/token:{ZENDESK_API_TOKEN}")`
- **Jira Basic auth:** `base64("{JIRA_EMAIL}:{JIRA_API_TOKEN}")`

Use these headers for every request — no OAuth flow, no browser pop-up required.

---

## Phase 1 — Parallel Data Collection

Fire all queries in parallel (use multiple Shell tool calls in a single message).

### 1A · Zendesk — Support Tickets

Run **at least 4 searches** covering different angles of the topic. Each search:

```
GET https://{ZENDESK_SUBDOMAIN}/api/v2/search.json
  ?query=<term> type:ticket
  &sort_by=created_at
  &sort_order=desc
  &per_page=100
Authorization: Basic <zendesk_base64>
```

Example search terms for topic "estimates":
- `"estimate"` — direct mentions
- `"quote approval"` — related workflow
- `"customer approve"` — adjacent pain
- `"pricing breakdown"` — edge angle

For each result, capture:
- `id`, `subject`, `description` (first 500 chars), `created_at`, `status`, `tags`, `priority`

Target **60–120 total tickets** across all queries (deduplicate by `id`).

Also fetch ticket **comment counts** to identify the most-discussed tickets:

```
GET https://{ZENDESK_SUBDOMAIN}/api/v2/tickets/{id}/comments.json
Authorization: Basic <zendesk_base64>
```

Do this for the top 10 most-relevant tickets to surface depth of pain.

### 1B · Jira — Issues Across ALL Projects

Run **at least 5 JQL queries** covering the topic from multiple angles:

```
POST https://{JIRA_SUBDOMAIN}/rest/api/3/search/jql
Authorization: Basic <jira_base64>
Content-Type: application/json

{
  "jql": "<JQL expression> ORDER BY created DESC",
  "maxResults": 50,
  "fields": [
    "summary", "description", "issuetype", "status",
    "project", "priority", "created", "updated",
    "labels", "comment", "votes", "watches"
  ]
}
```

Example JQL queries for topic "estimates":
1. `summary ~ "estimate" OR description ~ "estimate"`
2. `summary ~ "quote" OR summary ~ "approval"`
3. `labels in ("estimate", "estimating")`
4. `issuetype in ("Story", "Feature Request") AND summary ~ "estimate"`
5. `issuetype = "Bug" AND summary ~ "estimate"`

**Do not assume a single project** — search across all. Use `project in (AL, SUPPORT, PRODUCT, ...)` only if project keys are known; otherwise omit the project clause entirely to cast the widest net.

For each result capture:
- `key`, `summary`, `description` (first 600 chars), `issuetype.name`, `status.name`, `project.name`, `priority.name`, `created`, `votes.votes`, `watches.watchCount`

---

## Phase 2 — Analysis

### 2A · Zendesk Trend Clustering

Group all collected tickets into **5–10 named themes**. For each theme:

```
Theme: "Estimate Approval UX"
  Tickets: ZD-1234, ZD-5678, ZD-9012 (+4 more)
  Count: 7 tickets
  Severity: HIGH (3 tickets marked urgent, avg 4.2 comments)
  Representative quotes:
    - "Customers can't figure out how to approve the estimate from the email link"
    - "The approval button is missing on mobile"
  Time spread: First reported 2024-03-12 → still open
```

Include:
- Ticket count per theme (weighted by `priority` and `comment_count`)
- Time range (when first seen → most recent) — recurring themes are more serious
- Representative verbatim quotes from actual ticket descriptions
- Status distribution (open / pending / solved) to show what's still unresolved

### 2B · Jira Feature Opportunity Tiers

Sort all Jira issues into two tiers:

**Tier 1 — High-Impact Implementable Features**
Issues that are directly buildable and clearly valuable. For each:
- `Key` (link format: `https://{JIRA_SUBDOMAIN}/browse/{key}`)
- Issue type + status
- Votes and watchers (proxy for demand)
- One-line summary of what the feature does
- Which Zendesk theme(s) it would resolve

**Tier 2 — Strategic Context**
Issues that reveal deeper patterns but require backend changes, design work, or cross-team alignment. Summarize as a group — don't enumerate individually.

### 2C · Impact × Effort Matrix

For the top 8–12 Tier 1 features, produce a quick **2×2 assessment**:

```
HIGH IMPACT / LOW EFFORT  ← Implement first
  - [JiraKey] Feature name (n votes, n watchers)

HIGH IMPACT / HIGH EFFORT  ← Plan next quarter
  - [JiraKey] Feature name

LOW IMPACT / LOW EFFORT  ← Quick wins
  - [JiraKey] Feature name

LOW IMPACT / HIGH EFFORT  ← Deprioritize
  - [JiraKey] Feature name
```

Base "impact" on: ticket count + vote count + watcher count + recurring theme signal.
Base "effort" on: issue type, description complexity, any mentions of dependencies.

### 2D · Hidden Opportunity Detection

Look for signals that no one has explicitly filed a ticket for yet:

- **Frequency spikes** — did ticket volume on a sub-topic double in the last 90 days?
- **Silent churn signals** — tickets where the user stopped responding (solved by workaround, not fix)
- **Adjacent gaps** — if 10 tickets mention "parts ordering" and 8 mention "inventory", but no ticket mentions them together → that integration gap is a hidden opportunity
- **Feature requests disguised as support tickets** — tickets tagged `how-to` or `question` that describe missing functionality

---

## Phase 3 — Structured Report

Output the full analysis as a structured markdown document with these sections. Be specific — quote real ticket IDs, real Jira keys, real user language.

```markdown
# Feedback Analysis: {Topic}
*Generated {date} | {n} Zendesk tickets | {n} Jira issues*

## Executive Summary
2–4 sentence plain-English summary of the biggest finding.
What is the single most important thing to build or fix?

## Zendesk Trend Analysis

### Theme 1: {Name} — {n} tickets — SEVERITY: HIGH/MEDIUM/LOW
...

### Theme 2: ...

## Jira Feature Opportunities

### Tier 1: High-Impact Implementable Features
| Key | Feature | Votes | Watchers | Resolves Theme(s) |
|-----|---------|-------|----------|-------------------|
| AL-123 | [Feature name](link) | 12 | 8 | Theme 1, Theme 3 |

### Tier 2: Strategic Context
...

## Impact × Effort Matrix
...

## Hidden Opportunities
...

## Recommended Next 3 Actions
1. **Immediately:** ...
2. **This sprint:** ...
3. **Next quarter:** ...
```

---

## Phase 4 — Optional: Plan Mode

If the user says "yes, build this" or "let's plan this" after reviewing the report:

Switch to Plan mode and present a buildable implementation plan for the top-priority items, referencing the specific Zendesk ticket IDs and Jira keys that motivate each change. Follow the same plan format as the `/improve` skill.

---

## Notes

- **Credentials are read directly from `.env.local`** — no OAuth flow, no browser tab, no manual token pasting.
- **Zendesk Basic auth format:** The token goes after `/token:`, not as a password. Example: `farhad@autoleap.com/token:abc123` → base64-encode that string.
- **Jira Basic auth format:** Email + colon + API token. Example: `casey@autoleap.com:abc123` → base64-encode.
- If a query returns 0 results, try broader synonyms before giving up. AutoLeap terminology (e.g. "RO", "repair order", "work order", "estimate", "invoice") may be used inconsistently across systems.
- Cap individual ticket description reads at 600 characters to keep context window usage manageable. If a ticket looks highly relevant, read the full description.
- Always deduplicate results from multiple queries by ticket/issue ID before analysis.
