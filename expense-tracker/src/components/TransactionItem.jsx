import { formatCurrency, formatDisplayDate } from '../utils/helpers'
import './TransactionItem.css'

function TransactionItem({ expense, onEdit, onDelete }) {
  const label = expense.description || expense.category

  return (
    <li className="transaction-item has-actions">
      <div className="transaction-info">
        <span className="transaction-title">{label}</span>
        <span className="transaction-date">{formatDisplayDate(expense.date)}</span>
      </div>
      <span className="category-badge">{expense.category}</span>
      <span className="transaction-amount">-{formatCurrency(expense.amount)}</span>
      <div className="transaction-actions">
        <button
          type="button"
          className="action-btn edit"
          onClick={() => onEdit(expense)}
          aria-label={`Edit ${label}`}
        >
          Edit
        </button>
        <button
          type="button"
          className="action-btn delete"
          onClick={() => onDelete(expense)}
          aria-label={`Delete ${label}`}
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default TransactionItem