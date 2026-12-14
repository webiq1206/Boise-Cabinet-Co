import { localAlt } from '@/shared/localAlt';
import { AboveFoldActions } from "@/components/marketing/AboveFoldActions";
import { KitchenCabinetsQuoteForm } from "@/components/marketing/KitchenCabinetsQuoteForm";
import { InteriorHero,InteriorPage } from '@/components/approved/InteriorLayout';
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CabinetOptionsSelector } from "@/components/catalog/OptionsSelector";
import { RoomCatalogShowcase } from "@/components/catalog/RoomCatalogShowcase";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { MarketingCard } from "@/components/marketing/MarketingCard";
import { HeroFollowOn } from "@/components/marketing/HeroFollowOn";
import { PageHeader } from "@/components/marketing/PageHeader";
import { PhotoBreak } from "@/components/marketing/PhotoBreak";
import { ProjectDetailStrip } from "@/components/marketing/ProjectDetailStrip";
import { KeepExploring } from "@/components/marketing/KeepExploring";
import { Section } from "@/components/marketing/Section";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { CtaButton } from "@/components/modals/CtaButton";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/button";
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import { phase1RoomAnswer } from '@/lib/phase1Answers';
import { splitLead } from '@/lib/heroLead';
import { catalogDescription,catalogMetadata } from "@/lib/catalog-metadata";
import {
generateBreadcrumbSchema,
generateFAQSchema,
generateServiceSchema,
generateWebPageSchema,
} from "@/lib/schema";
import {
CABINET_PRODUCTS,
CATALOG_CONTENT,
ROOM_CATEGORIES,
getRoomBySlug,
} from "@/shared/catalog";
import { getRoomFaqs } from "@/shared/catalog/roomFaqs";
import { roomSeo,sentenceStart } from "@/shared/catalog/roomSeo";
import { ROOM_PILLAR_GUIDES } from "@/shared/catalog/roomPillarGuides";
import { bot05Room, LEAD_TIME_LINE } from "@/shared/content/bot05PageCopy";
import { SERVICE_AREA_CITIES,locationPath } from "@/shared/contentData";
import { SERVICE_AREA_LIST } from "@/shared/serviceArea";
import { CTA_ESTIMATE,CTA_INSTANT_ESTIMATE,CTA_QUOTE_HREF } from "@/shared/ctaCopy";
import { estimatorProjectForRoom,instantEstimateHref } from "@/shared/instantEstimate";
import { PROJECTS } from "@/shared/galleryData";
import { SITE_CONFIG } from "@/shared/siteConfig";
import { ENRICHMENT_IMAGES } from "@/shared/siteImages";
import { STANDARD_INCLUSIONS } from "@/shared/siteContent";
import { visibleTestimonials } from "@/shared/testimonialsData";
import { ArrowRight,Check,MapPin,Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return ROOM_CATEGORIES.map((room) => ({ room: room.slug }));
}

/**
 * SEO head-term override for the title/H1/schema where the highest-volume
 * keyword differs from the room's display name. e.g. "laundry room cabinets"
 * (17K/mo) vs "laundry cabinets"; "built-in cabinets" (4.5K) vs "built-ins".
 * Nav labels and breadcrumbs keep the shorter display name.
 */
const SEO_NAME: Record<string, string> = {
  laundry: "Laundry Room",
  "built-ins": "Built-In",
};
const seoName = (room: { slug: string; name: string }) => SEO_NAME[room.slug] ?? room.name;

/** Room slugs mapped to the project-gallery `serviceType` values that genuinely depict that room. */
const PROJECT_SERVICE_MATCH: Record<string, string[]> = {
  kitchen: ["kitchen-cabinets"],
  bathroom: ["bathroom-vanities"],
  "built-ins": ["built-in-storage"],
  "wet-bar": ["bar-cabinets"],
  outdoor: ["outdoor-cabinets"],
};

/** Room slugs mapped to testimonial `serviceType` values whose review text specifically discusses that room. */
const REVIEW_SERVICE_MATCH: Record<string, string[]> = {
  kitchen: ["kitchen-remodel"],
  bathroom: ["bathroom-remodel"],
  mudroom: ["room-addition"],
  pantry: ["room-addition"],
};

