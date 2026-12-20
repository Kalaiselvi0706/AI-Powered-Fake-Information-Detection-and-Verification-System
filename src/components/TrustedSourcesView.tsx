import { useState, useMemo } from 'react';
import { TRUSTED_SOURCES } from '../data/trustedSources';

type CategoryFilter = 'all' | 'fact-checking' | 'news' | 'government' | 'science';

const CATEGORIES: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Sources' },
  { id: 'fact-checking', label: 'Fact Checking' },
  { id: 'news', label: 'News Organizations' },
  { id: 'government', label: 'Government Sources' },
  { id: 'science', label: 'Research & Science' },
];

export function TrustedSourcesView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TRUSTED_SOURCES.filter((src) => {
      const matchesCat = activeCategory === 'all' || src.category === activeCategory;
      const matchesQuery =
        !query ||
        src.name.toLowerCase().includes(query) ||
        src.description.toLowerCase().includes(query) ||
        src.categoryLabel.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  return (
    <main
      id="trusted-sources-page"
      className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl"
    >
      {/* PAGE HEADING */}
      <section aria-labelledby="sources-heading" className="flex flex-col gap-gutter-xs">
        <h1
          id="sources-heading"
          className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
        >
          Trusted Sources
        </h1>
        <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
          Explore reliable sources to verify information and discover the facts.
        </p>
      </section>

      {/* SEARCH & CATEGORY FILTERS */}
      <section
        aria-label="Search and filter trusted sources"
        className="glass-panel rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="relative w-full">
          <label htmlFor="sources-search" className="sr-only">
            Search trusted websites or fact-checking sources
          </label>
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="sources-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trusted websites or fact-checking sources..."
            className="input-glass w-full pl-11 pr-gutter-md py-3 rounded-md border border-light-surface-container-lowest/90 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </div>

        <div role="group" aria-label="Source categories" className="flex flex-wrap items-center gap-gutter-xs">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat.id)}
                className={
                  active
                    ? 'px-gutter-md py-2 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                    : 'px-gutter-md py-2 rounded-full glass-pill text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                }
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* FEATURED FACT-CHECKING & REFERENCE SOURCES */}
      <section aria-labelledby="featured-sources-heading" className="flex flex-col gap-gutter-md">
        <h2
          id="featured-sources-heading"
          className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Featured Fact-Checking Sources
        </h2>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {filtered.map((source) => {
              const isBlue = source.monogramTone === 'blue';
              const isBlueTag =
                source.category === 'fact-checking' || source.category === 'science';
              return (
                <article
                  key={source.id}
                  className="glass-card rounded-xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={
                            isBlue
                              ? 'inline-flex items-center justify-center w-11 h-11 rounded-lg bg-icy-blue-soft dark:bg-blue-950/60 text-light-primary dark:text-dark-primary font-headline text-title-lg shrink-0'
                              : 'inline-flex items-center justify-center w-11 h-11 rounded-lg bg-lavender-soft dark:bg-indigo-950/60 text-light-secondary dark:text-dark-secondary font-headline text-title-lg shrink-0'
                          }
                        >
                          {source.monogram}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {source.name}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={
                        isBlueTag
                          ? 'self-start inline-flex items-center px-2.5 py-1 rounded-full bg-icy-blue-soft/90 dark:bg-blue-950/60 text-light-primary dark:text-dark-primary font-label text-label-sm'
                          : 'self-start inline-flex items-center px-2.5 py-1 rounded-full bg-lavender-soft dark:bg-indigo-950/60 text-light-secondary dark:text-dark-secondary font-label text-label-sm'
                      }
                    >
                      {source.categoryLabel}
                    </span>

                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {source.description}
                    </p>
                  </div>

                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-md glass-pill text-light-primary dark:text-dark-primary hover:bg-light-surface-container-lowest/95 font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <span>Visit Website</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              manage_search
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              No matching sources found
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try another keyword or switch back to All Sources.
            </p>
          </div>
        )}
      </section>

      {/* SOURCE INFORMATION NOTE */}
      <aside
        aria-label="Source reliability note"
        className="glass-pill rounded-xl px-gutter-lg py-gutter-md flex items-start sm:items-center gap-gutter-md"
      >
        <span
          className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0 mt-0.5 sm:mt-0"
          aria-hidden="true"
        >
          info
        </span>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          Always compare information across multiple reliable sources. Source reliability does not
          automatically make every individual article or claim correct.
        </p>
      </aside>
    </main>
  );
}
