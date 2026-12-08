/**
 * Generated hub content, cabinet-focused pillars and cluster posts.
 * Cluster slugs align with shared/contentHubs.ts CONTENT_MANIFEST.
 */
import { buildClusterPost, buildPillarGuide } from './contentFactory';
import { SITE_CONFIG } from '../siteConfig';
import type { BlogPostData } from '../blogContent';
import type { GuidePageData } from '../guideContent';

const k = '/cabinets/kitchen';
const b = '/cabinets/bathroom';
const bi = '/cabinets/built-ins';
const out = '/cabinets/outdoor';

// , ,  Kitchen cabinets , , 
export const KITCHEN_PILLAR = buildPillarGuide({
  slug: 'boise-kitchen-cabinet-guide',
  title: 'Boise kitchen cabinet guide',
  seoTitle: 'Boise Kitchen Cabinet Guide | Treasure Valley',
  metaDescription:
    'Definitive kitchen cabinet guide for Boise and the Treasure Valley: layouts, door styles, finishes, timelines, and custom cabinetry planning.',
  excerpt:
    'Plan custom kitchen cabinets in Boise, Meridian, or Eagle with layouts, door styles, finishes, and local delivery timelines.',
  hubSlug: 'kitchen-cabinets',
  tags: ['kitchen', 'cabinets', 'boise'],
  quickAnswer:
    'For new cabinets installed in a medium kitchen with about 20 feet of base cabinets, standard uppers and no island, with the existing cabinets removed, our instant estimate gives a preliminary range of $14,253 to $48,430 across the four finish levels, Essential to Luxury (December 2026), countertops not included. Lead times run 6 to 12 weeks after design lock depending on scope and finishes.',
  takeaways: [
    'Lock layout before ordering cabinets.',
    'Cabinet lead times drive the calendar, order at design lock.',
    'Match door style and finish across kitchen and adjacent spaces.',
    'Panel-ready appliances need rough-in dimensions early.',
  ],
  linkedClusterSlugs: [
    'kitchen-cabinet-timeline-boise',
    'kitchen-layout-ideas-boise-homes',
    'kitchen-cabinet-trends',
    'open-kitchen-cabinet-storage',
    'kitchen-island-design-guide',
    'walk-in-pantry-design-guide',
    'cabinet-door-styles-guide',
    'cabinet-finishes-colors-guide',
    'cabinet-hardware-guide',
  ],
  linkedServices: ['kitchen'],
});

const kitchenClusters = [
  ['kitchen-cabinet-timeline-boise', 'Kitchen cabinet timeline Boise', 'Typical kitchen cabinet phases in Boise from design through installation.'],
  ['kitchen-layout-ideas-boise-homes', 'Kitchen Layout Ideas for Boise Homes', 'Layouts for ranches, split-levels, and open kitchens in the Treasure Valley.'],
  ['kitchen-cabinet-trends', 'Kitchen cabinet trends', 'Cabinet styles and storage trends popular in Meridian, Eagle, and Boise.'],
  ['open-kitchen-cabinet-storage', 'Open Kitchen Cabinet Storage', 'Cabinet planning when opening kitchen to living space, storage, islands, and sight lines.'],
  ['kitchen-island-design-guide', 'Kitchen island cabinet design guide', 'Sizing islands for Boise ranches and newer Meridian floor plans.'],
  ['walk-in-pantry-design-guide', 'Walk-In Pantry Design Guide', 'Pantry cabinet layouts, shelving, and traffic flow for Idaho homes.'],
] as const;

