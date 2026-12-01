import { useEffect, useMemo, useState } from 'react'
import './App.css'

import AddExpenseModal from './components/AddExpenseModal'
import ConfirmDialog from './components/ConfirmDialog'
import SearchFilterBar from './components/SearchFilterBar'
import Toast from './components/Toast'
import TransactionItem from './components/TransactionItem'
import CategoryManager from './components/CategoryManager'
import AIInsights from './components/AIInsights'
import BudgetManager from './components/BudgetManager'

import {
  DEFAULT_FILTERS,
  filterExpenses,
  hasActiveFilters,
} from './utils/filters'

import { daysAgo, formatCurrency, formatDate } from './utils/helpers'

import {
  loadExpenses,
  saveExpenses,
  loadCategories,
  saveCategories,
} from './utils/storage'

const RECENT_LIMIT = 6

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'transactions', label: 'Transactions', icon: '⇄' },
  { id: 'categories', label: 'Categories', icon: '◫' },
  { id: 'analytics', label: 'Analytics', icon: '▲' },
  { id: 'ai-insights', label: 'AI Insights', icon: '✦' },
  { id: 'budgets', label: 'Budget Management', icon: '₹' },
]

const INITIAL_EXPENSES = [
  { id: 1, description: 'Grocery Shopping', category: 'Food', amount: 2450, date: daysAgo(0) },
  { id: 2, description: 'Metro Card Recharge', category: 'Transport', amount: 500, date: daysAgo(1) },
  { id: 3, description: 'Electricity Bill', category: 'Bills', amount: 1850, date: daysAgo(2) },
  { id: 4, description: 'Movie Tickets', category: 'Entertainment', amount: 700, date: daysAgo(4) },
  { id: 5, description: 'Online Course', category: 'Other', amount: 3499, date: daysAgo(6) },
  { id: 6, description: 'Pharmacy', category: 'Other', amount: 620, date: daysAgo(8) },
  { id: 7, description: 'New Headphones', category: 'Shopping', amount: 2999, date: daysAgo(12) },
  { id: 8, description: 'Restaurant Dinner', category: 'Food', amount: 1280, date: daysAgo(15) },
  { id: 9, description: 'Internet Bill', category: 'Bills', amount: 999, date: daysAgo(35) },
  { id: 10, description: 'Cab Rides', category: 'Transport', amount: 860, date: daysAgo(40) },
]

const sortNewestFirst = (a, b) =>
  b.date.localeCompare(a.date) || Number(b.id) - Number(a.id)

/* SIDEBAR */

function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-logo">₹</span>
          <span className="brand-name">ExpenseTracker</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(item.id)
                onClose()
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <p className="sidebar-footer">AI-Assisted Expense Tracker</p>
      </aside>
    </>
  )
}

/* TOPBAR */

function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenuClick}>
        ☰
      </button>

      <h1 className="topbar-title">Expense Tracker</h1>

      <div className="topbar-user">
        <span className="avatar">U</span>
      </div>
    </header>
  )
}

/* SUMMARY CARD */

function SummaryCard({ label, value, hint, icon }) {
  return (
    <div className="summary-card">
      <div className="summary-icon">{icon}</div>

      <div className="summary-body">
        <p className="summary-label">{label}</p>
        <p className="summary-value">{value}</p>
        <p className="summary-hint">{hint}</p>
      </div>
    </div>
  )
}

/* RECENT TRANSACTIONS */