export async function generateMetadata(props: { params: Promise<{ room: string }> }) {
  const params = await props.params;
  const room = getRoomBySlug(params.room);
  if (!room) return {};
  const seo = roomSeo(room);
  return withBrandPageMetadata(await (catalogMetadata(
    `/cabinets/${room.slug}`,
    seo.title,
    catalogDescription(
      seo.description ??
        `Custom ${seoName(room).toLowerCase()} cabinets from {company} in the Treasure Valley. ${room.description}`,
    ),
  )), "/cabinets/[room]");
}

const planningQuestions: Record<string, { question: string; answer: string }> = {
  "kitchen": {"question": "How do I compare two kitchen cabinet estimates?", "answer": "Match the plans cabinet by cabinet. Check drawer banks, island panels, fillers, trim, hardware, delivery and installation. A linear-foot total alone can hide differences in storage and finish work."},
  "bathroom": {"question": "How do I know whether vanity drawers will fit around the sink?", "answer": "Mark the drain, supply lines and sink depth on the vanity drawing. Ask to see the usable drawer depth and check that open drawers clear the bathroom door."},
  "laundry": {"question": "What measurements matter for cabinets above a washer and dryer?", "answer": "Measure the appliances with lids or doors open and include any pedestals. Check the manufacturer’s clearance instructions and leave access to hoses, valves and the dryer connection."},
  "mudroom": {"question": "How wide should a mudroom cubby be?", "answer": "Measure the widest backpack, coat and boot tray you plan to store. Lay out a full-size test space and check that the entry door clears the bench and hanging items."},
  "home-office": {"question": "How do I plan storage around a home office desk?", "answer": "Measure the chair, monitor, printer and largest files. Reserve knee space and a cable route, then check that drawers open without trapping the chair."},
  "entertainment": {"question": "What should I measure for a built-in media cabinet?", "answer": "Use the actual screen width and stand dimensions. Allow space for cable bends, device ventilation and access to outlets, and check the viewing height from your seat."},
  "built-ins": {"question": "How do I plan built-ins for a wall that is not square?", "answer": "Record the width at the top, middle and bottom and flag baseboards or uneven corners. Ask how the installer will fit the end panels and trim to the wall."},
  "pantry": {"question": "Should I choose pullouts or fixed shelves for a pantry?", "answer": "Use pullouts where groceries get lost behind the front row. Fixed shelves work well for shallow storage and bulky items. Check door clearance with a pullout fully extended."},
  "closet": {"question": "How should I divide a closet between hanging space and drawers?", "answer": "Measure your longest garments and the rail space used by shorter clothes. Reserve those sections first, then size drawers and shelves for the folded items and shoes you own."},
  "garage": {"question": "How do I check garage cabinet depth before ordering?", "answer": "Park your vehicle and mark the proposed cabinet fronts with tape. Check walking space, vehicle doors and fully extended drawers before agreeing on depth."},
  "outdoor": {"question": "How do I compare outdoor cabinet materials?", "answer": "Describe exposure to rain, sun and freezing temperatures. Ask for the exterior-use specifications and warranty for the cabinet box, doors, finish and hardware separately."},
  "wet-bar": {"question": "What information does a wet bar cabinet designer need?", "answer": "Bring the sink dimensions and appliance model numbers. Check door swings, ventilation clearances and plumbing access before deciding how much space remains for glasses and bottles."},
  "bedroom": {"question": "How do I plan bedroom cabinets around a bed?", "answer": "Mark the bed frame and nightstands on the floor. Test the walking path with drawers extended and confirm the design leaves outlets, windows and switches accessible."},
};

