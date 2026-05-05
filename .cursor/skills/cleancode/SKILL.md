---
name: cleancode
description: >-
  Audit and auto-fix frontend code against the project's frontend rules
  (.cursor/rules/frontend.mdc). Use when the user invokes /cleancode, asks to
  clean up code, check rule compliance, or lint a feature/file against the
  frontend coding standards.
---

# /cleancode Workflow

When the user invokes `/cleancode <scope>`:

- `<scope>` is a file path, directory, or feature name
  (e.g. `src/features/auth`, `src/shared/components/ui/input.tsx`).
- If no scope is provided, ask the user to specify one before proceeding.

## Phase 1 — Discover

1. Resolve the scope to concrete files. For directories, gather all `.ts` /
   `.tsx` files recursively using Glob.
2. Exclude from the audit:
   - Test files (`*.test.ts`, `*.test.tsx`)
   - Barrel files (`index.ts`) — they follow different rules
   - Generated types and `node_modules`
3. Read `.cursor/rules/frontend.mdc` to load the current rule set. Rules evolve;
   always read the file rather than relying on cached knowledge.
4. Read each target file in the scope.

## Phase 2 — Audit

Run every file through the checklist below. For each violation found, record:

- **File path and line range**
- **Category** (from the checklist)
- **Severity**: Critical / Warning / Info
- **What's wrong** (one-line description)

Use Grep across the scope for pattern-based checks (e.g. `gray-` classes,
`any` types, `console.log`). Use Read for structural checks (file ordering,
component patterns).

After scanning all files, print a summary report grouped by file:

```
## Audit Report — <scope>

### src/features/foo/components/bar.tsx
- [Critical] TypeScript: uses `any` on line 42
- [Warning] Styling: uses `gray-200` instead of `slate-200` on line 18
- [Info] Structure: file is 214 lines (guideline: ~200)

### src/features/foo/hooks/use-bar.ts
- [Warning] Data fetching: raw fetch + useState instead of useMutation

### Summary
Files scanned: 12
Critical: 2 | Warning: 5 | Info: 3
```

Then immediately proceed to Phase 3.

## Phase 3 — Fix

1. Work through violations file by file, starting with Critical, then Warning,
   then Info.
2. After fixing each file, run `ReadLints` on it to catch regressions.
3. After all files are fixed, run `npx tsc --noEmit` as a final type-check.
4. Print a summary of what was fixed and any items that could not be
   auto-resolved (e.g. architectural issues that need human decisions).
5. Offer to `/commit`.

---

## Audit Checklist

### 1. Component structure

- File exceeds ~200 lines (component), ~100 lines (hook), ~80 lines (utility)
- Missing section ordering: Imports → Schema → Types → Component → Helpers
- Uses `export default` outside of a Next.js page/layout
- Form component missing a `// ── Schema ──` section between imports and types

### 2. Shared UI primitives

- Form-capable component (`Input`, `Select`, `Textarea`, `Checkbox`) missing
  `forwardRef`
- Missing `displayName` assignment after `forwardRef`
- Missing `useId()` for auto-generated id/htmlFor linkage
- Hand-rolled `<label>` + `<input>` + error `<span>` triple instead of using
  the shared `Input` component
- Hand-rolled text classes instead of using `Typography` or `textStyle` tokens

### 3. TypeScript

- Uses `: any` or `as any`
- Uses `as` type assertion without a preceding type guard / `unknown` narrowing
- Uses `enum` instead of `as const` + derived union type
- Optional fields where a discriminated union would be clearer

### 4. State management

- `useState` used for form field values (should be React Hook Form)
- `useState` used for mutation loading/error (should be `useMutation`)
- API data stored in `useState` / `useReducer` / Zustand (should be TanStack
  Query)
- `useEffect(() => setSomeFlag(true), [])` client-ready hack

### 5. Data fetching

- Inline `fetch()` inside a component (should be in `services/api/endpoints/`)
- `useState` + manual `setLoading` / `setError` instead of `useMutation`
- Endpoint function returns error shape instead of throwing `Error`
- `mutationFn` contains inline fetch instead of referencing a typed endpoint
- Missing `onSuccess` / `onError` handlers on `useMutation`

### 6. Forms

- Missing Zod schema (no `z.object` / `z.infer`)
- Submit button uses `type="button"` + `onClick` instead of `type="submit"`
- Form submission through raw async handler instead of `useMutation`
- Uses `register()` for non-trivial inputs instead of `Controller`
- Missing `zodResolver` in `useForm` config

### 7. Styling

- Uses `gray-`, `zinc-`, `stone-`, or `neutral-` Tailwind classes (should be
  `slate-`)
- Lucide icon missing `strokeWidth={1.5}` (or uses default `2`)
- Lucide icon not using `h-4 w-4` in buttons/inputs
- Hardcoded hex or pixel values instead of Tailwind theme tokens
- Dark mode uses `dark:bg-gray-*` instead of navy hex tokens

### 8. Imports

- Relative path goes up more than one level (`../../..`)
- Missing `import type` for type-only imports
- Import groups not separated by blank lines
- Imports from a feature's internal files outside that feature (not through
  barrel)

### 9. Accessibility

- Form input missing a visible `<label>` or `aria-label`
- Icon-only button missing `aria-label`
- Error message missing `role="alert"`
- Non-semantic element used where a semantic one exists (e.g. `<div>` as a
  button)
- `aria-invalid` not set on inputs with error state

### 10. Anti-patterns

- `console.log` in non-test code
- Business logic inside `page.tsx` or `layout.tsx`
- `useEffect` used for data fetching
- `useEffect` used for logic that should be an event handler or derived state
- File named `utils.ts` or `helpers.ts` (should be descriptive)
- Empty `catch` block
- Commented-out code
- TODO/FIXME without a ticket number (e.g. `// TODO(AL-1234)`)
- String literal used in more than one place without extraction to a constant
