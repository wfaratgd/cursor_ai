# Cursor UI

A modern React app built with TypeScript, Vite, Tailwind CSS, and Playwright. Features a Kanban board, social media feed, product catalog, registration flow, dashboard, and dark mode support.

## Setup

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Run development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Build

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

### Run E2E tests

```bash
npm run test:e2e
```

### Run E2E tests with UI

```bash
npm run test:e2e:ui
```

## Test Reports

After running `npm run test:e2e`, open the HTML report to view results:

**[View Test Report](./playwright-report/index.html)**

> Run `npx playwright show-report` to open the latest report in your browser.

## Screenshots

| [Home](screenshots/home.png) | [Products](screenshots/products.png) |
|:---:|:---:|
| ![Home](screenshots/home.png) | ![Products](screenshots/products.png) |

| [Kanban Board](screenshots/kanban.png) | [Feed](screenshots/feed.png) |
|:---:|:---:|
| ![Kanban Board](screenshots/kanban.png) | ![Feed](screenshots/feed.png) |

| [Dashboard](screenshots/dashboard.png) | [Registration](screenshots/register.png) | [Settings](screenshots/settings.png) |
|:---:|:---:|:---:|
| ![Dashboard](screenshots/dashboard.png) | ![Registration](screenshots/register.png) | ![Settings](screenshots/settings.png) |

---

## Prompts Used to Build This App

This app was created iteratively with AI-assisted development. Here is a brief summary of the main prompts used:

### Core UI Components
- **UserProfile** – Avatar, name, bio, stats, and Follow/Message/Edit actions
- **ProductCard** – Product image, title, price, StarRating, Add to Cart
- **SettingsPanel** – Tabs (Profile, Notifications, Privacy, Appearance) with ToggleSwitch
- **Navbar** – Logo, nav links, search, UserDropdown, MobileMenu

### Pages & Features
- **Kanban Board** – Todo, In Progress, Done columns with task cards, assignees, due dates, priority labels, and drag-and-drop
- **Social Media Feed** – CreatePost, PostCard with like/comment/share, CommentSection with reply threads, infinite scroll placeholder
- **Products Page** – Search, category filter, price range, sort, pagination
- **Registration** – Multi-step form (account → profile → review) with validation
- **Dashboard** – KPICards, ChartPlaceholder, DataTable
- **Theme** – Light/dark/system with ThemeContext and localStorage

### Testing
- **Kanban E2E** – Structure, drag-and-drop, accessibility (aria-labels, roles), responsive design, error handling
- **Feed E2E** – Create post, like/comment/share, accessibility, responsive design, error handling
- **Registration E2E** – Validation, multi-step flow, accessibility (labels, aria-invalid, role="alert")
- **Product Search E2E** – Search, filters, pagination, empty states

### Patterns Applied
- TypeScript throughout
- Tailwind CSS with `dark:` variants
- `data-testid` for stable E2E selectors
- Error states triggered via `?error=1` URL param
- ARIA attributes for screen readers
