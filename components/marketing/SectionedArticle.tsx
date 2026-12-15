import { ExpandDetailsOnAnchor } from './ExpandDetailsOnAnchor';
import { publicHtml } from '@/shared/claims';
import { labelTableCells } from '@/lib/tableLabels';
import {
  splitHtmlByH2,
  shouldUseCollapsibleSections,
} from '@/lib/split-article-sections';
import { HtmlWithCatalogEmbeds } from '@/components/catalog/HtmlWithCatalogEmbeds';

interface SectionedArticleProps {
  html: string;
  /** How many sections stay expanded by default (long articles). */
  defaultOpenCount?: number;
  testId?: string;
}

export function SectionedArticle({
  html,
  defaultOpenCount = 0,
  testId = 'article-content',
}: SectionedArticleProps) {
  // A focusable region makes wide comparisons usable with keyboard and touch.
  html = labelTableCells(publicHtml(html)).replace(/<table\b/gi, '<div role="region" aria-label="Scrollable comparison table" tabindex="0" class="article-table-scroll"><table')
    .replace(/<\/table>/gi, '</table></div>');
  const sections = splitHtmlByH2(html);
  const groupByTopic = shouldUseCollapsibleSections(sections.length) ||
    (sections.filter(section => section.headingHtml).length >= 3 && html.length > 2200);

  if (!groupByTopic) {
    return (
      <article className="blog-content prose-measure" data-testid={testId}>
        <HtmlWithCatalogEmbeds html={html} />
      </article>
    );
  }

  return (
    <article className="prose-measure space-y-0 reading-topics" data-testid={testId}>
      <ExpandDetailsOnAnchor />
      {sections.map((section, index) => {
        const isOpen = index < defaultOpenCount ||
          /\b(safety|warnings?|hazards?|emergenc(?:y|ies)|when to stop|before you start)\b/i.test(section.headingText);

        if (!section.headingHtml) {
          return (
            <HtmlWithCatalogEmbeds
              key={`section-${index}`}
              html={section.bodyHtml}
              className="blog-content pb-8 border-b border-border"
            />
          );
        }

        return (
          <details
            key={`section-${index}`}
            className="guide-section-details group border-b border-border"
            open={isOpen}
          >
            <summary className="guide-section-summary cursor-pointer list-none py-5 md:py-6 [&::-webkit-details-marker]:hidden">
              <div
                className="blog-content [&_h2]:mt-0 [&_h2]:mb-0 [&_h2]:text-xl md:[&_h2]:text-2xl flex items-start justify-between gap-4"
                dangerouslySetInnerHTML={{ __html: section.headingHtml }}
              />
            </summary>
            <HtmlWithCatalogEmbeds
              html={section.bodyHtml}
              className="blog-content pb-8 pt-0"
            />
          </details>
        );
      })}
    </article>
  );
}
