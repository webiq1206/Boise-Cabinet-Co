import { buildSectionsHtml, CITIES_LIST, PILLAR_BOISE, PILLAR_TV, type ContentSection } from './snippets';

const sections: ContentSection[] = [
  {
    h2: 'What should Treasure Valley homeowners budget for custom cabinets in 2026?',
    paragraphs: [
      `Most cabinet packages we scope across ${CITIES_LIST} fall into planning bands, not single sticker prices. A laundry refresh in Meridian is not priced like a large custom kitchen in the North End. National averages rarely account for Ada County plan review, Canyon County submission portals, Idaho labor markets, or the finish level common in Eagle.`,
      `This guide is the pillar for our <strong>Boise Cabinet Costs</strong> hub. Use it to understand typical ranges, then read the linked articles on kitchen, bathroom, whole-home, built-in, and luxury cabinet costs for project-specific detail.`,
      `For a rough planning number before design, start with our <a href="/instant-estimate">instant estimate</a>, then schedule a consultation for a written scope.`,
    ],
  },
  {
    h2: 'Typical custom cabinet cost ranges by project type in Boise',
    paragraphs: [
      'The table below is the instant estimator, for cabinetry supplied and installed. A kitchen figure is a small Essential kitchen through a large Luxury kitchen: existing cabinets removed, no island, no countertops, and an address entered. A vanity figure is a single Essential vanity or a double Signature vanity, with the old vanity removed. A built-in figure is an 8 ft Essential closet through a Luxury media wall. Whole-home, outdoor, and luxury multi-room work is priced in design.',
    ],
    table: {
      className: 'cost-table',
      headers: ['Project type', 'Typical planning range', 'Typical timeline'],
      rows: [
        ['Kitchen cabinets (full)', '{{price:kitchen-span}}', '6 to 14 weeks'],
        ['Bathroom vanity (guest)', '{{price:vanity-single-essential}}', '3 to 6 weeks'],
        ['Bathroom vanity (master)', '{{price:vanity-double-signature}}', '4 to 10 weeks'],
        ['Whole-home cabinet package', 'Priced room by room', '8 to 20 weeks'],
        ['Built-ins and closet systems', '{{price:builtins-span}}', '4 to 12 weeks'],
        ['Outdoor kitchen cabinets', 'Priced in design', '6 to 12 weeks'],
        ['Luxury custom cabinetry', 'Priced in design', '10 to 24 weeks'],
      ],
    },
  },
  {
    h2: 'What the planning ranges include and exclude',
    paragraphs: [
      'Every range on our site is for cabinetry from the instant estimator. A kitchen is a small, medium, or large kitchen with standard uppers. A vanity is a single, double, or 5 ft custom or floating vanity. A built-in is an 8 ft wall, or a media wall. Optional items are priced only when your scope includes them.',
    ],
    table: {
      className: 'cost-table',
      headers: ['Item', 'In the planning range?'],
      rows: [
        ['Cabinet boxes, doors and drawer fronts in your chosen line and finish', 'Included'],
        ['Delivery, installation, leveling and scribing', 'Included'],
        ['Fillers, toe kicks and finished end panels', 'Included'],
        ['Pulls and knobs, and installing them', 'Included'],
        ['Removing packaging from the installed cabinets', 'Included'],
        ['Removal and haul-away of existing cabinets', 'Optional, priced when in scope'],
        ['Crown, light rail and interior accessories (roll-outs, trash pull-outs, organizers)', 'Optional, priced when in scope'],
        ['Countertops and backsplash', 'Excluded (we coordinate openings; we do not supply stone)'],
        ['Demolition beyond cabinet removal, drywall, flooring and paint repair', 'Excluded'],
        ['Plumbing, electrical, gas and other trades', 'Excluded'],
        ['Appliances and permits', 'Excluded'],
      ],
    },
  },
  {
    h2: 'Boise cabinet cost index (June 2026 planning bands)',
    /* ONE `paragraphs` key only. This section carried two, so the object
       literal silently kept the last and dropped the first - taking the
       index's own source line and its "Last updated June 2026" attribution
       off the published page. buildSectionsHtml renders paragraphs before
       the table and has no after-table slot, so all three sit here. */
    paragraphs: [
      'This index summarizes midpoint planning bands from Treasure Valley consultations. Figures are updated quarterly for budgeting and comparison, not contract pricing. Firm numbers require approved shop drawings and finish selections.',
      'Eagle and foothills projects often exceed these midpoints on finish tier and scale; Nampa and Caldwell projects at value finish levels often land below. Use the <a href="/instant-estimate">instant estimate</a> for a preliminary price range for your room.',
      'Source: Boise Cabinet Co planning ranges across Boise, Meridian, Nampa, Eagle, Kuna, Caldwell, and Star. Last updated June 2026. Midpoints are installed cabinetry only.',
    ],
    table: {
      className: 'cost-table',
      headers: ['Project type', 'Midpoint installed (2026)', 'Per linear foot note'],
      rows: [
        ['Kitchen cabinets (full)', '{{price:kitchen-medium-signature}}', '{{price:kitchen-medium-signature-perft}} per foot of base on a medium Signature kitchen'],
        ['Bathroom vanity (guest)', '{{price:vanity-single-essential}}', 'Single vanity, not per foot'],
        ['Bathroom vanity (master)', '{{price:vanity-double-signature}}', 'Double vanity, old vanity removed'],
        ['Whole-home cabinet package', 'Priced room by room', 'Coordinated finish program'],
        ['Built-ins / closet (single room)', '{{price:builtins-closet-essential}}', '8 ft Essential closet'],
        ['Outdoor kitchen cabinets', 'Priced in design', 'Weather-rated construction'],
      ],
    },
  },
  {
    h2: 'How much do kitchen cabinets cost in Boise?',
    paragraphs: [
      'Kitchen cabinets are the most common inquiry in Boise and Meridian. Layout changes, adding an island, extending uppers, or reworking the sink wall, drive both design time and field measure complexity. Cabinet line (stock, value, custom), door style, and interior organizers compound quickly.',
      'Preview a common door and finish pairing from our catalog:',
      '[[catalog door modern-shaker]]',
      '[[catalog finish woodgrain-canyon-oak]]',
      'Countertops, appliances, and plumbing are typically coordinated separately; we guide rough-in and cabinet openings but do not supply stone or appliances. Budget a full appliance suite separately, often $8,000 to $25,000 in 2026.', // hardcoded-price-allow: appliance suite, not a cabinet price
      'Read our dedicated article: <a href="/blog/custom-kitchen-cabinet-cost">How much do custom kitchen cabinets cost?</a>. Explore <a href="/cabinets/kitchen">kitchen cabinet catalog</a> and <a href="/guides/boise-kitchen-cabinet-guide">Boise kitchen cabinet guide</a>.',
    ],
  },
  {
    h2: 'How much do bathroom vanities cost in the Treasure Valley?',
    paragraphs: [
      'Powder-room vanities in Star, Middleton, and Kuna often land in the mid four figures for value cabinet lines with quartz tops coordinated by others. Master vanities with wide drawers, tower storage, and layout changes commonly reach higher four-figure or five-figure ranges.',
      'Floating vanities and curbless-adjacent bath layouts require precise wall blocking and plumbing locations that affect both shop drawings and installation.',
      'See <a href="/blog/bathroom-vanity-cost-boise">Bathroom Vanity Cost Boise</a> and <a href="/cabinets/bathroom">bathroom vanity catalog</a>.',
    ],
  },
  {
    h2: 'Whole-home cabinet costs across Ada and Canyon County',
    paragraphs: [
      'Whole-home programs coordinate door style, finish, and hardware across kitchen, baths, laundry, mudroom, and built-ins under one specification. Sequencing matters: lock the master palette before fabrication starts on the first room.',
      'Older Treasure Valley homes may need field scribing and filler strategies when walls are out of plumb, hold contingency for adjustments at install.',
      'Our <a href="/guides/whole-home-cabinetry-guide">whole-home cabinetry guide</a> goes deeper.',
    ],
  },
  {
    h2: 'Built-in and storage cabinet costs in Idaho',
    paragraphs: [
      'Entertainment centers, mudroom lockers, pantry systems, and closet built-ins scale with linear footage and hardware. Matching existing trim profiles in Eagle and Boise Bench homes adds shop time.',
      'Outdoor kitchen and bar cabinets need weather-rated materials and often longer lead times.',
      'Review the <a href="/guides/built-in-cabinet-guide">built-in cabinet guide</a> and the <a href="/cabinets/built-ins">built-in catalog</a>.',
    ],
  },
  {
    h2: 'What does luxury custom cabinetry cost in Eagle and the Foothills?',
    paragraphs: [
      'Luxury cabinet programs emphasize fully custom construction, specialty finishes, integrated lighting, and meticulous install in occupied homes. HOA design review in Harris Ranch and Eagle Foothills adds weeks to front-end scheduling.',
      'Expect dedicated design development, sample doors, and white-glove protection of finished floors. A single luxury kitchen can exceed mid-range whole-home cabinet budgets when millwork and hardware are complex.',
    ],
  },
  {
    h2: 'Cabinet cost per linear foot in Boise, is it useful?',
    paragraphs: [
      'Cost per linear foot is a shorthand, not a contract price. It varies by line, door style, interior accessories, and whether installation is included. Pantry walls and islands count differently than base runs alone.',
      'For whole-home or large kitchen planning, many homeowners ask for a $/LF range after preliminary design. We publish realistic bands in <a href="/blog/cabinet-cost-per-linear-foot">cabinet cost per linear foot in Boise</a>.',
    ],
    table: {
      className: 'cost-table',
      headers: ['Project context', 'Preliminary range'],
      rows: [
        ['8 ft Essential closet', '{{price:builtins-closet-essential}}'],
        ['Value kitchen package', '$450 to $750 or more'], // hardcoded-price-allow: published statistic, not a P5 price
        ['Custom kitchen', '$750 to $1,200 or more'], // hardcoded-price-allow: published statistic, not a P5 price
        ['Built-in wall (entertainment / office)', '$675 to $1,200 or more'], // hardcoded-price-allow: published statistic, not a P5 price
      ],
    },
  },
  {
    h2: 'What impacts cabinet costs in Boise more than anywhere else?',
    paragraphs: [
      'Local drivers include: shop capacity, material lead times, field conditions at measure, door style and finish tier, and whether you buy through a dealer or a local custom shop.',
      'Layout changes, soffit removal, and panel upgrades add design and install time. Interior accessories (pull-outs, spice trays, appliance garages) move budget without changing room size.',
    ],
  },
  {
    h2: 'How to budget for cabinets in the Treasure Valley',
    paragraphs: [
      'Start with priorities: which rooms are must-haves vs phased later. Allocate design, fabrication, delivery, installation, hardware, and contingency separately instead of one opaque number.',
      'Temporary kitchen setups and storage are often overlooked during a full kitchen cabinet replacement. Phased room delivery can reduce disruption but may extend calendar time.',
    ],
    list: [
      'Define must-have rooms and phased work',
      'Get a planning range from a written preliminary scope',
      'Hold 10–15% contingency for field adjustments at install',
      'Budget countertops, appliances, and plumbing separately',
      'Plan for cabinet lead times before demo day',
    ],
  },
  {
    h2: 'Cabinet timeline expectations in Boise, Meridian, and Nampa',
    paragraphs: [
      'Timelines depend on design duration, shop backlog, material lead times, and install sequencing, not just installation days. Kitchen packages with layout changes often need field measure after rough work is complete.',
    ],
    table: {
      className: 'timeline-table',
      headers: ['Phase', 'Typical duration'],
      rows: [
        ['Design & selections', '2 – 8 weeks'],
        ['Fabrication', '4 – 12 weeks'],
        ['Delivery & installation (kitchen)', '3 – 10 days'],
        ['Whole-home phased program', '2 – 6 months'],
      ],
    },
  },
  {
    h2: 'Permits and coordination: Ada County vs Canyon County',
    paragraphs: [
      'Boise, Meridian, Eagle, Kuna, and Star fall under Ada County for most residential work. Nampa, Middleton, and Caldwell are in Canyon County with different portals and review cadence.',
      'Cabinet-only replacements often need minimal permit review; moving plumbing, gas, or structural elements requires coordinated plans and inspections.',
      'We coordinate permits when scope includes layout changes. See <a href="/guides/cabinet-project-process-guide">cabinet project process guide</a> for timelines and milestones.',
    ],
  },
  {
    h2: 'Custom shop vs big box: what it means for your number',
    paragraphs: [
      'A local custom shop offers layout flexibility, shop drawings, and install accountability. Big-box and stock lines can look cheaper on paper but often shift field labor, fillers, and revision risk to the homeowner.',
      'When comparing quotes, match line items: measure, shop drawings, delivery, install, hardware, and warranty. Our <a href="/guides/choose-cabinet-company-boise">choose a cabinet company guide</a> covers vetting in depth.',
    ],
  },
  {
    h2: 'How Boise housing stock affects cabinet price',
    paragraphs: [
      'North End bungalows and Boise Bench ranches often need creative filler and scribe strategies. 1990s–2010s subdivisions in Meridian, Kuna, and Star may have builder-grade boxes worth replacing with full-height uppers and better organizers.',
      'Eagle and Foothills homes frequently feature larger kitchens, butler pantries, and HOA standards that influence exterior-adjacent casework and timeline.',
    ],
  },
  {
    h2: 'Climate and seasonal considerations in Idaho',
    paragraphs: [
      'Dry summers favor exterior-adjacent casework delivery; winter installs require heat and humidity control for wood movement. Freeze-thaw cycles matter for outdoor kitchen bases and drainage.',
      'Book design early if you want installation complete before holidays or school years, shop schedules tighten in peak months across the valley.',
    ],
  },
  {
    h2: 'ROI and resale: what cabinet upgrades return in the Treasure Valley',
    paragraphs: [
      'Kitchen and bath cabinet updates generally offer strong lifestyle return; resale math depends on neighborhood comps in Boise, Meridian, and Eagle. Over-improving relative to the street rarely pays off.',
      'Coordinated whole-home palettes can help resale presentation when finishes feel intentional, not piecemeal.',
      'We address ROI by project type in our <a href="/guides/cabinet-roi-guide-boise">cabinet ROI guide</a>.',
    ],
  },
  {
    h2: 'Common budgeting mistakes Treasure Valley homeowners make',
    paragraphs: [
      'Underestimating shop lead time, delaying hardware selections until fabrication, and assuming the lowest bid includes install and warranty are the top three issues we see after a project starts.',
      'Another mistake is ignoring temporary kitchen setup during a full cabinet replacement. Phased delivery can reduce disruption but may extend calendar time.',
    ],
    list: [
      'Skipping written specifications before signing',
      'Comparing quotes with different lines and hardware',
      'Leaving finish selections to “later”',
      'Forgetting field measure timing relative to rough construction',
      'No contingency for out-of-plumb walls at install',
    ],
  },
  {
    h2: 'Expert recommendations from Boise Cabinet Co',
    paragraphs: [
      'We are a custom cabinet company serving homeowners throughout the Treasure Valley. Our process: consultation, field measure, design approvals, fabrication, delivery, installation, and warranty walkthrough.',
      'We do not publish bait pricing or “starting at” numbers without seeing your space. We do publish honest planning ranges so you can decide whether to invest in design before you commit to fabrication.',
    ],
  },
  {
    h2: 'Boise-specific considerations for 2026 cabinet planning',
    paragraphs: [
      'Material lead times and local labor demand still influence 2026 budgets. Tariffs and supply chains affect specialty hardware and imported components, lock long-lead items early in design.',
      'If you are in a mapped floodplain or hillside overlay (common near the Bench and Foothills), coordinate structural and casework dimensions before pricing is firm.',
      `For city-level context, read <a href="${PILLAR_BOISE}">Boise Custom Cabinet Guide</a> and the <a href="${PILLAR_TV}">Treasure Valley Cabinet Guide</a>.`,
    ],
  },
  {
    h2: 'Next steps: from planning range to written scope',
    paragraphs: [
      'Use the cost cluster articles linked from this hub for room-by-room detail. When you are ready, schedule a consultation, we will walk your space, discuss goals, and outline a realistic path from design through installation.',
      'Explore cabinetry by room: <a href="/cabinets">cabinet catalog</a>, <a href="/catalog">collections</a>, <a href="/cabinets/kitchen">kitchen</a>, <a href="/cabinets/bathroom">bathroom</a>, and <a href="/compare">compare lines</a>.',
    ],
  },
];

export const BOISE_REMODELING_COST_GUIDE_HTML = buildSectionsHtml(sections);

export const BOISE_REMODELING_COST_QUICK_ANSWER =
  'Treasure Valley custom cabinets start at {{price:vanity-from}} for a single Essential vanity with the old vanity removed. Most full kitchens fall between {{price:kitchen-span}}: a small Essential kitchen through a large Luxury kitchen, existing cabinets removed, no island, no countertops, and an address entered. A double Signature vanity is {{price:vanity-double-signature}}. Whole-home packages are priced room by room. Ranges cover cabinetry supplied and installed; countertops, demolition, haul-away beyond the stated removal, and other trades are separate. Exact cost depends on size, door style, interior accessories, install complexity, and shop lead times.';

export const BOISE_REMODELING_COST_TAKEAWAYS = [
  'Use planning ranges by room type, not a single $/LF number for every cabinet project.',
  'Shop lead time and selections lock before fabrication drive calendar success.',
  'Hold contingency for field scribing and out-of-plumb walls in older Treasure Valley homes.',
  'Countertops, appliances, and plumbing are often separate from cabinet contracts.',
  'Compare quotes only after line, hardware, and install scope are aligned.',
];
