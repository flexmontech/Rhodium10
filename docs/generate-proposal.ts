import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const NAVY_HEX = '1C2942';
const TEAL_HEX = '0D9488';
const SLATE_TEXT = '334155';
const MUTED_TEXT = '64748B';
const BORDER_HEX = 'CBD5E1';
const ROW_ALT_HEX = 'F8FAFC';

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
    border: {
      bottom: {
        color: TEAL_HEX,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26,
        color: NAVY_HEX,
        font: 'Calibri',
      }),
    ],
  });
}

function bodyParagraph(text: string, spaceAfter = 120): Paragraph {
  return new Paragraph({
    spacing: { after: spaceAfter, line: 276 },
    children: [
      new TextRun({
        text,
        size: 21,
        color: SLATE_TEXT,
        font: 'Calibri',
      }),
    ],
  });
}

function bulletItem(lead: string, detail: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80, line: 260 },
    children: [
      new TextRun({
        text: `${lead}: `,
        bold: true,
        size: 20,
        color: NAVY_HEX,
        font: 'Calibri',
      }),
      new TextRun({
        text: detail,
        size: 20,
        color: SLATE_TEXT,
        font: 'Calibri',
      }),
    ],
  });
}

function styledTable(headers: string[], rows: string[][], columnWidthsPct: number[]): Table {
  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((header, idx) =>
      new TableCell({
        width: { size: columnWidthsPct[idx], type: WidthType.PERCENTAGE },
        shading: { fill: NAVY_HEX, type: ShadingType.CLEAR },
        margins: { top: 120, bottom: 120, left: 140, right: 140 },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: header,
                bold: true,
                size: 19,
                color: 'FFFFFF',
                font: 'Calibri',
              }),
            ],
          }),
        ],
      })
    ),
  });

  const bodyRows = rows.map((row, rowIdx) =>
    new TableRow({
      children: row.map((cellText, colIdx) =>
        new TableCell({
          width: { size: columnWidthsPct[colIdx], type: WidthType.PERCENTAGE },
          shading:
            rowIdx % 2 === 1
              ? { fill: ROW_ALT_HEX, type: ShadingType.CLEAR }
              : undefined,
          margins: { top: 100, bottom: 100, left: 140, right: 140 },
          children: [
            new Paragraph({
              spacing: { line: 240 },
              children: [
                new TextRun({
                  text: cellText,
                  bold: colIdx === 0,
                  size: 19,
                  color: colIdx === 0 ? NAVY_HEX : SLATE_TEXT,
                  font: 'Calibri',
                }),
              ],
            }),
          ],
        })
      ),
    })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [headerRow, ...bodyRows],
  });
}

