# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Enrollment No:** `2601040083`

## Completed Features

1. **Skill Marketplace** — 14 pre-seeded peer skill offers across 6 categories and 3 levels (`Beginner`, `Intermediate`, `Advanced`), with live search by title or mentor name, category/level filters, sorting by rating/cost/open slots, `Fully Booked` status enforcement, and category-based recommendations.
2. **Credit Wallet** — 10 starting credits per member, live balance, complete transaction ledger (`booking`, `refund`, `earning`), real-time ledger reconciliation verification (`Starting + Ledger Sum = Balance`), and CSV export.
3. **Session Booking** — Available time slots over the next 7 days, unique booking IDs (`BK-xxxx`), immediate credit deduction, and strict enforcement of all 5 booking blocks (insufficient credits, taken/past slot, max 3 active bookings, overlapping times, and self-booking).
4. **My Sessions** — Status tracking (`Booked`, `Completed`, `Cancelled`), 2-hour cancellation refund policy (100% refund ≥ 2h before start; 50% rounded down < 2h before start) with slot release, and one-time 1–5 star ratings on completed sessions.
5. **Mentor Desk** — Create validated skill offers with multiple time slots, view incoming bookings sorted by start time, mark `Booked` sessions `Completed` only after their start time to earn credits, and view the Top Mentors Leaderboard.
6. **Persistence & UX** — `localStorage` persistence across page refreshes, instant demo member switcher without login, `Reset Demo` control, and Light/Dark mode.

## Tech Stack & AI Tools Used

- **Stack:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, Vitest.
- **AI Tools:** Antigravity (Gemini) for architecture, business-rule engine, UI implementation, automated testing, and deployment.
