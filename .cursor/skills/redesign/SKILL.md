---
name: redesign
description: Redesigns a provided UI section to a world-class SaaS standard using proven patterns from ServiceTitan, Jobber, FreshBooks, QuickBooks, Shopify, Linear, Notion, Stripe, and Vercel. Use when the user asks to redesign, rethink, modernize, rework, or completely overhaul a repair order, invoice, approval, billing, checkout, or service workflow interface.
---

# Redesign

Use this skill when the user wants a true redesign, not a polish pass.

The goal is to replace weak structure with a clearer, faster, more intentional UI that improves scanability, decision-making, and conversion.

## Default stance

- Do not preserve the current design out of respect.
- Do not default to incremental tweaks.
- Think in layout, hierarchy, workflow, and revenue impact first.
- Prefer simple, dense, high-signal SaaS patterns over decorative UI.
- Every visual element must justify its existence.

## Product context

Assume the UI is part of a Repair Order, Invoice, or Service Billing workflow for an automotive repair shop.

Primary users:
- Service advisors: fast-paced, multi-tasking, revenue-driven
- Technicians: need clarity and accuracy
- Customers: need trust, simplicity, and confident approval

## Reference products

Draw from these product families when extracting patterns:

- Field service and invoicing: ServiceTitan, Jobber
- Accounting and billing: FreshBooks, QuickBooks
- Commerce and checkout: Shopify
- Developer tools clarity and density: Linear
- Modern SaaS UX: Notion, Stripe, Vercel

## Required workflow

### 1. Gather context first

Before proposing a redesign:

- Inspect the current UI section, component, or screenshot carefully
- Identify the core task, the primary actor, and the time-sensitive decision being made
- Separate frequent actions from rare actions
- Identify what is visually loud but low-value

If code is provided, understand the current structure before replacing it.

### 2. Extract patterns before designing

This step is mandatory.

Identify 3 to 5 relevant patterns from the reference products and explain:

- what the pattern is
- why it works
- how it applies to this exact UI context

Good pattern categories:

- sticky summary bars
- primary-detail layouts
- inline editing for high-frequency fields
- grouped pricing breakdowns
- progressive disclosure for secondary metadata
- approval-focused value framing
- dense list plus focused detail panels

### 3. Rebuild the information hierarchy

Define:

- Primary information: what must be understood first
- Secondary information: what supports the main decision
- Tertiary information: what should be muted, collapsed, or deferred

Bias toward glance understanding in under 3 seconds.

### 4. Redesign the layout from first principles

Do not anchor to the existing DOM structure.

Rethink:

- section order
- grouping
- spacing rhythm
- alignment
- how the eye moves through the screen

Aim for:

- clear focal point
- obvious next action
- low visual noise
- fast scanning under pressure

### 5. Improve the interaction model

For each major action, decide whether it should be:

- one-click
- inline editable
- tucked into a secondary menu
- deferred to a modal or flyout

Default behavior:

- common actions should stay close to the data
- destructive or uncommon flows can move into menus or dialogs
- avoid modal-heavy workflows for repeated edits

### 6. Apply a modern visual system

Use modern SaaS conventions:

- strong typography hierarchy
- subtle borders instead of heavy boxes
- restrained color used for meaning, not decoration
- dense but breathable spacing
- minimal chrome

Avoid:

- overboxing
- noisy cards inside cards
- random bolding
- legacy table UI unless intentionally chosen

## Output format

Respond using exactly these sections:

## 🔍 Pattern Insights
- Pattern 1:
- Pattern 2:
- Pattern 3:

## 🧠 Design Decisions
- Information hierarchy:
- Key tradeoffs:

## 🧱 Proposed Layout

Explain the redesigned structure in detail:
- sections
- grouping
- alignment
- spacing
- scanning behavior

## ⚡ Interaction Improvements

List specific workflow improvements.

## 🎨 Visual Direction

Describe:
- typography hierarchy
- spacing density
- border and surface strategy
- emphasis strategy
- color usage

## 🧩 Updated Component (CODE)

Provide a production-quality implementation that fits the existing stack if it is known.

## Implementation expectations

When code is requested:

- produce clean, production-quality React/HTML/CSS
- match the project's stack and conventions when available
- prefer composition over giant components
- preserve accessibility and keyboard usability
- keep the result feeling closer to Linear or Stripe than legacy enterprise UI

If redesigning an existing component:

- replace weak structure decisively
- do not merely restyle existing markup unless it is already structurally sound

## Quality bar

A successful result should feel:

- calmer
- faster
- more legible
- more revenue-aware
- more intentional

The redesign should make the current UI feel obviously outdated by comparison.