export const KITCHEN_CLUSTER_POSTS: BlogPostData[] = kitchenClusters.map(([slug, title, excerpt]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${excerpt} Serving Boise, Meridian, Eagle, Nampa, and the Treasure Valley.`,
    excerpt,
    hubSlug: 'kitchen-cabinets',
    tags: ['kitchen', 'cabinets', 'boise'],
    quickAnswer: excerpt,
    takeaways: [excerpt, 'Order cabinets at design lock to protect your schedule.', 'Compare planning ranges before final selections.'],
    serviceUrl: k,
  }),
);

// , ,  Bathroom vanities , , 
export const BATHROOM_PILLAR = buildPillarGuide({
  slug: 'boise-bathroom-vanity-guide',
  title: 'Boise bathroom vanity guide',
  seoTitle: 'Boise Bathroom Vanity Guide | Treasure Valley',
  metaDescription:
    'Master and guest bath vanity cabinets in Boise: layouts, storage, finishes, aging-in-place, and local installation.',
  excerpt: 'Most guest baths take a single 36 to 48-inch vanity and most primary baths a 60 to 72-plus inch double, and size, storage and finish level then set what the vanity costs.',
  hubSlug: 'bathroom-vanities',
  tags: ['bathroom', 'vanity', 'cabinets'],
  quickAnswer:
    'Our instant estimate gives a preliminary range of $2,109 to $9,960 across the four finish levels, Essential to Luxury (December 2026), for a single vanity 24 to 36 inches wide with a top, with the existing vanity removed. A double vanity 60 to 72 inches wide with a top is $4,224 to $16,160 on the same basis. Moving plumbing or electrical is not included.',
  takeaways: [
    'Vanity height and depth affect comfort and storage.',
    'Moisture-resistant finishes matter in Idaho baths.',
    'Accessible design can look residential, not institutional.',
  ],
  linkedClusterSlugs: [
    'luxury-bathroom-vanity-guide',
    'small-bathroom-vanity-ideas',
    'accessible-bathroom-vanity-guide',
    'bathroom-vanity-layout-guide',
  ],
  linkedServices: ['bathroom'],
});

const bathSlugs = [
  ['luxury-bathroom-vanity-guide', 'Luxury Bathroom Vanity Guide'],
  ['small-bathroom-vanity-ideas', 'Small bathroom vanity ideas'],
  ['accessible-bathroom-vanity-guide', 'Accessible bathroom vanity guide'],
  ['bathroom-vanity-layout-guide', 'Bathroom vanity layout guide'],
] as const;

export const BATHROOM_CLUSTER_POSTS: BlogPostData[] = bathSlugs.map(([slug, title]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${title} for Boise, Meridian, Eagle, and the Treasure Valley.`,
    excerpt: `Expert ${title.toLowerCase()} advice for Idaho homeowners.`,
    hubSlug: 'bathroom-vanities',
    tags: ['bathroom', 'vanity', 'cabinets'],
    quickAnswer: `Local custom vanity guidance for ${title.toLowerCase()} in the Treasure Valley.`,
    takeaways: ['Plan storage before selecting door style.', 'Match finishes to the rest of your home.'],
    serviceUrl: b,
  }),
);

// , ,  Built-ins & storage , , 
export const BUILT_INS_PILLAR = buildPillarGuide({
  slug: 'built-in-cabinet-guide',
  title: 'Built-in cabinet guide',
  seoTitle: 'Built-In Cabinet Guide | Boise Treasure Valley',
  metaDescription:
    'Entertainment centers, mudroom lockers, closets, garage storage, and outdoor kitchen cabinets in Boise and the Treasure Valley.',
  excerpt: 'Plan built-in and specialty cabinets that match your home and maximize storage.',
  hubSlug: 'built-ins-storage',
  tags: ['built-ins', 'storage', 'cabinets'],
  quickAnswer:
    'Our instant estimate gives preliminary ranges across the four finish levels, Essential to Luxury (December 2026), of $3,504 to $11,900 for mudroom lockers and a bench on an 8 foot wall, $3,731 to $11,070 for built-in bookshelves with lower doors on an 8 foot wall and $5,631 to $23,250 for a full media wall. Outdoor and garage walls are priced by request.',
  takeaways: [
    'Measure traffic paths before locking locker depth.',
    'Match door style to kitchen and bath for resale cohesion.',
    'Outdoor cabinets need weather-rated materials and finishes.',
  ],
  linkedClusterSlugs: [
    'primary-suite-closet-cabinets',
    'garage-storage-cabinet-systems',
    'multi-room-cabinet-planning',
    'outdoor-kitchen-cabinets-boise',
    'outdoor-bar-cabinet-storage',
    'premium-outdoor-cabinetry',
  ],
  linkedServices: ['built-ins'],
});

