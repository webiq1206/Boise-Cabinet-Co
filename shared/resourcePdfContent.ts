import type { PdfBlock } from '@/lib/pdf/drawResourcePdf';
import { SITE_CONFIG } from './siteConfig';

const FOOTER = `${SITE_CONFIG.name} | ${SITE_CONFIG.siteUrl} | Planning resource - not a contract or quote`;

export const BUDGET_WORKSHEET_BLOCKS: PdfBlock[] = [
  {
    type: 'title',
    text: 'Treasure Valley Cabinet Budget Worksheet',
  },
  {
    type: 'subtitle',
    text: 'Use with our Boise Cabinet Cost Guide. Planning ranges only, firm numbers require written scope.',
  },
  { type: 'heading', text: '1. Project snapshot' },
  {
    type: 'checkboxes',
    items: [
      'Property address: _________________________________',
      'City (Ada / Canyon): _____________________________',
      'Target start season: _____________________________',
      'Will you occupy during installation? Yes / No',
    ],
  },
  { type: 'heading', text: '2. Preliminary instant estimate ranges (December 2026, Essential to Luxury finish; countertops and other trades separate)' },
  {
    type: 'table',
    headers: ['Project', 'Low', 'High', 'Your target'],
    rows: [
      ['Kitchen cabinets, medium kitchen, about 20 ft of base cabinets, no island', '$14,253', '$48,430', '___________'],
      ['Single vanity, 24 to 36 in, with top', '$2,109', '$9,960', '___________'],
      ['Double vanity, 60 to 72 in, with top', '$4,224', '$16,160', '___________'],
      ['Built-in bookshelves, 8 ft wall', '$3,731', '$11,070', '___________'],
      ['Walk-in closet system, 8 ft wall', '$1,245', '$3,460', '___________'],
      ['Whole-home program', 'Request a quote', 'Request a quote', '___________'],
    ],
  },
  { type: 'heading', text: '3. Budget line items (separate buckets)' },
  {
    type: 'table',
    headers: ['Category', 'Planned $', 'Notes'],
    rows: [
      ['Design & permits', '___________', ''],
      ['Cabinet contract', '___________', ''],
      ['Appliances (if kitchen)', '___________', 'Client-supplied typical'],
      ['Furnishings / window treatments', '___________', ''],
      ['Contingency (10–15%)', '___________', 'Older homes: use high end'],
      ['Temporary housing', '___________', 'If needed'],
    ],
  },
  { type: 'heading', text: '4. Compare bids fairly' },
  {
    type: 'checkboxes',
    items: [
      'Same demolition, haul-off, and protection scope',
      'Permits and engineering included the same way',
      'Allowances for tile, cabinets, fixtures aligned',
      'Schedule and payment milestones documented',
    ],
  },
  { type: 'heading', text: '5. Next steps' },
  {
    type: 'bullets',
    items: [
      `Instant estimate: ${SITE_CONFIG.siteUrl}/instant-estimate`,
      `Cost guide: ${SITE_CONFIG.siteUrl}/guides/boise-cabinet-cost-guide`,
      `Schedule consultation: ${SITE_CONFIG.siteUrl}/contact`,
      `Phone: ${SITE_CONFIG.phone}`,
    ],
  },
];

