const STORAGE_KEY = 'expense-tracker-expenses'
const CATEGORY_STORAGE_KEY = 'expense-tracker-categories'

const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f59e0b' },
  { name: 'Transport', color: '#3b82f6' },
  { name: 'Bills', color: '#8b5cf6' },
  { name: 'Shopping', color: '#ec4899' },
  { name: 'Entertainment', color: '#10b981' },
  { name: 'Other', color: '#64748b' },
]

const isValidExpense = (e) =>
  e &&
  typeof e === 'object' &&
  e.id !== undefined &&
  typeof e.amount === 'number' &&
  typeof e.category === 'string' &&
  typeof e.date === 'string'

export function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null

    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed) || !parsed.every(isValidExpense)) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

export function saveExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch {
    console.error('Unable to save expenses.')
  }
}

// Load categories
export function loadCategories() {
  try {
    const raw = localStorage.getItem(CATEGORY_STORAGE_KEY)

    if (raw === null) return DEFAULT_CATEGORIES

    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) return DEFAULT_CATEGORIES

    return parsed
  } catch {
    return DEFAULT_CATEGORIES
  }
}

// Save categories
export function saveCategories(categories) {
  try {
    localStorage.setItem(
      CATEGORY_STORAGE_KEY,
      JSON.stringify(categories)
    )
  } catch {
    console.error('Unable to save categories.')
  }
}