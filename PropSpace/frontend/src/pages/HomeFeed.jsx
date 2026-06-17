import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { propertiesApi } from '../api/properties.js';
import { useFetch } from '../hooks/useFetch.js';
import PropertyCard from '../components/PropertyCard.jsx';
import FilterSidebar from '../components/FilterSidebar.jsx';
import { Loader, EmptyState, ErrorState } from '../components/StateViews.jsx';

function paramsToFilters(searchParams) {
  return {
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    propertyType: searchParams.get('propertyType') || '',
    purpose: searchParams.get('purpose') || '',
    page: searchParams.get('page') || '1',
  };
}

export default function HomeFeed() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = paramsToFilters(searchParams);
  const [query, setQuery] = useState(searchParams.get('q') || '');

  // Fetch runs on mount and whenever the URL search params change.
  const fetcher = useCallback(
    (signal) => {
      const params = {};
      for (const [key, value] of searchParams.entries()) {
        if (value) params[key] = value;
      }
      return propertiesApi.list(params, { signal });
    },
    [searchParams]
  );

  const { data, loading, error, refetch } = useFetch(fetcher, [searchParams.toString()]);

  const applyFilters = (next) => {
    const merged = { ...next };
    if (query.trim()) merged.q = query.trim();
    const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== '' && v != null));
    setSearchParams(clean);
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    applyFilters(filters);
  };

  const goToPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(page));
    setSearchParams(next);
  };

  const pagination = data?.pagination;
  const items = data?.items || [];

  return (
    <div className="container feed">
      <section className="hero">
        <h1>Find your next place</h1>
        <p>Browse apartments, houses and studios for rent or sale.</p>
        <form className="hero__search" onSubmit={onSearchSubmit}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or description…"
            aria-label="Search listings"
          />
          <button className="btn btn--primary" type="submit">
            Search
          </button>
        </form>
      </section>

      <div className="feed__layout">
        <aside className="feed__sidebar">
          <FilterSidebar initial={filters} onApply={applyFilters} />
        </aside>

        <main className="feed__results">
          {loading && <Loader label="Loading listings…" />}

          {!loading && error && <ErrorState error={error} onRetry={refetch} />}

          {!loading && !error && items.length === 0 && (
            <EmptyState
              title="No properties match your search"
              message="Try widening your filters or clearing the search box."
            />
          )}

          {!loading && !error && items.length > 0 && (
            <>
              <p className="feed__count">
                {pagination?.total} result{pagination?.total === 1 ? '' : 's'}
              </p>
              <div className="grid">
                {items.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav className="pagination">
                  <button
                    className="btn btn--ghost btn--sm"
                    disabled={pagination.page <= 1}
                    onClick={() => goToPage(pagination.page - 1)}
                  >
                    Previous
                  </button>
                  <span>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    className="btn btn--ghost btn--sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => goToPage(pagination.page + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
