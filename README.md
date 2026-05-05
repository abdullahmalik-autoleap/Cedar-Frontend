# Cedar Frontend Template

A production-grade **frontend UI template** built with Next.js 16, React 19, Tailwind CSS 4, and TypeScript. Derived from a full-stack auto repair shop management platform, this template preserves all UI/UX patterns, layout systems, and component architecture — with backend logic completely stripped away and replaced with static mock data.

**Use this as a starting point for building dashboard-heavy, enterprise-grade applications** without worrying about backend wiring. Every screen renders, every route works, and all layout patterns are ready for you to plug in your own data layer.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| UI | [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/) |
| Components | Custom component library (55+ primitives), [Tremor](https://tremor.so/) charts, [Recharts](https://recharts.org/) |
| State | [TanStack React Query](https://tanstack.com/query), [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) validation |
| Animation | [Motion](https://motion.dev/) (Framer Motion) |
| Drag & Drop | [dnd-kit](https://dndkit.com/) |
| Internationalization | [next-intl](https://next-intl.dev/) (EN-CA, FR-CA, EN-US, ES-US) |
| Icons | [Lucide React](https://lucide.dev/) |
| Toasts | [Sonner](https://sonner.emilkowal.dev/) |
| Date Utilities | [date-fns](https://date-fns.org/) |

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/abdullahmalik-autoleap/Cedar-Frontend.git
cd Cedar-Frontend

# Install dependencies
npm install --legacy-peer-deps

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app opens directly to the Command Center dashboard. No login required.

---

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (dashboard)/              # Dashboard layout group (sidebar + shell)
│   │   ├── page.tsx              # Home — Command Center
│   │   ├── calendar/             # Appointments calendar
│   │   ├── work-board/           # Kanban work board
│   │   ├── repair-orders/        # Repair order list, detail, create
│   │   ├── customers/            # Customer list + detail
│   │   ├── catalog/              # Parts, labor, services catalog
│   │   ├── inventory/            # Stock, returns, transfers
│   │   ├── accounts-payable/     # AP + purchase orders
│   │   ├── reviews/              # Customer reviews
│   │   ├── messaging/            # Two-way SMS messaging
│   │   ├── reports/              # 20+ report screens
│   │   └── settings/             # Tags, oil sticker, languages
│   ├── (technician)/             # Technician mobile-first layout
│   │   └── tech/                 # Jobs, inspections, timesheets, etc.
│   ├── layout.tsx                # Root layout (providers, fonts, theme)
│   └── globals.css               # Tailwind + brand theming (3000+ lines)
├── features/                     # Feature-sliced modules
│   ├── command-center/           # Dashboard home screen
│   ├── calendar/                 # Calendar + appointments
│   ├── work-board/               # Kanban board
│   ├── repair-orders/            # RO management
│   ├── customers/                # CRM
│   ├── catalog/                  # Parts & services catalog
│   ├── inventory/                # Inventory management
│   ├── accounts-payable/         # Purchase orders & AP
│   ├── messaging/                # SMS conversations
│   ├── reports/                  # Business reports
│   ├── reviews/                  # Google & internal reviews
│   ├── settings/                 # App settings
│   ├── technician/               # Full technician mode (13 submodules)
│   ├── concerns/                 # Customer concern tracking
│   ├── vehicles/                 # Vehicle management
│   └── ...                       # 19 feature modules total
├── shared/
│   ├── components/
│   │   ├── ui/                   # 55+ reusable UI primitives
│   │   ├── layout/               # Shell, sidebar, nav, entity chrome
│   │   └── brand/                # Multi-brand logo system
│   ├── providers/                # Theme, query, location, socket, toaster
│   ├── hooks/                    # Shared hooks (pagination, filters, etc.)
│   ├── lib/                      # Utilities, formatters, design tokens
│   └── brand/                    # Brand theming engine
└── i18n/                         # Locale config + message loading
```

---

## Key Features

### Layout System
- **Collapsible + resizable sidebar** with hover-expand, keyboard shortcut (Cmd+B), and persistent width preference
- **Mobile-responsive drawer** with overlay backdrop
- **Dashboard shell** — header, sidebar, main content area
- **Technician shell** — bottom navigation, mobile-optimized screens
- **Mode switcher** — toggle between Dashboard and Technician views

### 61 Pre-built Routes
Every route compiles, renders, and returns a 200 — ready to build on:

| Area | Routes |
|------|--------|
| Dashboard | Command Center, Calendar, Work Board |
| Repair Orders | List, Detail (`[id]`), Create New |
| Customers | List, Detail (`[id]`) |
| Catalog | Items, Services, Suppliers, Warranties |
| Inventory | Stock, Returns, Transfers, Tire Storage |
| Reports | 20+ report types (sales, profitability, tax, attendance, etc.) |
| Technician | Jobs, Inspections, Timesheets, Earnings, Notifications |
| Settings | Tags, Oil Sticker, Languages |
| Other | Messaging, Reviews, Accounts Payable, Purchase Orders |

### Multi-Brand Theming
Built-in support for 6 brand themes via `data-brand` attribute on `<html>`:
- **Default** (teal)
- **Big-O Tires** (red)
- **Midas** (gold)
- **Touchette** (blue)
- **OK Tire** (green)
- **NAPA** (blue/yellow)

Each brand overrides the full color scale via CSS custom properties in `globals.css`.

### Dark Mode
Full dark mode support with `class` strategy. Toggle via the user preferences menu.

### Component Library (55+ primitives)
Buttons, inputs, filters, tables, modals, slideovers, charts, badges, chips, toggles, progress bars, pagination, and more — all with consistent design tokens and dark mode support.

### Internationalization
4 locales ready to use: `en-CA`, `fr-CA`, `en-US`, `es-US`. All UI strings come from `messages/*.json` via `next-intl`.

---

## How It Works

All data is **static mock data** defined in feature hook files. There are no API calls, no backend dependencies, and no environment variables required.

When you're ready to connect real data:

1. **Find the hook** for the feature you want to wire up (e.g., `src/features/customers/hooks/use-customers.ts`)
2. **Replace the mock return** with a real `useQuery` call to your API
3. The component layer doesn't change — it already consumes the hook's return shape

---

## Scripts

```bash
npm run dev       # Start development server (Turbopack)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

---

## License

Private — for internal use.