export const KITCHEN_BATH_CHECKLIST_BLOCKS: PdfBlock[] = [
  {
    type: 'title',
    text: 'Kitchen & Bath Planning Checklist',
  },
  {
    type: 'subtitle',
    text: 'Treasure Valley cabinet design and installation, print and bring to your consultation.',
  },
  { type: 'heading', text: 'Before design starts' },
  {
    type: 'checkboxes',
    items: [
      'Photos of existing space (wide + detail shots)',
      'Inspiration images (layout, style, finishes)',
      'List must-haves vs nice-to-haves',
      'Note existing issues (leaks, panel size, ventilation)',
      'Confirm Ada vs Canyon jurisdiction for permits',
    ],
  },
  { type: 'heading', text: 'Kitchen-specific' },
  {
    type: 'checkboxes',
    items: [
      'Appliance list (or placeholders), rough-in before drywall',
      'Cabinet line: stock / value / custom',
      'Island size and walkway clearances',
      'Open wall removal? Structural beam needed?',
      'Lighting plan: cans, pendants, under-cabinet',
    ],
  },
  { type: 'heading', text: 'Bathroom-specific' },
  {
    type: 'checkboxes',
    items: [
      'Guest vs master, separate budgets',
      'Shower type: curbless / walk-in / tub-shower',
      'Ventilation and heat planned with layout',
      'Aging-in-place features (height, blocking, width)',
      'Waterproofing inspection before tile',
    ],
  },
  { type: 'heading', text: 'Timeline checkpoints' },
  {
    type: 'table',
    headers: ['Phase', 'Target date', 'Done'],
    rows: [
      ['Consultation', '___________', '[ ]'],
      ['Preliminary scope', '___________', '[ ]'],
      ['Design lock / cabinets ordered', '___________', '[ ]'],
      ['Permits approved', '___________', '[ ]'],
      ['Construction start', '___________', '[ ]'],
    ],
  },
  { type: 'heading', text: 'during installation' },
  {
    type: 'checkboxes',
    items: [
      'Temporary kitchen or bath plan if staying in home',
      'Dust protection and daily access agreed',
      'Selection deadlines met to avoid delays',
      'Change orders in writing before work proceeds',
    ],
  },
  { type: 'heading', text: 'Resources' },
  {
    type: 'bullets',
    items: [
      `${SITE_CONFIG.siteUrl}/guides/boise-kitchen-cabinet-guide`,
      `${SITE_CONFIG.siteUrl}/guides/boise-bathroom-vanity-guide`,
      `${SITE_CONFIG.siteUrl}/guides/cabinet-project-process-guide`,
    ],
  },
];

export const ADA_CANYON_PERMIT_BLOCKS: PdfBlock[] = [
  {
    type: 'title',
    text: 'Ada vs Canyon County Cabinet Permits',
  },
  {
    type: 'subtitle',
    text: 'Quick reference for Treasure Valley homeowners, timelines are estimates.',
  },
  { type: 'heading', text: 'Which county am I in?' },
  {
    type: 'table',
    headers: ['Area', 'County', 'Portal'],
    rows: [
      ['Boise, Meridian, Eagle', 'Ada', 'Ada County Planning'],
      ['Kuna, Star', 'Ada', 'Ada County Planning'],
      ['Nampa, Middleton', 'Canyon', 'Canyon County'],
      ['Caldwell', 'Canyon', 'Canyon County'],
    ],
  },
  { type: 'heading', text: 'When permits are usually required' },
  {
    type: 'bullets',
    items: [
      'Removing or adding walls (structural)',
      'Moving plumbing drains or water lines',
      'Adding or relocating electrical circuits',
      'Additions, ADUs, covered patios tied to structure',
    ],
  },
  { type: 'heading', text: 'Often minimal review' },
  {
    type: 'bullets',
    items: [
      'Like-for-like fixture swaps in same location',
      'Cabinet refacing without MEP changes',
      'Cosmetic finishes when no layout change',
    ],
  },
  { type: 'heading', text: 'Typical timeline bands' },
  {
    type: 'table',
    headers: ['Phase', 'Ada County', 'Canyon County'],
    rows: [
      ['Plan prep', '2–6 weeks', '2–6 weeks'],
      ['Review / comments', '2–8 weeks', '2–8 weeks'],
      ['Inspections', 'during installation', 'during installation'],
    ],
  },
  { type: 'heading', text: 'Homeowner checklist' },
  {
    type: 'checkboxes',
    items: [
      'Confirm jurisdiction before ordering cabinets',
      'Ask if permits are in contractor scope',
      'Respond to plan-check comments quickly',
      'Do not cover work before rough inspections',
      'HOA review separate (Eagle, master-planned areas)',
    ],
  },
  { type: 'heading', text: 'Learn more' },
  {
    type: 'bullets',
    items: [
      `Visual flowchart: ${SITE_CONFIG.siteUrl}/resources/ada-canyon-permit-flow`,
      `Process guide: ${SITE_CONFIG.siteUrl}/guides/cabinet-project-process-guide`,
    ],
  },
];

export const PDF_FOOTERS = {
  budget: FOOTER,
  checklist: FOOTER,
  permits: FOOTER,
} as const;