export function buildCommercialProposalDocument(businessName = 'Meridian Studio'): Document {
  return new Document({
    creator: 'Flexmon · RHODIUM10',
    title: 'RHODIUM10 Commercial Proposal, Pricing Tiers & Phase 2 Pipeline',
    description:
      'Proposed commercial fees, SaaS & managed tiers, onboarding setup types, and Phase 2 software connectivity roadmap for RHODIUM10.',
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1150, right: 1150, bottom: 1150, left: 1150 },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'RHODIUM10  |  Accounts Receivable & Payments Intelligence  |  Supported by Flexmon',
                    size: 17,
                    color: MUTED_TEXT,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Header Banner Block
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: 'RHODIUM10',
                bold: true,
                size: 40,
                color: NAVY_HEX,
                font: 'Calibri',
              }),
              new TextRun({
                text: '   |   Commercial Proposal & Phase 2 Architecture',
                bold: true,
                size: 24,
                color: TEAL_HEX,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: `Prepared by Flexmon Technology  ·  Live Preview Workspace: https://ais-pre-6nsjge23jclhor5lpggdk6-399143997404.us-east5.run.app  ·  Demo Profile: ${businessName}`,
                size: 19,
                color: MUTED_TEXT,
                font: 'Calibri',
              }),
            ],
          }),

          // 1. Product Purpose & Lean Rollout Philosophy
          sectionHeading('1. Executive Summary & Lean Rollout Strategy'),
          bodyParagraph(
            'RHODIUM10 is an accounts receivable, invoice-chasing, and payments intelligence platform built for small and mid-sized businesses. It gives finance teams clear visibility over unpaid balances, overdue aging risk, customer payment behavior, and graduated payment reminders.'
          ),
          bodyParagraph(
            'To protect capital and avoid unnecessary third-party API overhead prior to commercial client commitment, RHODIUM10 operates on a two-stage rollout: the current minimalist interactive workspace demonstrates the full operational workflow today, while live backend company software connections are activated cleanly on a per-client basis upon onboarding.'
          ),

          // 2. Proposed Subscription Tiers & Monthly Fees
          sectionHeading('2. Proposed Product Tiers & Monthly Fees'),
          bodyParagraph(
            'Pricing is structured to align cleanly with SMB accounting budgets while supporting higher-touch credit control through Flexmon:'
          ),
          styledTable(
            ['Tier', 'Monthly Fee', 'Included Volume & Seats', 'Key Capabilities'],
            [
              [
                'Starter (Self-Serve)',
                '$69 / month',
                'Up to 150 invoices/mo · 2 users',
                'Core receivables dashboard, CSV invoice import/export, manual payment marking, and Friendly/Overdue/Final reminder templates.',
              ],
              [
                'Growth (Connected SMB)',
                '$169 / month',
                'Up to 500 invoices/mo · Unlimited users',
                'Two-way Xero or QuickBooks Online sync, custom SPF/DKIM sender domain, scheduled reminder automation, and embedded Stripe Pay Now links.',
              ],
              [
                'Managed Pro (Flexmon Support)',
                '$449 / month',
                'Up to 2,000 invoices/mo · Unlimited users',
                'Everything in Growth plus Flexmon-managed onboarding, custom escalation playbooks, deliverability monitoring, and monthly receivables reviews.',
              ],
              [
                'Enterprise / Multi-Entity',
                'From $850 / month',
                'Custom volume · Multi-entity',
                'Dedicated single-tenant cloud database, Sage / NetSuite / custom ERP connectors, bespoke SLA, and priority Flexmon engineering support.',
              ],
            ],
            [20, 16, 22, 42]
          ),

          new Paragraph({ spacing: { after: 120 }, children: [] }),

          // 3. Commercial Setup Types & One-Time Onboarding Fees
          sectionHeading('3. Commercial Setup Types & Implementation Fees'),
          bodyParagraph(
            'Clients can select a deployment model matching their internal IT capacity and urgency:'
          ),
          styledTable(
            ['Setup Type', 'One-Time Setup Fee', 'Delivery Scope', 'Best For'],
            [
              [
                'Type A · Self-Serve Quickstart',
                '$0 (Included)',
                'Instant workspace provisioning, CSV ledger upload, currency/terms defaults, and standard reminder cadence.',
                'Lean founders testing automated follow-ups quickly.',
              ],
              [
                'Type B · Guided Software Integration',
                '$490 one-time',
                'OAuth connection to QuickBooks Online or Xero, DNS (SPF/DKIM) email authentication, and Stripe payment link setup.',
                'Growing B2B firms using cloud accounting software.',
              ],
              [
                'Type C · Flexmon Turnkey Managed Setup',
                '$1,250 one-time',
                'Full historical aging cleanup, custom customer-tier reminder scripts, ERP/API mapping, and live team training by Flexmon.',
                'Established SMEs wanting zero internal setup friction.',
              ],
              [
                'Type D · Private Dedicated License',
                'From $4,500 + retainer',
                'Isolated single-tenant deployment under client branding/domain with source handoff or ongoing Flexmon SLA.',
                'Accounting practices or enterprise buyers.',
              ],
            ],
            [23, 18, 37, 22]
          ),

          new Paragraph({ spacing: { after: 120 }, children: [] }),

          // 4. Phase 2 Backend Connectivity Pipeline
          sectionHeading('4. Phase 2 Backend Connectivity Pipeline (Activated on Client Sign-Off)'),
          bodyParagraph(
            'The current prototype intentionally runs without live external APIs to eliminate recurring platform credit burn before client activation. Once a client signs on, Flexmon connects RHODIUM10 directly to their existing company systems:'
          ),
          bulletItem(
            'Accounting & ERP Systems',
            'QuickBooks Online, Xero, Sage Business Cloud, Zoho Books, or scheduled SFTP/CSV bridges for custom internal ERPs.'
          ),
          bulletItem(
            'Payment Gateways & Auto-Reconciliation',
            'Stripe (Card 2.9% + $0.30; US ACH 0.8% capped at $5.00) and GoCardless Direct Debit so settled invoices update automatically via webhook.'
          ),
          bulletItem(
            'Corporate Email & SMS Delivery',
            'Dedicated transactional email (Resend / Postmark) verified on the client domain (accounts@clientcompany.com) with optional Twilio SMS escalation.'
          ),
          bulletItem(
            'Cloud Database & Team Security',
            'Multi-tenant PostgreSQL storage with Row-Level Security, role-based access permissions, and encrypted audit logs.'
          ),

          // 5. Flexmon Support vs. Standalone Recommendation
          sectionHeading('5. Delivery Model: Standalone SaaS vs. Flexmon Managed Support'),
          bodyParagraph(
            'RHODIUM10 can operate either as a standalone self-serve subscription or as a Flexmon-supported service, depending on the target customer:'
          ),
          bulletItem(
            'Standalone SaaS Model ($69–$169/mo)',
            'Best for tech-comfortable SMBs with simple invoice workflows. Delivers 80%+ software gross margins once core integrations are standardized.'
          ),
          bulletItem(
            'Flexmon Managed Support Model ($449+/mo + Setup Fee)',
            'Recommended for initial client acquisition. Most business owners prefer a partner to configure their accounting sync, verify email deliverability, and oversee overdue escalations—resulting in faster revenue, lower churn, and clear B2B differentiation.'
          ),
          bodyParagraph(
            'Next Step: Present this proposal alongside the live RHODIUM10 interactive workspace. Upon client approval of a tier and setup type, Flexmon activates only the exact software connectors required for that client environment.',
            60
          ),
        ],
      },
    ],
  });
}

export async function downloadCommercialProposalDocx(businessName?: string): Promise<void> {
  const doc = buildCommercialProposalDocument(businessName);
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'RHODIUM10_Commercial_Proposal.docx';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
