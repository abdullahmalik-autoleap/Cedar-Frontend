---
name: improve
description: Research-driven improvement workflow triggered by /improve command
---

# /improve Workflow

When the user invokes `/improve <area>` (e.g. `/improve work board`, `/improve customer detail page`):

## Phase 1 — Research

Explore the target area in parallel:

1. **Codebase** — identify the page component, child components, types, and API client functions involved. Note which data fields exist in types but are not rendered in the UI.
2. **Zendesk** — search for support tickets related to the area. Read `.env.local` for `ZENDESK_SUBDOMAIN`, `ZENDESK_EMAIL`, `ZENDESK_API_TOKEN`. Query the API:
   ```
   GET https://{ZENDESK_SUBDOMAIN}/api/v2/search.json?query={search terms}
   Authorization: Basic base64({ZENDESK_EMAIL}/token:{ZENDESK_API_TOKEN})
   ```
   Search with multiple queries to get broad coverage (e.g. feature name, related terms, common complaints). Aim for 40–80 tickets.
3. **Jira** — search for feature requests, stories, and ideas across ALL projects. Read `.env.local` for `JIRA_SUBDOMAIN`, `JIRA_EMAIL`, `JIRA_API_TOKEN`. Query the API:
   ```
   POST https://{JIRA_SUBDOMAIN}/rest/api/3/search/jql
   Authorization: Basic base64({JIRA_EMAIL}:{JIRA_API_TOKEN})
   Content-Type: application/json
   Body: { "jql": "summary ~ \"search term\" ORDER BY created DESC", "maxResults": 50, "fields": ["summary", "description", "issuetype", "status", "project"] }
   ```
   Run multiple JQL queries with different terms. Check all projects — do not assume features live in one project.

## Phase 2 — Analyze

1. **Zendesk themes** — cluster tickets into 5–10 themes (e.g. "missing data", "broken modal", "notification gaps"). Include ticket numbers and quote key complaints. Count tickets per theme to show severity.
2. **Jira features** — curate into two tiers:
   - **High-value** — directly implementable in the panel/page we're improving. Include ticket key, type, status, quoted description, and how it maps to our plan.
   - **Informative context** — shapes design decisions but is not directly implementable (backend changes, analytics, out-of-scope features).
3. **Unused data** — list fields from the TypeScript types that the current UI ignores but could add value.

## Phase 3 — Plan

Switch to Plan mode and present a structured plan using `CreatePlan`. The plan document must include these sections:

- **Jira Feature Request Analysis** — the curated features from Phase 2
- **Zendesk Ticket Analysis** — the themed clusters from Phase 2
- **Current State** — what the UI currently shows, file paths, component structure
- **Available Data Not Being Used** — the unused fields from Phase 2
- **Plan** — numbered changes, each referencing the Zendesk/Jira tickets it addresses
- **Files to modify** — list of new and edited files

Each proposed change should cite the specific Zendesk ticket numbers and/or Jira keys that motivate it. This creates a clear audit trail from user pain to solution.

## Phase 4 — Implement

Once the user approves the plan:

1. Create todos from the plan items. Work through them sequentially, marking `in_progress` then `completed`.
2. Follow existing codebase patterns — reuse the component architecture, Tailwind conventions, and design system from `.cursor/rules/design-system.mdc`.
3. Add i18n keys to BOTH `messages/en.json` and `messages/fr.json` for every new user-visible string.
4. Run `npx tsc --noEmit` after substantive edits to catch type errors early.
5. Check `ReadLints` on edited files.

## Phase 5 — Review

After implementation is complete:

1. If a dev server is running, verify the changes visually in the browser.
2. Summarize what was built, which Zendesk/Jira tickets each change addresses, and any follow-up items that were out of scope.
3. Offer to `/commit`.
