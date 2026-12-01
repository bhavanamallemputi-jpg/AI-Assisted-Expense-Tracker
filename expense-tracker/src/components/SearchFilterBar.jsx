import { CATEGORIES } from '../constants'
import { DATE_RANGE_OPTIONS } from '../utils/filters'
import { formatCurrency } from '../utils/helpers'
import './SearchFilterBar.css'

function SearchFilterBar({
  filters,
  isFiltered,
  resultCount,
  resultTotal,
  totalCount,
  onChange,
  onClear,
}) {
  let summary = null
  if (isFiltered) {
    summary = `Showing ${resultCount} of ${totalCount} transactions · ${formatCurrency(resultTotal)}`
  } else if (totalCount > resultCount) {
    summary = `Showing the latest ${resultCount} of ${totalCount} transactions. Use search or filters to find older ones.`
  }

  return (
    <div className="sf-bar">
      <div className="sf-search">
        <svg
          className="sf-search-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
        <input
          type="search"
          className="sf-input"
          placeholder="Search by description or category..."
          aria-label="Search expenses"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </div>

      <div className="sf-filters">
        <div className="sf-field">
          <label htmlFor="sf-category">Category</label>
          <select
            id="sf-category"
            className="sf-input"
            value={filters.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sf-field">
          <label htmlFor="sf-date-range">Date</label>
          <select
            id="sf-date-range"
            className="sf-input"
            value={filters.dateRange}
            onChange={(e) =>
              onChange({ dateRange: e.target.value, fromDate: '', toDate: '' })
            }
          >
            {DATE_RANGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {filters.dateRange === 'custom' && (
          <>
            <div className="sf-field">
              <label htmlFor="sf-from">From</label>
              <input
                id="sf-from"
                type="date"
                className="sf-input"
                value={filters.fromDate}
                max={filters.toDate || undefined}
                onChange={(e) => onChange({ fromDate: e.target.value })}
              />
            </div>
            <div className="sf-field">
              <label htmlFor="sf-to">To</label>
              <input
                id="sf-to"
                type="date"
                className="sf-input"
                value={filters.toDate}
                min={filters.fromDate || undefined}
                onChange={(e) => onChange({ toDate: e.target.value })}
              />
            </div>
          </>
        )}

        <button
          type="button"
          className="btn btn-secondary sf-clear"
          onClick={onClear}
          disabled={!isFiltered}
        >
          Clear Filters
        </button>
      </div>

      {summary && <p className="sf-summary">{summary}</p>}
    </div>
  )
}

export default SearchFilterBar