const builtInSlugs = [
  ['primary-suite-closet-cabinets', 'Primary Suite Closet Cabinets'],
  ['garage-storage-cabinet-systems', 'Garage Storage Cabinet Systems'],
  ['multi-room-cabinet-planning', 'Multi-Room Cabinet Planning'],
  ['outdoor-kitchen-cabinets-boise', 'Outdoor kitchen cabinets Boise'],
  ['outdoor-bar-cabinet-storage', 'Outdoor Bar Cabinet Storage'],
  ['premium-outdoor-cabinetry', 'Premium Outdoor Cabinetry'],
] as const;

export const BUILT_INS_CLUSTER_POSTS: BlogPostData[] = builtInSlugs.map(([slug, title]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${title} in Boise, Meridian, Eagle, Kuna, and the Treasure Valley.`,
    excerpt: `Planning ${title.toLowerCase()} with local design and installation.`,
    hubSlug: 'built-ins-storage',
    tags: ['built-ins', 'storage', 'cabinets'],
    quickAnswer: `${title} in Idaho starts with how you use the space, then door style, finish, and hardware selections.`,
    takeaways: ['Design storage to the activity.', 'Coordinate finish with adjacent rooms.'],
    serviceUrl: slug.includes('outdoor') ? out : bi,
  }),
);

// , ,  Whole-home cabinetry , , 
export const WHOLE_HOME_PILLAR = buildPillarGuide({
  slug: 'whole-home-cabinetry-guide',
  title: 'Whole-home cabinetry guide',
  seoTitle: 'Whole-Home Cabinetry Guide Boise',
  metaDescription:
    'Coordinated cabinet packages across kitchen, bath, laundry, mudroom, and built-ins in Idaho.',
  excerpt: 'Coordinate whole-home cabinets as one program, not mismatched rooms.',
  hubSlug: 'whole-home-cabinetry',
  tags: ['whole-home', 'cabinets'],
  quickAnswer:
    'Whole-home cabinet packages in the Treasure Valley are priced room by room from your layouts, so there is no single preliminary range: room count and finish level set the total. Use the instant estimate for one room at a time or request a quote for the program; phased delivery can spread investment.',
  takeaways: [
    'Pick one door style and finish family early.',
    'Sequence rooms by construction schedule.',
    'Hold contingency for field adjustments at install.',
  ],
  linkedClusterSlugs: [
    'cabinet-project-planning-guide',
    'cabinet-buying-mistakes',
    'whole-home-cabinet-timeline',
    'living-through-cabinet-installation',
    'cabinet-refresh-vs-replace-vs-moving',
    'custom-cabinet-design-process',
    'cabinet-planning-checklist',
  ],
  linkedServices: ['kitchen'],
});

const wholeSlugs = [
  ['cabinet-project-planning-guide', 'Cabinet Project Planning Guide'],
  ['cabinet-buying-mistakes', 'Cabinet buying mistakes to avoid'],
  ['whole-home-cabinet-timeline', 'Whole Home Cabinet Timeline'],
  ['living-through-cabinet-installation', 'Living through cabinet installation'],
  ['cabinet-refresh-vs-replace-vs-moving', 'Cabinet Refresh vs Replace vs Moving'],
  ['custom-cabinet-design-process', 'Custom Cabinet Design Process'],
  ['cabinet-planning-checklist', 'Cabinet planning checklist'],
] as const;

const wholeHomeAnswers:Record<string,string>={
  'cabinet-project-planning-guide':'Start a cabinet project with measured room dimensions, a list of what you need to store, and a written scope for supply, removal and installation. Confirm appliance sizes, door clearances and countertop responsibilities before ordering. Compare quotes against the same cabinet schedule, then record selections and delivery dependencies in one place.',
  'cabinet-buying-mistakes':'The most expensive cabinet buying mistakes often start with an incomplete scope: missing fillers, end panels, hardware, delivery or installation. Compare construction and finish specifications as well as price. Confirm dimensions and appliance clearances before signing off, review a physical finish sample, and document who resolves fit issues discovered during installation.',
  'whole-home-cabinet-timeline':'A whole-home cabinet timeline includes design, field measurement, selection approval, fabrication or procurement, delivery and installation. Countertops and trade work can add dependencies after cabinets arrive. Ask for dates tied to approved drawings and product availability, not a single generic lead time. Plan room-by-room access so unfinished spaces do not block the next trade.',
  'living-through-cabinet-installation':'You may be able to remain at home during cabinet installation, but plan for noise, dust, delivery access and temporary loss of kitchen or bathroom storage. Ask which rooms remain usable, where tools and materials will be stored, and when water or power must be isolated. Agree on daily cleanup and a temporary food-preparation area before removal starts.',
  'cabinet-refresh-vs-replace-vs-moving':'Refresh cabinets when their layout and boxes still work and the main concern is appearance. Replacement makes more sense when storage, dimensions or condition need to change. Moving addresses broader location or space needs but adds transaction and moving costs. Compare the complete scope and disruption of each option before deciding on finishes.',
  'custom-cabinet-design-process':'Custom cabinet design starts with room measurements and how you use the space. A layout translates those needs into cabinet sizes, storage and clearances; door, finish and hardware selections follow. Review drawings alongside appliance specifications and installation conditions before approval. Keep changes in writing so the final order matches the plan you accepted.',
  'cabinet-planning-checklist':'Before ordering cabinets, check room dimensions, ceiling height, appliance models, door swings, plumbing locations and electrical needs. List every cabinet, filler, panel, trim piece and hardware item. Confirm removal, delivery, installation and countertop responsibilities, review physical samples, and approve a written drawing set with a process for changes and damaged deliveries.',
};
export const WHOLE_HOME_CLUSTER_POSTS: BlogPostData[] = wholeSlugs.map(([slug, title]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${title} for Treasure Valley homeowners.`,
    excerpt: `${title}: practical Idaho advice for coordinated cabinetry.`,
    hubSlug: 'whole-home-cabinetry',
    tags: ['whole-home', 'cabinets'],
    quickAnswer: wholeHomeAnswers[slug],
    takeaways: ['Plan one master specification.', 'Use a written selections schedule.'],
    serviceUrl: k,
  }),
);

