import { localAlt } from '@/shared/localAlt';
import { InteriorPage } from '@/components/approved/InteriorLayout';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { MarketingCard } from '@/components/marketing/MarketingCard';
import { Section } from '@/components/marketing/Section';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import {
countH2Headings,
countSubstantiveWords,
estimateReadingTime,
} from '@/lib/content-utils';
import { buildPageMetadata } from '@/lib/page-metadata';
import {
generateBreadcrumbSchema,
generateCollectionPageSchema,
generateWebPageSchema,
} from '@/lib/schema';
import { getBlogImageAlt,getBlogThumbnail } from '@/shared/blogImages';
import { locationPath } from '@/shared/contentData';
import { isServiceAreaSlug } from '@/shared/serviceArea';
import { BLOG_POSTS } from '@/shared/blogContent';
import { CONTENT_HUBS,guidePath } from '@/shared/contentHubs';
import { applyPublishedPrices } from '@/lib/publishedScenario';
import { GUIDE_PAGES,type GuidePageData } from '@/shared/guideContent';
import { ArrowRight,BookOpen,MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

/** City guides moved to /locations/[city]; every other guide keeps /guides/[slug]. */
function guideHref(guide: GuidePageData): string {
  if (guide.guideType === 'location' && guide.linkedCities?.[0]) {
    return locationPath(guide.linkedCities[0]);
  }
  return guidePath(guide.slug);
}

function guideCardMeta(guide: GuidePageData) {
  const words = countSubstantiveWords(guide.content);
  const topics = countH2Headings(guide.content);
  const minutes = estimateReadingTime(words);
  return { minutes, topics };
}

function GuideCardStats({ guide }: { guide: GuidePageData }) {
  const { minutes, topics } = guideCardMeta(guide);
  return (
    <p className="text-sm text-muted-foreground mb-4">
      {topics} topics · {minutes} min read
    </p>
  );
}

export const metadata: Metadata = withBrandPageMetadata((buildPageMetadata({
  kind: 'blog',
  path: '/guides',
  titleOverride: 'Cabinet Design Guides',
  descriptionOverride:
    'Treasure Valley cabinet guides: costs, kitchen and bath cabinetry, built-ins, company selection, project process, ROI, and local city resources.',
})), "/guides");

const PILLAR_TYPES = new Set(['hub-pillar', 'master']);

export default async function GuidesIndexPage() {
  const pillarGuides = await applyPublishedPrices(GUIDE_PAGES.filter((g) => PILLAR_TYPES.has(g.guideType)));
  const locationGuides = await applyPublishedPrices(GUIDE_PAGES.filter((g) => {
    if (g.guideType === 'neighborhood') return true;
    if (g.guideType !== 'location') return false;
    const slug = g.linkedCities?.[0];
    return !slug || isServiceAreaSlug(slug);
  }));
  const sortedHubs = [...CONTENT_HUBS].sort((a, b) => a.priorityTier - b.priorityTier);
  // A hub with no posts left (e.g. cabinet-project-process after the blog merge)
  // redirects to /blog, so it gets no "Related articles" link.
  const hubsWithPosts = new Set(BLOG_POSTS.map((post) => post.hubSlug));

  const webPageSchema = generateWebPageSchema({
    title: 'Cabinet Design Guides',
    description:
      'Treasure Valley cabinet guides: costs, kitchen and bath cabinetry, built-ins, company selection, project process, ROI, and local city resources.',
    url: '/guides',
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Guides', url: '/guides' },
  ]);

  const pillarCollectionSchema = generateCollectionPageSchema({
    title: 'Cabinet Design Pillar Guides',
    description:
      'In-depth pillar guides covering kitchen and bath cabinetry, built-ins, costs, company selection, and project planning for Treasure Valley homeowners.',
    url: '/guides',
    items: pillarGuides.map((g) => ({
      name: g.title,
      url: guidePath(g.slug),
    })),
  });

  const locationCollectionSchema = generateCollectionPageSchema({
    title: 'Treasure Valley City & Neighborhood Cabinet Guides',
    description:
      'Local cabinet design guides for Boise, Meridian, Eagle, Nampa, and communities across Ada and Canyon County.',
    url: '/guides',
    items: locationGuides.map((g) => ({
      name: g.title,
      url: guideHref(g),
    })),
  });

  return (
    <InteriorPage kind="guides"><>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pillarCollectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(locationCollectionSchema) }}
      />
      <Section spacing="none" className="pt-28 md:pt-32">
        <div className="container px-4 max-w-4xl mx-auto">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Guides' }]} />
        </div>
        <div className="container px-4 max-w-4xl mx-auto text-center mb-12">
          <p className="text-xs font-medium uppercase tracking-wider text-accent mb-3">
            Treasure Valley authority
          </p>
          <h1 className="text-3xl md:text-4xl font-serif tracking-tight text-foreground mb-4">
            Cabinet design guides
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            In-depth cabinet guides for the Treasure Valley: costs, finishes, layouts and planning,
            written by the team that designs and installs them.
          </p>
          <p className="mt-4">
            <Link
              href="/resources"
              className="tap-target text-sm text-accent hover:underline inline-flex items-center justify-center"
            >
              Free PDF worksheets & permit infographic
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </p>
        </div>

        <div className="container px-4 max-w-6xl mx-auto mb-16">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-6">
            Hub pillar guides
          </h2>
          <div className="ed-cards-3 gap-6">
            {pillarGuides.map((guide) => (
              <MarketingCard key={guide.slug} padding="none" className="lx-blog-card lx-guide-card overflow-hidden flex flex-col h-full">
                <Link href={guidePath(guide.slug)} className="lx-blog-photo block relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={getBlogThumbnail(guide.slug, guide.heroImage)}
                    alt={localAlt(getBlogImageAlt(guide.slug))}
                    fill
                    sizes="400px"
                    className="object-cover img-brand-grade"
                  />
                </Link>
                <div className="lx-blog-body p-6 flex flex-col flex-1">
                <BookOpen className="lx-blog-date h-5 w-5 text-accent mb-3" />
                <h3 className="font-medium text-lg mb-2">{guide.title}</h3>
                <p className="lx-blog-excerpt text-sm text-muted-foreground flex-1 mb-3">{guide.excerpt}</p>
                <GuideCardStats guide={guide} />
                <Link
                  href={guidePath(guide.slug)}
                  className="tap-target inline-flex items-center text-sm text-accent hover:underline"
                >
                  Read guide
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
                </div>
              </MarketingCard>
            ))}
          </div>
        </div>

        <div className="container px-4 max-w-6xl mx-auto mb-16">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-6">
            City &amp; neighborhood guides
          </h2>
          <div className="ed-cards-4 gap-4">
            {locationGuides.map((guide) => (
              <MarketingCard key={guide.slug} className="lx-guide-compact p-5 flex flex-col h-full">
                <MapPin className="h-4 w-4 text-accent mb-2" />
                <h3 className="font-medium text-base mb-1">{guide.title}</h3>
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  {guide.excerpt}
                </p>
                <GuideCardStats guide={guide} />
                <Link
                  href={guideHref(guide)}
                  className="mt-auto tap-target text-sm text-accent hover:underline inline-flex items-center"
                >
                  Read
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </MarketingCard>
            ))}
          </div>
        </div>

        <div className="container px-4 max-w-6xl mx-auto pb-16 md:pb-24">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-6">
            Browse by topic
          </h2>
          <div className="ed-cards-3 gap-4">
            {sortedHubs.map((hub) => {
              const hasPillar = !!hub.pillarSlug;
              return (
                <MarketingCard key={hub.hubSlug} className="p-5">
                  <h3 className="font-medium mb-1">{hub.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{hub.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {hasPillar && (
                      <Link
                        href={guidePath(hub.pillarSlug)}
                        className="tap-target text-accent hover:underline inline-flex items-center"
                      >
                        Pillar guide
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Link>
                    )}
                    {hasPillar && hubsWithPosts.has(hub.hubSlug) && (
                      <Link
                        href={`/blog/category/${hub.hubSlug}`}
                        className="tap-target inline-flex items-center text-muted-foreground hover:text-accent hover:underline"
                      >
                        Related articles
                      </Link>
                    )}
                  </div>
                </MarketingCard>
              );
            })}
          </div>
        </div>
      </Section>
    </></InteriorPage>
  );
}
