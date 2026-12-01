import { useEffect, useMemo, useState } from 'react'
import './BudgetManager.css'

const STORAGE_KEY = 'expense-tracker-budgets'

function BudgetManager({ expenses = [], categories = [] }) {
  const [budgets, setBudgets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
    } catch {
      return {}
    }
  })

  const [selectedCategory, setSelectedCategory] = useState('')
  const [budgetAmount, setBudgetAmount] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets))
  }, [budgets])

  const monthKey = new Date().toISOString().slice(0, 7)

  const monthlyExpenses = useMemo(
    () => expenses.filter((expense) => expense.date?.startsWith(monthKey)),
    [expenses, monthKey]
  )

  const categoryNames = categories.map((category) =>
    typeof category === 'string' ? category : category.name
  )

  const spendingByCategory = useMemo(() => {
    return monthlyExpenses.reduce((result, expense) => {
      const category = expense.category || 'Other'
      result[category] =
        (result[category] || 0) + Number(expense.amount || 0)
      return result
    }, {})
  }, [monthlyExpenses])

  const totalSpent = monthlyExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  )

  const totalBudget = Object.values(budgets).reduce(
    (sum, amount) => sum + Number(amount || 0),
    0
  )

  const remainingBudget = totalBudget - totalSpent

  const handleSaveBudget = (event) => {
    event.preventDefault()

    const amount = Number(budgetAmount)

    if (!selectedCategory || !Number.isFinite(amount) || amount <= 0) {
      alert('Please select a category and enter a valid budget.')
      return
    }

    setBudgets((previous) => ({
      ...previous,
      [selectedCategory]: amount,
    }))

    setBudgetAmount('')
    setSelectedCategory('')
  }

  const handleDeleteBudget = (category) => {
    if (!window.confirm(`Remove the ${category} budget?`)) return

    setBudgets((previous) => {
      const updated = { ...previous }
      delete updated[category]
      return updated
    })
  }

  return (
    <div className="budget-page">
      <div className="budget-summary-grid">
        <div className="budget-summary-card">
          <span>Total Monthly Budget</span>
          <h2>₹{totalBudget.toLocaleString('en-IN')}</h2>
        </div>

        <div className="budget-summary-card">
          <span>Total Spent This Month</span>
          <h2>₹{totalSpent.toLocaleString('en-IN')}</h2>
        </div>

        <div className="budget-summary-card">
          <span>Remaining Budget</span>
          <h2 className={remainingBudget < 0 ? 'budget-danger' : ''}>
            ₹{remainingBudget.toLocaleString('en-IN')}
          </h2>
        </div>
      </div>

      <section className="panel budget-form-panel">
        <h2>Set Category Budget</h2>

        <form className="budget-form" onSubmit={handleSaveBudget}>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            required
          >
            <option value="">Select Category</option>
            {categoryNames.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Enter monthly budget (₹)"
            value={budgetAmount}
            onChange={(event) => setBudgetAmount(event.target.value)}
            required
          />

          <button type="submit" className="btn btn-primary">
            Save Budget
          </button>
        </form>
      </section>

      <section className="panel budget-list-panel">
        <h2>Category Budget Tracking</h2>

        {Object.keys(budgets).length === 0 ? (
          <p className="empty-state">
            No budgets created yet. Set your first category budget above.
          </p>
        ) : (
          <div className="budget-list">
            {Object.entries(budgets).map(([category, budget]) => {
              const spent = spendingByCategory[category] || 0
              const percentage = (spent / budget) * 100
              const progress = Math.min(percentage, 100)

              const status =
                percentage >= 100
                  ? 'Exceeded'
                  : percentage >= 80
                    ? 'Warning'
                    : 'Within Budget'

              return (
                <div className="budget-item" key={category}>
                  <div className="budget-item-header">
                    <div>
                      <h3>{category}</h3>
                      <p>
                        ₹{spent.toLocaleString('en-IN')} spent of ₹
                        {Number(budget).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <button
                      className="budget-delete"
                      onClick={() => handleDeleteBudget(category)}
                    >
                      Delete
                    </button>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${
                        percentage >= 100
                          ? 'exceeded'
                          : percentage >= 80
                            ? 'warning'
                            : ''
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="budget-item-footer">
                    <strong>{percentage.toFixed(1)}% used</strong>

                    <span
                      className={`budget-status ${
                        percentage >= 100
                          ? 'status-danger'
                          : percentage >= 80
                            ? 'status-warning'
                            : 'status-good'
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  {percentage >= 100 ? (
                    <p className="budget-message danger-message">
                      ⚠ You have exceeded this category's budget.
                    </p>
                  ) : percentage >= 80 ? (
                    <p className="budget-message warning-message">
                      ⚠ You have used at least 80% of this budget.
                    </p>
                  ) : (
                    <p className="budget-message">
                      ₹{(budget - spent).toLocaleString('en-IN')} remaining.
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default BudgetManager