// , ,  Choosing a cabinet company , , 
export const CONTRACTOR_PILLAR = buildPillarGuide({
  slug: 'choose-cabinet-company-boise',
  title: 'How to choose a cabinet company in Boise',
  seoTitle: 'Choose a Cabinet Company Boise | Treasure Valley',
  metaDescription:
    'Vet custom cabinet companies in Boise: shop vs dealer, quotes, red flags, consultations, and written scope.',
  excerpt: 'Choose a Treasure Valley cabinet partner with aligned scope, not just the lowest bid.',
  hubSlug: 'choosing-cabinet-company',
  tags: ['contractor', 'cabinets'],
  quickAnswer:
    'Choose a Boise cabinet company with written scope, local install experience, clear communication, verified insurance, and realistic lead-time commitments.',
  takeaways: [
    'Compare quotes only when scope, line, and hardware match.',
    'Custom shop vs dealer affects design flexibility and lead time.',
    'Red flags include vague specifications and large upfront cash demands.',
  ],
  linkedClusterSlugs: [
    'questions-to-ask-cabinet-company',
    'cabinet-company-red-flags',
    'what-makes-great-cabinet-company',
    'how-to-compare-cabinet-quotes',
    'why-cabinet-quotes-vary',
    'cabinet-consultation-process',
    'custom-cabinet-shop-vs-big-box',
    'fixed-price-vs-cost-plus',
    'custom-vs-reserve-cabinets',
    'stock-vs-custom-cabinets-boise',
    'cabinet-construction-quality-guide',
    'cabinet-materials-labels-certifications',
  ],
  linkedServices: ['kitchen'],
});

const contractorSlugs = [
  ['questions-to-ask-cabinet-company', 'Questions to ask a cabinet company'],
  ['cabinet-company-red-flags', 'Cabinet Company Red Flags'],
  ['what-makes-great-cabinet-company', 'What Makes a Great Cabinet Company'],
  ['how-to-compare-cabinet-quotes', 'How to compare cabinet quotes'],
  ['why-cabinet-quotes-vary', 'Why Cabinet Quotes Vary So Much'],
  ['cabinet-consultation-process', 'Cabinet consultation process'],
  ['custom-cabinet-shop-vs-big-box', 'Custom Cabinet Shop vs Big Box'],
  ['fixed-price-vs-cost-plus', 'Fixed Price vs Cost Plus Cabinet Quotes'],
] as const;