function RecentTransactions({
  expenses,
  totalCount,
  filters,
  isFiltered,
  onFilterChange,
  onClearFilters,
  onEdit,
  onDelete,
}) {
  const resultTotal = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>
          {isFiltered ? 'Filtered Transactions' : 'Recent Transactions'}
        </h2>
      </div>

      <SearchFilterBar
        filters={filters}
        isFiltered={isFiltered}
        resultCount={expenses.length}
        resultTotal={resultTotal}
        totalCount={totalCount}
        onChange={onFilterChange}
        onClear={onClearFilters}
      />

      {expenses.length === 0 ? (
        <p className="empty-state">
          {totalCount === 0
            ? 'No transactions yet. Add your first expense.'
            : 'No expenses match your search or filters.'}
        </p>
      ) : (
        <ul className="transaction-list">
          {expenses.map((expense) => (
            <TransactionItem
              key={expense.id}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

/* TRANSACTIONS PAGE */

function TransactionsPage({
  expenses,
  filters,
  onFilterChange,
  onClearFilters,
  onEdit,
  onDelete,
}) {
  const sortedExpenses = [...filterExpenses(expenses, filters)].sort(
    sortNewestFirst
  )

  const totalAmount = sortedExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  )

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>All Transactions</h2>
        <span>{sortedExpenses.length} transactions</span>
      </div>

      <SearchFilterBar
        filters={filters}
        isFiltered={hasActiveFilters(filters)}
        resultCount={sortedExpenses.length}
        resultTotal={totalAmount}
        totalCount={expenses.length}
        onChange={onFilterChange}
        onClear={onClearFilters}
      />

      {sortedExpenses.length === 0 ? (
        <p className="empty-state">
          No transactions found. Try changing your filters.
        </p>
      ) : (
        <ul className="transaction-list">
          {sortedExpenses.map((expense) => (
            <TransactionItem
              key={expense.id}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

/* ANALYTICS PAGE */

function AnalyticsPage({ expenses }) {
  const currentDate = new Date()

  const getMonthKey = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
  }

  const currentMonth = getMonthKey(currentDate)

  const previousDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() - 1,
    1
  )

  const previousMonth = getMonthKey(previousDate)

  const currentTotal = expenses
    .filter((e) => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0)

  const previousTotal = expenses
    .filter((e) => e.date.startsWith(previousMonth))
    .reduce((sum, e) => sum + e.amount, 0)

  const percentageChange =
    previousTotal === 0
      ? null
      : ((currentTotal - previousTotal) / previousTotal) * 100

  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] =
      (acc[expense.category] || 0) + expense.amount
    return acc
  }, {})

  const categories = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1]
  )

  const categoryColors = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#64748b',
    '#ef4444',
    '#14b8a6',
  ]

  const categoryTotal = categories.reduce(
    (sum, item) => sum + item[1],
    0
  )

  let runningPercentage = 0

  const gradientParts = categories.map((item, index) => {
    const percentage = categoryTotal
      ? (item[1] / categoryTotal) * 100
      : 0

    const start = runningPercentage
    runningPercentage += percentage

    return `${categoryColors[index % categoryColors.length]} ${start}% ${runningPercentage}%`
  })

  const donutGradient = gradientParts.length
    ? `conic-gradient(${gradientParts.join(', ')})`
    : '#e5e7eb'

  const monthlyData = []

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - i,
      1
    )

    const key = getMonthKey(date)

    const total = expenses
      .filter((e) => e.date.startsWith(key))
      .reduce((sum, e) => sum + e.amount, 0)

    monthlyData.push({
      label: date.toLocaleString('en-IN', {
        month: 'short',
        year: '2-digit',
      }),
      total,
    })
  }

  const maxMonthly = Math.max(
    ...monthlyData.map((item) => item.total),
    1
  )

  const exportCSV = () => {
    const headers = ['Description', 'Amount', 'Category', 'Date']

    const rows = expenses.map((expense) => [
      expense.description || expense.note || '',
      expense.amount,
      expense.category,
      expense.date,
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'expense-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="analytics-page">
      <div className="analytics-export">
        <button className="btn btn-primary" onClick={exportCSV}>
          ↓ Export CSV
        </button>
      </div>

      <div className="analytics-summary">
        <div className="summary-card">
          <p className="summary-label">This Month</p>
          <h2>{formatCurrency(currentTotal)}</h2>
          <p className="summary-hint">Current month spending</p>
        </div>

        <div className="summary-card">
          <p className="summary-label">Last Month</p>
          <h2>{formatCurrency(previousTotal)}</h2>
          <p className="summary-hint">Previous month spending</p>
        </div>

        <div className="summary-card">
          <p className="summary-label">Monthly Change</p>
          <h2>
            {percentageChange === null
              ? 'N/A'
              : `${percentageChange > 0 ? '+' : ''}${percentageChange.toFixed(1)}%`}
          </h2>
          <p className="summary-hint">
            {percentageChange === null
              ? 'No previous month data'
              : percentageChange > 0
                ? 'Spending increased'
                : percentageChange < 0
                  ? 'Spending decreased'
                  : 'No change'}
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="panel analytics-card">
          <h2>Category Breakdown</h2>

          {categories.length === 0 ? (
            <p className="empty-state">No expense data available.</p>
          ) : (
            <>
              <div
                className="donut-chart"
                style={{ background: donutGradient }}
              >
                <div className="donut-hole">
                  <strong>{formatCurrency(categoryTotal)}</strong>
                  <span>Total</span>
                </div>
              </div>

              <div className="category-legend">
                {categories.map(([name, amount], index) => (
                  <div className="legend-item" key={name}>
                    <span
                      className="legend-dot"
                      style={{
                        backgroundColor:
                          categoryColors[index % categoryColors.length],
                      }}
                    />
                    <span>{name}</span>
                    <strong>{formatCurrency(amount)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel analytics-card">
          <h2>Monthly Spending Trend</h2>
          <p className="analytics-description">
            Your expenses over the last six months
          </p>

          <div className="monthly-chart">
            {monthlyData.map((item) => (
              <div className="monthly-bar-item" key={item.label}>
                <strong>{formatCurrency(item.total)}</strong>

                <div className="monthly-bar-track">
                  <div
                    className="monthly-bar"
                    style={{
                      height: `${
                        item.total > 0
                          ? Math.max((item.total / maxMonthly) * 100, 4)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel analytics-card">
        <h2>Financial Summary</h2>

        <div className="financial-summary">
          <p>
            Total Transactions: <strong>{expenses.length}</strong>
          </p>

          <p>
            Total Spending:{' '}
            <strong>
              {formatCurrency(
                expenses.reduce((sum, e) => sum + e.amount, 0)
              )}
            </strong>
          </p>

          <p>
            Highest Spending Category:{' '}
            <strong>{categories.length ? categories[0][0] : '—'}</strong>
          </p>

          <p>
            Average Transaction:{' '}
            <strong>
              {formatCurrency(
                expenses.length
                  ? expenses.reduce((sum, e) => sum + e.amount, 0) /
                      expenses.length
                  : 0
              )}
            </strong>
          </p>
        </div>
      </section>
    </div>
  )
}

/* PLACEHOLDER PAGE */

function PlaceholderPage({ title }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
      </div>
      <p className="empty-state">This section is coming soon.</p>
    </section>
  )
}

/* MAIN APP */

function App() {
  const [expenses, setExpenses] = useState(
    () => loadExpenses() ?? INITIAL_EXPENSES
  )

  const [categories, setCategories] = useState(
    () => loadCategories() ?? []
  )

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [modal, setModal] = useState({
    open: false,
    expense: null,
  })

  const [expenseToDelete, setExpenseToDelete] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveExpenses(expenses)
  }, [expenses])

  useEffect(() => {
    saveCategories(categories)
  }, [categories])

  const stats = useMemo(() => {
    const monthPrefix = formatDate(new Date()).slice(0, 7)

    const total = expenses.reduce((sum, e) => sum + e.amount, 0)

    const monthly = expenses
      .filter((e) => e.date.startsWith(monthPrefix))
      .reduce((sum, e) => sum + e.amount, 0)

    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount
      return acc
    }, {})

    const top = Object.entries(byCategory).sort(
      (a, b) => b[1] - a[1]
    )[0]

    return {
      total,
      monthly,
      count: expenses.length,
      topCategory: top ? top[0] : '—',
      topCategoryAmount: top ? top[1] : 0,
    }
  }, [expenses])

  const isFiltered = hasActiveFilters(filters)

  const visibleExpenses = useMemo(() => {
    const sorted = filterExpenses(expenses, filters).sort(sortNewestFirst)

    return isFiltered ? sorted : sorted.slice(0, RECENT_LIMIT)
  }, [expenses, filters, isFiltered])

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS)
  }

  const showToast = (message) => {
    setToast({ id: Date.now(), message })
  }

  const openAddModal = () => {
    setModal({ open: true, expense: null })
  }

  const openEditModal = (expense) => {
    setModal({ open: true, expense })
  }

  const closeModal = () => {
    setModal({ open: false, expense: null })
  }

  const handleSaveExpense = (data) => {
    if (modal.expense) {
      const editedId = modal.expense.id

      setExpenses((prev) =>
        prev.map((e) =>
          e.id === editedId ? { ...e, ...data } : e
        )
      )

      showToast(
        `Expense updated: ${formatCurrency(data.amount)} in ${data.category}.`
      )
    } else {
      setExpenses((prev) => [
        { id: Date.now(), ...data },
        ...prev,
      ])

      showToast(
        `Expense of ${formatCurrency(data.amount)} added to ${data.category}.`
      )
    }

    closeModal()
  }

  const handleConfirmDelete = () => {
    if (!expenseToDelete) return

    const deletedId = expenseToDelete.id

    setExpenses((prev) =>
      prev.filter((e) => e.id !== deletedId)
    )

    setExpenseToDelete(null)
    showToast('Expense deleted successfully.')
  }

  const handleAddCategory = (category) => {
    setCategories((prev) => [...prev, category])
    showToast(`${category.name} category added successfully.`)
  }

  const handleEditCategory = (oldName, updatedCategory) => {
    setCategories((prev) =>
      prev.map((category) =>
        category.name === oldName ? updatedCategory : category
      )
    )

    setExpenses((prev) =>
      prev.map((expense) =>
        expense.category === oldName
          ? { ...expense, category: updatedCategory.name }
          : expense
      )
    )

    showToast(`Category updated to ${updatedCategory.name}.`)
  }

  const handleDeleteCategory = (categoryName) => {
    const isUsed = expenses.some(
      (expense) => expense.category === categoryName
    )

    if (isUsed) {
      showToast('This category is currently being used.')
      return
    }

    setCategories((prev) =>
      prev.filter((category) => category.name !== categoryName)
    )

    showToast(`${categoryName} category deleted.`)
  }

  const activeLabel = NAV_ITEMS.find(
    (n) => n.id === activePage
  )?.label

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="content">
          <div className="page-header">
            <div>
              <h2 className="page-title">{activeLabel}</h2>
              <p className="page-subtitle">
                Track and understand your spending.
              </p>
            </div>

            <button className="btn btn-primary" onClick={openAddModal}>
              + Add Expense
            </button>
          </div>

          {activePage === 'dashboard' ? (
            <>
              <div className="summary-grid">
                <SummaryCard
                  icon="₹"
                  label="Total Expenses"
                  value={formatCurrency(stats.total)}
                  hint="All time"
                />

                <SummaryCard
                  icon="◷"
                  label="Monthly Expenses"
                  value={formatCurrency(stats.monthly)}
                  hint="This month"
                />

                <SummaryCard
                  icon="☰"
                  label="Total Transactions"
                  value={stats.count}
                  hint="Recorded entries"
                />

                <SummaryCard
                  icon="★"
                  label="Highest Spending Category"
                  value={stats.topCategory}
                  hint={formatCurrency(stats.topCategoryAmount)}
                />
              </div>

              <RecentTransactions
                expenses={visibleExpenses}
                totalCount={expenses.length}
                filters={filters}
                isFiltered={isFiltered}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
                onEdit={openEditModal}
                onDelete={setExpenseToDelete}
              />
            </>
          ) : activePage === 'categories' ? (
            <CategoryManager
              categories={categories}
              expenses={expenses}
              onAdd={handleAddCategory}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          ) : activePage === 'transactions' ? (
            <TransactionsPage
              expenses={expenses}
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
              onEdit={openEditModal}
              onDelete={setExpenseToDelete}
            />
          ) : activePage === 'analytics' ? (
            <AnalyticsPage expenses={expenses} />
          ) : activePage === 'ai-insights' ? (
            <AIInsights expenses={expenses} />
          ) : activePage === 'budgets' ? (
            <BudgetManager
              expenses={expenses}
              categories={categories}
            />
          ) : (
            <PlaceholderPage title={activeLabel} />
          )}
        </main>
      </div>

      {modal.open && (
        <AddExpenseModal
          key={modal.expense ? modal.expense.id : 'new'}
          expense={modal.expense}
          categories={categories}
          onClose={closeModal}
          onSave={handleSaveExpense}
        />
      )}

      {expenseToDelete && (
        <ConfirmDialog
          title="Delete expense?"
          message={`Are you sure you want to delete "${
            expenseToDelete.description || expenseToDelete.category
          }" (${formatCurrency(expenseToDelete.amount)})? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setExpenseToDelete(null)}
        />
      )}

      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

export default App