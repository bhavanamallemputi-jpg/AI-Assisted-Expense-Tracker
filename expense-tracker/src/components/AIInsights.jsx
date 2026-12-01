import { useMemo } from 'react'
import { formatCurrency } from '../utils/helpers'
import './AIInsights.css'

function AIInsights({ expenses = [] }) {
  const insights = useMemo(() => {
    if (expenses.length === 0) return []

    const total = expenses.reduce((sum, e) => sum + e.amount, 0)

    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] =
        (acc[expense.category] || 0) + expense.amount
      return acc
    }, {})

    const sortedCategories = Object.entries(categoryTotals).sort(
      (a, b) => b[1] - a[1]
    )

    const highestCategory = sortedCategories[0]
    const average = total / expenses.length

    const highestExpense = [...expenses].sort(
      (a, b) => b.amount - a.amount
    )[0]

    const today = new Date()
    const currentMonth = `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, '0')}`

    const monthlyExpenses = expenses.filter((e) =>
      e.date.startsWith(currentMonth)
    )

    const monthlyTotal = monthlyExpenses.reduce(
      (sum, e) => sum + e.amount,
      0
    )

    const results = [
      {
        icon: '📊',
        title: 'Highest Spending Category',
        description: `You spend the most on ${highestCategory[0]}.`,
        value: formatCurrency(highestCategory[1]),
        type: 'info',
      },
      {
        icon: '💡',
        title: 'Average Transaction',
        description: 'This is your average spending per transaction.',
        value: formatCurrency(average),
        type: 'success',
      },
      {
        icon: '💸',
        title: 'Largest Expense',
        description: `Your highest expense was ${highestExpense.description || highestExpense.category}.`,
        value: formatCurrency(highestExpense.amount),
        type: 'warning',
      },
      {
        icon: '📅',
        title: 'Current Month Spending',
        description: 'Your total expenses recorded this month.',
        value: formatCurrency(monthlyTotal),
        type: 'info',
      },
    ]

    if (highestCategory[1] / total >= 0.4) {
      results.push({
        icon: '⚠️',
        title: 'Spending Alert',
        description: `${highestCategory[0]} accounts for ${(
          (highestCategory[1] / total) *
          100
        ).toFixed(1)}% of your total spending. Consider setting a budget.`,
        value: 'Review spending',
        type: 'warning',
      })
    }

    return results
  }, [expenses])

  if (expenses.length === 0) {
    return (
      <section className="panel ai-empty">
        <h2>AI Insights</h2>
        <p>Add some expenses to generate personalized spending insights.</p>
      </section>
    )
  }

  return (
    <div className="ai-insights-page">
      <section className="ai-welcome panel">
        <div>
          <span className="ai-badge">✦ Smart Analysis</span>
          <h2>Your Personal Spending Insights</h2>
          <p>
            Understand your spending patterns and discover opportunities
            to manage your money better.
          </p>
        </div>
        <span className="ai-welcome-icon">✦</span>
      </section>

      <div className="ai-insight-grid">
        {insights.map((insight, index) => (
          <article
            className={`ai-insight-card ${insight.type}`}
            key={index}
          >
            <div className="ai-insight-icon">{insight.icon}</div>
            <h3>{insight.title}</h3>
            <p>{insight.description}</p>
            <strong>{insight.value}</strong>
          </article>
        ))}
      </div>

      <section className="panel ai-recommendations">
        <h2>Smart Recommendations</h2>

        {insights.some((item) => item.type === 'warning') ? (
          <p>
            Review your highest spending category and consider setting a
            monthly spending limit for it.
          </p>
        ) : (
          <p>
            Your spending is distributed across your recorded categories.
            Continue tracking expenses to identify patterns and manage
            your budget effectively.
          </p>
        )}

        <p>
          <strong>Tip:</strong> Record expenses regularly to get more useful
          spending analysis.
        </p>
      </section>

      <p className="ai-disclaimer">
        These insights are generated from your recorded expense data using
        rule-based analysis. They are suggestions, not financial advice.
      </p>
    </div>
  )
}

export default AIInsights