export default async function RoomCabinetPage(props: { params: Promise<{ room: string }> }) {
  const params = await props.params;
  const room = getRoomBySlug(params.room);
  if (!room) notFound();

  // Pre-filter the catalog to the cabinet types this room uses, so the grid
  // leads with relevant options (homeowner-first) rather than the full 320.
  const roomCats = new Set<string>();
  for (const t of room.typicalCabinetTypes) {
    if (t.includes("vanity")) roomCats.add("vanity");
    else if (t.includes("wall")) roomCats.add("wall");
    else if (t.includes("tall")) roomCats.add("tall");
    else if (t.includes("base")) roomCats.add("base");
  }
  if (roomCats.size === 0) ["base", "wall", "tall"].forEach((c) => roomCats.add(c));
  const roomCabinets = CABINET_PRODUCTS.filter((c) => roomCats.has(c.category));

  const roomCopy = bot05Room(room.slug);
  const seo = roomSeo(room);
  const phaseAnswer = roomCopy ? undefined : phase1RoomAnswer(room.slug);
  const planning = planningQuestions[room.slug];
  const roomFaqs = [...(planning ? [planning] : []), ...(roomCopy?.faqs ?? getRoomFaqs(room))];
  const faqs = [...roomFaqs, ...(phaseAnswer?.faqs ?? [])];
  const pillarGuide = ROOM_PILLAR_GUIDES[room.slug];
  // The hero keeps the first sentence; the rest of its copy, the BOT-05 subhead
  // and trust line, and the built-ins prompt follow in the first section below.
  const heroLead = splitLead(roomCopy?.firstSentence ?? room.description);
  const heroFollowOn = [
    heroLead.rest,
    roomCopy?.aboveFold,
    roomCopy?.trustLine,
    room.slug === "built-ins" ? "Tell Boise Cabinet Co which room you are working on and what you need to store." : undefined,
  ].filter((paragraph): paragraph is string => Boolean(paragraph));
  // Rooms the family estimator can price lead with the instant estimate, opened on
  // that project; "Request a quote" stays beside it as the path to a person. Every
  // other room keeps "Request a quote" as its primary (shared/instantEstimate.ts).
  const estimatorProject = estimatorProjectForRoom(room.slug);
  const roomProjects = PROJECTS.filter((p) =>
    (PROJECT_SERVICE_MATCH[room.slug] ?? []).includes(p.serviceType),
  ).slice(0, 3);
  const roomReviews = visibleTestimonials().filter((t) =>
    (REVIEW_SERVICE_MATCH[room.slug] ?? []).includes(t.serviceType),
  );

  const schemas = [
    generateWebPageSchema({
      title: roomCopy?.title ?? `${seoName(room)} Cabinets`,
      description: roomCopy?.description ?? room.description,
      url: `/cabinets/${room.slug}`,
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: "Cabinets", url: "/cabinets" },
      { name: room.name, url: `/cabinets/${room.slug}` },
    ]),
    generateServiceSchema(
      roomCopy?.title ?? `Custom ${seoName(room)} Cabinets`,
      roomCopy
        ? `${roomCopy.firstSentence} ${SITE_CONFIG.name} designs, builds, and installs these cabinets for ${SERVICE_AREA_LIST}.`
        : `${room.description} Designed, built, and installed by ${SITE_CONFIG.name} for ${SERVICE_AREA_LIST}.`,
    ),
    generateFAQSchema(faqs),
  ];

  return (
    <InteriorPage kind="cabinets"><>
      <JsonLd data={schemas} />
      <div className="flex flex-col ">
        {/* On phones the unchanged support sentence follows the hero, keeping
            the larger title, contact actions and cabinet photograph together. */}
        <InteriorHero className="interior-hero-fit interior-hero-commercial" layout="split" imageSrc={room.heroImage} imageAlt={room.imageAlt ?? `${room.name} custom cabinets`}>
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Cabinets", href: "/cabinets" },
                { name: room.name },
              ]}
            />
            <PageHeader
              align="left"
              className="mt-6"
              eyebrow="Room catalog"
              title={
                roomCopy ? (
                  <>
                    {roomCopy.h1Lead}{" "}
                    <em className="brc-accent text-accent">{roomCopy.h1Accent}</em>
                  </>
                ) : (
                  <>
                    {seo.h1Lead}{" "}
                    <em className="brc-accent text-accent">Boise, Idaho</em>
                  </>
                )
              }
              description={heroLead.lead}
            />
            <div className="interior-hero-cta">
              {estimatorProject ? (
                <CtaButton variant="brand" className="min-h-12 px-6" destination="instant-estimate" estimatorProject={estimatorProject}>
                  {CTA_INSTANT_ESTIMATE} <ArrowRight className="h-4 w-4" />
                </CtaButton>
              ) : (
                <CtaButton variant="brand" className="min-h-12 px-6">
                  {CTA_ESTIMATE} <ArrowRight className="h-4 w-4" />
                </CtaButton>
              )}
              <AboveFoldActions />
            </div>
          </InteriorHero>
        {(heroLead.lead || heroFollowOn.length > 0) && (
          <HeroFollowOn>
            <p className="commercial-mobile-lead">{heroLead.lead}</p>
            {heroFollowOn.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </HeroFollowOn>
        )}
        {room.slug === "built-ins" && <section id="built-in-inquiry" data-quote-anchor="" data-suppress-sticky-cta="" className="mx-auto w-full max-w-3xl px-6 py-8">
          <KitchenCabinetsQuoteForm context="built-ins" idPrefix="builtins-quote" projectPrompt="Which room, and what would you like to store?" />
          <p className="mt-4 text-sm text-muted-foreground">Dimensions and photos can follow; they are not required to get in touch.</p>
        </section>}

        {phaseAnswer && (
          <Section divider>
            <div className="ed-shell">
              <SectionHeader
                eyebrow="Quick answer"
                title={phaseAnswer.heading}
                description={phaseAnswer.paragraph}
                align="left"
              />
              <FaqAccordion faqs={phaseAnswer.faqs} initialCount={phaseAnswer.faqs.length} idPrefix={`phase1-${room.slug}`} />
            </div>
          </Section>
        )}

        {/* Cost and timeline expectation */}
        <Section variant="greige" divider>
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
            <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              eyebrow="Cost & timeline"
              title={<>What to expect for {seo.phrase}</>}
              align="left"
              className="mb-0"
            />
            </div>
            <MarketingCard className="p-6">
              {roomCopy ? (
                <>
                  <p className="text-base text-foreground/90 leading-relaxed mb-3">{roomCopy.pricingNote}</p>
                  <p className="text-sm text-muted-foreground mb-4">{LEAD_TIME_LINE}</p>
                </>
              ) : (
                <p className="text-base text-foreground/90 leading-relaxed mb-3">
                  {sentenceStart(seo.phrase)} are sized and priced individually based on your layout and
                  material choices, so we do not publish a generic starting price for this room.
                </p>
              )}
              {roomCopy ? null : (
              <p className="text-sm text-muted-foreground mb-4">
                Most projects move into production {CATALOG_CONTENT.leadTime} after your
                selections and project details are finalized.
              </p>
              )}
              {room.slug === "outdoor" ? (
                // Cross-brand ownership (SEO audit, portfolio 1.5): this page owns
                // outdoor kitchen cabinets; Boise Remodeling Co owns the project.
                <p className="text-sm text-muted-foreground mb-4">
                  Planning the whole patio, with gas, power and counters? Our sister company covers the
                  project in its guide to an{" "}
                  <a href="https://boiseremodeling.co/blog/outdoor-kitchens-boise" className="underline underline-offset-2">
                    outdoor kitchen in Boise
                  </a>
                  .
                </p>
              ) : null}
              {estimatorProject ? (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Button variant="brandOutline" asChild>
                    <Link href={instantEstimateHref(estimatorProject)}>
                      {CTA_INSTANT_ESTIMATE} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Link href={CTA_QUOTE_HREF} className="inline-flex min-h-11 items-center text-sm text-foreground underline underline-offset-2 hover:text-accent">
                    {CTA_ESTIMATE}
                  </Link>
                </div>
              ) : (
                <Button variant="brandOutline" asChild>
                  <Link href={CTA_QUOTE_HREF}>
                    {CTA_ESTIMATE} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </MarketingCard>
            </div>
          </div>
        </Section>

        <PhotoBreak
          src={room.heroImage}
          alt={localAlt(room.imageAlt ?? `${room.name} custom cabinets for Treasure Valley homes`)}
          caption={`${sentenceStart(seo.label)} cabinetry designed for Boise and Treasure Valley homes.`}
        />

        {/* Project proof */}
        {!roomCopy && roomProjects.length > 0 && (
        <Section divider>
          <div className="ed-shell">
            <SectionHeader
              eyebrow={roomProjects.every((project) => project.kind === "concept") ? "Cabinet styles" : "Project gallery"}
              title={<>{sentenceStart(seo.phrase)} styles and finishes</>}
              align="left"
              className="mb-6"
            />
              <div className="ed-cards-3 gap-6">
                {roomProjects.map((project) => (
                  <MarketingCard key={project.slug} padding="none" className="overflow-hidden">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={project.hero.src}
                        alt={localAlt(project.hero.alt)}
                        fill
                        sizes={roomProjects.length === 1 ? "(max-width: 1023px) 100vw, 66vw" : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
                        className="object-cover img-brand-grade"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="ed-h3">
                        {project.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {project.description}
                      </p>
                      {project.detail.length > 0 ? (
                        <div className="mt-4">
                          <ProjectDetailStrip images={project.detail.slice(0, 3)} />
                        </div>
                      ) : null}
                    </div>
                  </MarketingCard>
                ))}
              </div>

          </div>
        </Section>
        )}

        {/* What is included */}
        <Section variant="greige" divider>
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHeader
                  eyebrow="What's included"
                  title={<>Included on every {seo.label} project</>}
                  align="left"
                  className="mb-0"
                />
              </div>
              <ul className="ed-inset ed-grid-balance m-0 grid list-none gap-x-8 gap-y-4 p-[clamp(24px,2.6vw,40px)] sm:grid-cols-2">
                {STANDARD_INCLUSIONS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[0.9375rem] text-foreground/90">
                    <Check className="h-4 w-4 text-accent flex-shrink-0 mt-1" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {room.slug === "kitchen" && (
          <Section divider>
            <div className="ed-shell" data-kitchen-measure="" id="measure" style={{scrollMarginTop:112}}>
              <div className="ed-split ed-split-narrow">
                <div>
                  <p className="ed-eyebrow">Measuring a cabinet run</p>
                  <h2 className="ed-h2-sm">What counts toward cabinet length?</h2>
                  <p className="ed-body mt-4">On a 120-inch wall, a 30-inch range opening leaves 90 inches for cabinets, fillers and finished panels. Measure each run separately. List island cabinets on their own.</p>
                </div>
                <figure className="m-0">
                  <svg viewBox="0 0 320 138" width="100%" role="img" aria-label="A 120-inch wall with two 45-inch runs and a 30-inch range opening in between" style={{color:"#343934",maxWidth:540}}>
                    <path fill="none" stroke="currentColor" d="M10 23v10m0-5h300m0-5v10" />
                    <path fill="#ebe6da" stroke="currentColor" d="M10 40h112.5v75H10zM197.5 40H310v75H197.5z" />
                    <path fill="none" stroke="currentColor" d="M10 63h112.5M197.5 63H310M116 74v14M204 74v14" />
                    <g fill="currentColor" fontSize="15" textAnchor="middle">
                      <text x="160" y="18">120 in</text><text x="66" y="90">45 in</text><text x="254" y="90">45 in</text>
                      <text x="160" y="74">Range</text><text x="160" y="94">30 in</text>
                    </g>
                  </svg>
                  <figcaption className="ed-body">For supply only, confirm fillers, panels, hardware and delivery. For installation, also check removal, fitting and trim. Compare the same layout in the <a className="underline underline-offset-2" href="/guides/boise-cabinet-cost-guide">cabinet cost guide</a>.</figcaption>
                </figure>
              </div>
            </div>
          </Section>
        )}

        {/* Options / scope levels */}
        <Section divider>
          <div className="ed-shell">
            <RoomCatalogShowcase
              roomSlug={room.slug}
              roomName={seo.label}
              defaultCollectionId={room.defaultCollectionId}
            />
          </div>
        </Section>

        <Section variant="greige" divider>
          <div className="ed-shell">
            <SectionHeader
              eyebrow="Cabinets for this room"
              title={
                  <>What we build for {seo.label === "built-in" ? "built-ins" : seo.label}</>
              }
              description={
                `${SITE_CONFIG.name} sizes and builds these cabinets to fit ${seo.label} layouts common in Ada and Canyon County homes. Filter by what you need or see the full range.`
              }
              align="left"
              className="mb-6"
            />
            <CabinetOptionsSelector cabinets={roomCabinets} />
            {pillarGuide && (
              <p className="mt-6 text-sm text-muted-foreground">
                Planning a {seo.label} project? Read our{" "}
                <Link
                  href={pillarGuide.href}
                  className="text-foreground underline underline-offset-2 hover:text-accent"
                >
                  {pillarGuide.label}
                </Link>{" "}
                for Treasure Valley layouts, costs, and timelines.
              </p>
            )}
          </div>
        </Section>

        {/* Process */}
        {roomCopy?.sections?.map((section, index) => (
          <div key={section.heading}>
            <Section divider>
              <div className="ed-shell max-w-3xl">
                <h2 className="ed-h2-sm">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-base leading-relaxed text-foreground/90">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Section>
            {index === 0 ? (
              <PhotoBreak
                src={ENRICHMENT_IMAGES.oakBuiltIns}
                alt={localAlt('White oak built-in shelves and cabinets on each side of a white fireplace')}
                caption={`More ${seo.label} planning detail for Ada and Canyon County homes.`}
              />
            ) : null}
          </div>
        ))}

        <ProcessSection
          steps={roomCopy?.steps}
          heading={roomCopy?.processHeading}
          note={roomCopy?.processNote}
        />


        {/* Reviews */}
        {roomReviews.length > 0 && (
        <Section divider>
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
            <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              eyebrow="Homeowner reviews"
              title={<>What homeowners say</>}
              align="left"
              className="mb-0"
            />
            </div>
              <div className="ed-grid-balance grid sm:grid-cols-2 gap-4">
                {roomReviews.map((review) => (
                  <MarketingCard key={review.customerName} className="p-5">
                    <p className="text-base text-foreground/90 leading-relaxed mb-3">
                      &ldquo;{review.testimonial}&rdquo;
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {review.customerName} ·{" "}
                      {review.city.charAt(0).toUpperCase() + review.city.slice(1)}
                    </p>
                  </MarketingCard>
                ))}
              </div>

            </div>
          </div>
        </Section>
        )}

        {/* Relevant FAQs */}
        <Section variant="greige" divider>
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHeader
                  eyebrow="Common questions"
                  title={<>{sentenceStart(seo.phrase)} questions</>}
                  align="left"
                  className="mb-0"
                />
              </div>
              <div>
                <FaqAccordion faqs={roomFaqs} initialCount={6} idPrefix={`faq-${room.slug}`} />
              </div>
            </div>
          </div>
        </Section>

        {/* One closing block of onward links: cities, other rooms, guides. */}
        <Section variant="greige" divider>
          <div className="ed-shell">
            <KeepExploring
              groups={[
                {
                  label: `${sentenceStart(seo.phrase)} across the Treasure Valley`,
                  cells: SERVICE_AREA_CITIES.map((city) => ({ href: locationPath(city.slug), label: city.name, context: "Custom cabinets in" })),
                },
                {
                  label: "Cabinets for other rooms",
                  cells: ROOM_CATEGORIES.filter((other) => other.slug !== room.slug).slice(0, 6).map((other) => ({ href: `/cabinets/${other.slug}`, label: other.name, context: "Cabinets:" })),
                  action: { href: "/cabinets", label: "All rooms" },
                },
              ]}
              links={roomCopy?.links ?? []}
              readingLabel={`Guides for ${seo.phrase}`}
              manifestPath={`/cabinets/${room.slug}`}
              exclude={pillarGuide ? [pillarGuide.href] : []}
            />
          </div>
        </Section>

        {/* Final CTA */}
        <Section variant="inverse">
          <div className="container px-4 text-center max-w-lg mx-auto">
            {estimatorProject ? (
              <p className="text-inverse-muted mb-4">
                See a preliminary price range for your project on screen, free and with no appointment.
                A firm written proposal follows a site visit, measurements and your selections.
              </p>
            ) : (
              <p className="text-inverse-muted mb-4">
                Share your layout and finishes for team review. We may need more information or a
                site visit before preparing your estimate.
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              {estimatorProject ? (
                <>
                  <CtaButton variant="brand" destination="instant-estimate" estimatorProject={estimatorProject}>{CTA_INSTANT_ESTIMATE}</CtaButton>
                  <CtaButton variant="brandOutline" intent="visit">{CTA_ESTIMATE}</CtaButton>
                </>
              ) : (
                <CtaButton variant="brand">{CTA_ESTIMATE}</CtaButton>
              )}
              <Button variant="brandOutline" asChild>
                <a href={SITE_CONFIG.phoneHref}>
                  <Phone className="h-4 w-4" /> Call {SITE_CONFIG.phone}
                </a>
              </Button>
            </div>
          </div>
        </Section>
      </div>
    </></InteriorPage>
  );
}
