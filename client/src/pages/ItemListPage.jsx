import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import ItemFilters, { EMPTY_FILTERS } from '../components/ItemFilters.jsx';
import ItemCard from '../components/ItemCard.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import useApi from '../hooks/useApi.js';
import { listItems } from '../services/itemService.js';

const COPY = {
  lost: { title: 'Lost items', subtitle: 'Belongings that students are looking for. Spot one you found? Let them know.', cta: 'Report a lost item' },
  found: { title: 'Found items', subtitle: 'Belongings waiting for their owner. Recognise yours? Send a claim.', cta: 'Report a found item' },
};

// One list page used for both /lost and /found.
export default function ItemListPage({ type }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const copy = COPY[type];

  const { data, loading, error, reload } = useApi(() => listItems({ type, ...filters, page, limit: 12 }), [type, filters, page]);
  const applyFilters = (next) => { setFilters(next); setPage(1); };
  const filtersActive = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle}
        actions={<Link className="btn btn-primary" to={`/report?type=${type}`}>{copy.cta}</Link>} />
      <ItemFilters filters={filters} onApply={applyFilters} />

      {loading && <Spinner label="Loading items…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && data.items.length === 0 && (
        filtersActive ? (
          <EmptyState title="No items match your filters" message="Try a different name or category, or clear the filters to see everything.">
            <button type="button" className="btn btn-primary" onClick={() => applyFilters(EMPTY_FILTERS)}>Clear filters</button>
          </EmptyState>
        ) : (
          <EmptyState title={`No ${type} items reported yet`} message="Be the first to post one.">
            <Link className="btn btn-primary" to={`/report?type=${type}`}>{copy.cta}</Link>
          </EmptyState>
        )
      )}

      {data && data.items.length > 0 && (
        <>
          <p className="muted small results-count">{data.pagination.total} item{data.pagination.total === 1 ? '' : 's'} found</p>
          <div className="item-grid">{data.items.map((it) => <ItemCard key={it._id} item={it} />)}</div>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