export const CONTRACTOR_CLUSTER_POSTS: BlogPostData[] = contractorSlugs.map(([slug, title]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${title} in Boise and the Treasure Valley.`,
    excerpt: title,
    hubSlug: 'choosing-cabinet-company',
    tags: ['contractor', 'cabinets'],
    quickAnswer: `${title}: educate yourself before signing a cabinet contract in Idaho.`,
    takeaways: ['Get specifications in writing.', 'Verify local references and install track record.'],
    serviceUrl: k,
  }),
);

// , ,  Cabinet project process , , 
export const PROCESS_PILLAR = buildPillarGuide({
  slug: 'cabinet-project-process-guide',
  title: 'Boise cabinet project process guide',
  seoTitle: 'Boise Cabinet Project Process Guide',
  metaDescription:
    'End-to-end cabinet process: consultation, design, fabrication, delivery, installation, punch list, and warranty in Idaho.',
  excerpt: 'Understand every phase of a Treasure Valley custom cabinet project before you start.',
  hubSlug: 'cabinet-project-process',
  tags: ['process', 'cabinets'],
  quickAnswer:
    'A typical Boise cabinet project moves from consultation and measure, through design and approvals, into fabrication, delivery, and installation, with one team accountable at each phase.',
  takeaways: [
    'Field measure after rough construction is complete when possible.',
    'Selections should be locked before fabrication.',
    'Punch list and warranty should be defined in contract.',
  ],
  linkedClusterSlugs: [
    'cabinet-finishes-door-styles-guide',
    'cabinet-measurement-design-phase',
    'cabinet-design-development',
    'cabinet-fabrication-installation',
    'cabinet-installation-punch-list',
    'cabinet-warranty-guide',
  ],
  linkedServices: ['kitchen'],
});

const processSlugs = [
  ['cabinet-finishes-door-styles-guide', 'Cabinet Finishes & Door Styles Selection'],
  ['cabinet-measurement-design-phase', 'Cabinet Measurement & Design Phase'],
  ['cabinet-design-development', 'Cabinet Design Development'],
  ['cabinet-fabrication-installation', 'Cabinet Fabrication & Installation'],
  ['cabinet-installation-punch-list', 'Cabinet Installation Punch List'],
  ['cabinet-warranty-guide', 'Cabinet Warranty Guide'],
] as const;

const WARRANTY_GUIDE_ANSWER =
  'Boise Cabinet Co passes through manufacturer warranties on parts we supply. Workmanship is covered by our written workmanship guarantee, and claims are administered by our team. See the warranty page for current terms; service requests are handled through your client portal.';

function withoutWarrantyBuildClaims(post: BlogPostData): BlogPostData {
  if (post.slug !== 'cabinet-warranty-guide') return post;
  const fix = (text: string) =>
    text
      .replace(/Before fabrication begins/g, 'Before the order begins')
      .replace(/before fabrication begins/g, 'before the order begins')
      .replace(/How long does fabrication take\?/g, 'How long does the order take?')
      .replace(/\bdesign, build, and install\b/gi, 'design, source, and install')
      .replace(/\bfabrication\b/gi, 'the order')
      .replace(/\bwe build\b/gi, 'we install');
  return {
    ...post,
    content: fix(post.content),
    quickAnswer: post.quickAnswer === undefined ? undefined : fix(post.quickAnswer),
    metaDescription: fix(post.metaDescription),
    excerpt: fix(post.excerpt),
    keyTakeaways: post.keyTakeaways?.map(fix),
    faqs: post.faqs.map((faq) => ({
      question: fix(faq.question),
      answer: fix(faq.answer),
    })),
  };
}

export const PROCESS_CLUSTER_POSTS: BlogPostData[] = processSlugs.map(([slug, title]) =>
  withoutWarrantyBuildClaims(buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription:
      slug === 'cabinet-warranty-guide'
        ? 'Boise Cabinet Co passes through manufacturer warranties on parts we supply. Workmanship is covered by our written guarantee. See the warranty page for terms.'
        : `${title} for Ada and Canyon County cabinet projects.`,
    excerpt: title,
    hubSlug: 'cabinet-project-process',
    tags: ['process', 'cabinets'],
    quickAnswer:
      slug === 'cabinet-warranty-guide'
        ? WARRANTY_GUIDE_ANSWER
        : `${title} for Treasure Valley homeowners working with custom cabinet teams.`,
    takeaways:
      slug === 'cabinet-warranty-guide'
        ? [
            'Manufacturer warranties pass through on parts we supply.',
            'Workmanship is covered by a written workmanship guarantee. See the warranty page for current terms.',
          ]
        : ['Build time for fabrication.', 'Document selections and revisions.'],
    serviceUrl: k,
  })),
);

// , ,  Cabinet ROI , , 
export const ROI_PILLAR = buildPillarGuide({
  slug: 'cabinet-roi-guide-boise',
  title: 'Best cabinet upgrades for ROI in Boise',
  seoTitle: 'Cabinet ROI Boise | Treasure Valley',
  metaDescription: 'Which cabinet upgrades return value in Boise, Meridian, and Eagle resale markets.',
  excerpt: 'Cabinets that return value at resale in Boise are the ones buyers see first: current door styles and finishes, drawer storage and an island that fits the room.',
  hubSlug: 'cabinet-roi',
  tags: ['roi', 'cabinets', 'value'],
  quickAnswer:
    'Kitchen and bath cabinet updates often deliver strong lifestyle value; ROI depends on neighborhood comps, avoid over-improving beyond your street in Boise or Meridian.',
  takeaways: [
    'Match cabinet investment to neighborhood sale prices.',
    'Coordinated finishes read as intentional to buyers.',
    'Quality installation protects cabinet value at resale.',
  ],
  linkedClusterSlugs: [
    'kitchen-cabinet-roi-boise',
    'bathroom-vanity-roi-boise',
    'built-in-storage-roi',
    'outdoor-cabinet-roi',
    'cabinet-upgrades-before-selling',
    'cabinets-for-long-term-living',
  ],
  linkedServices: ['kitchen'],
});

const roiSlugs = [
  ['kitchen-cabinet-roi-boise', 'Kitchen cabinet ROI Boise'],
  ['bathroom-vanity-roi-boise', 'Bathroom Vanity ROI Boise'],
  ['built-in-storage-roi', 'Built-In Storage ROI'],
  ['outdoor-cabinet-roi', 'Outdoor Cabinet ROI'],
  ['cabinet-upgrades-before-selling', 'Cabinet upgrades before selling'],
  ['cabinets-for-long-term-living', 'Cabinets for Long-Term Living'],
] as const;

export const ROI_CLUSTER_POSTS: BlogPostData[] = roiSlugs.map(([slug, title]) =>
  buildClusterPost({
    slug,
    title,
    seoTitle: `${title} | ${SITE_CONFIG.name}`,
    metaDescription: `${title} in the Treasure Valley real estate context.`,
    excerpt: `${title} considerations for Idaho homeowners.`,
    hubSlug: 'cabinet-roi',
    tags: ['roi', 'cabinets'],
    quickAnswer: `${title} depends on local comps, finish level, and how long you will stay in the home.`,
    takeaways: ['Research neighborhood sales.', 'Prioritize cabinets you will enjoy if ROI is modest.'],
    serviceUrl: slug.includes('outdoor') ? out : k,
  }),
);

export const ALL_HUB_PILLARS: GuidePageData[] = [
  KITCHEN_PILLAR,
  BATHROOM_PILLAR,
  BUILT_INS_PILLAR,
  WHOLE_HOME_PILLAR,
  CONTRACTOR_PILLAR,
  PROCESS_PILLAR,
  ROI_PILLAR,
];

export const ALL_HUB_CLUSTER_POSTS: BlogPostData[] = [
  ...KITCHEN_CLUSTER_POSTS,
  ...BATHROOM_CLUSTER_POSTS,
  ...BUILT_INS_CLUSTER_POSTS,
  ...WHOLE_HOME_CLUSTER_POSTS,
  ...CONTRACTOR_CLUSTER_POSTS,
  ...PROCESS_CLUSTER_POSTS,
  ...ROI_CLUSTER_POSTS,
];
