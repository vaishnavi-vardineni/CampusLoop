import { useState } from 'react';
import { CATEGORIES, ITEM_STATUSES } from '../utils/constants.js';

export const EMPTY_FILTERS = { search: '', category: '', location: '', status: '' };

// Text boxes apply on Search/Enter; dropdowns apply immediately.
export default function ItemFilters({ filters, onApply }) {
  const [draft, setDraft] = useState(filters);
  const hasFilters = Object.values(filters).some(Boolean) || Object.values(draft).some(Boolean);

  const change = (e) => setDraft((d) => ({ ...d, [e.target.name]: e.target.value }));
  const changeAndApply = (e) => {
    const next = { ...draft, [e.target.name]: e.target.value };
    setDraft(next);
    onApply(next);
  };
  const submit = (e) => { e.preventDefault(); onApply(draft); };
  const clear = () => { setDraft(EMPTY_FILTERS); onApply(EMPTY_FILTERS); };

  return (
    <form className="filters card" onSubmit={submit} role="search">
      <div className="field">
        <label htmlFor="f-search">Search by name</label>
        <input id="f-search" name="search" value={draft.search} onChange={change} placeholder="e.g. wallet" maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="f-category">Category</label>
        <select id="f-category" name="category" value={draft.category} onChange={changeAndApply}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-location">Location</label>
        <input id="f-location" name="location" value={draft.location} onChange={change} placeholder="e.g. Library" maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="f-status">Status</label>
        <select id="f-status" name="status" value={draft.status} onChange={changeAndApply}>
          <option value="">Any status</option>
          {ITEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">Search</button>
        <button type="button" className="btn btn-ghost" onClick={clear} disabled={!hasFilters}>Clear filters</button>
      </div>
    </form>
  );
}
