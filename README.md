# RHODIUM10 — Receivables Intelligence Workspace

RHODIUM10 is a receivables-management interface concept for small and mid-sized businesses. It brings invoice visibility, customer balances, collection activity and reminder drafting into a single workspace.

**Built by FLEXMON LLC.**

## Product capabilities in this build

- Receivables dashboard with outstanding, pending and overdue balances.
- Invoice and customer views.
- Invoice creation and status updates.
- Customer payment-behaviour summaries.
- Reminder workflow with friendly, overdue and final-notice tones.
- Activity history and receivables charts.
- Workspace profile and settings.

## Technology

- React and TypeScript
- Vite
- Tailwind CSS
- Recharts
- Browser local storage for workspace state

## Local development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

The development server uses port 3000 by default.

Production build:

```bash
npm run build
npm run preview
```

## Current implementation limits

This repository is a demo build as a production accounting or payment platform.

- Workspace records are stored in the browser's local storage. There is no production database integration in the inspected implementation.
- The sign-in screen is a demo access gate for user credentials.
- Invoice and reminder actions update local demonstration state; no live email, payment collection or accounting platform integration was verified.
- Seeded customer, invoice and company records are sample content. Confirm that all details are approved for publication before using this repository as a public portfolio example.
- Do not enter customer, invoice, banking or other confidential financial information.

## Roadmap boundary

A production deployment would require authenticated users, tenant isolation, a secure database, audit logging, backups, access controls, validated integrations and privacy/security review. Those capabilities should not be assumed to exist in this MVP.

## Intellectual property

@Flexmon Intellectual Property © FLEXMON LLC. All rights reserved. Proprietary work. Do not copy without prior written permission or signed contract.
