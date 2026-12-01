import { daysAgo, formatDate } from './helpers'

export const DEFAULT_FILTERS = {
  search: '',
  category: 'all',
  dateRange: 'all',
  fromDate: '',
  toDate: '',
}

export const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
  { value: 'custom', label: 'Custom range' },
]

// Returns [from, to] as YYYY-MM-DD strings. An empty string means "no limit".
function getDateBounds({ dateRange, fromDate, toDate }) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  switch (dateRange) {
    case 'today': {
      const today = formatDate(now)
      return [today, today]
    }
    case 'week':
      return [daysAgo(6), formatDate(now)]
    case 'month':
      return [
        formatDate(new Date(year, month, 1)),
        formatDate(new Date(year, month + 1, 0)),
      ]
    case 'lastMonth':
      return [
        formatDate(new Date(year, month - 1, 1)),
        formatDate(new Date(year, month, 0)),
      ]
    case 'custom':
      return [fromDate || '', toDate || '']
    default:
      return ['', '']
  }
}

export function hasActiveFilters(filters) {
  return Object.keys(DEFAULT_FILTERS).some((key) =>
    key === 'search'
      ? filters.search.trim() !== ''
      : filters[key] !== DEFAULT_FILTERS[key]
  )
}

export function filterExpenses(expenses, filters) {
  const query = filters.search.trim().toLowerCase()
  const [from, to] = getDateBounds(filters)

  return expenses.filter((e) => {
    const matchesSearch =
      !query ||
      (e.description || '').toLowerCase().includes(query) ||
      e.category.toLowerCase().includes(query)
    const matchesCategory =
      filters.category === 'all' || e.category === filters.category
    const matchesDate = (!from || e.date >= from) && (!to || e.date <= to)

    return matchesSearch && matchesCategory && matchesDate
  })
}