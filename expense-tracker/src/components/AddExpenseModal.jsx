import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, MAX_DESCRIPTION_LENGTH } from '../constants'
import { formatDate } from '../utils/helpers'
import './AddExpenseModal.css'

function validate({ amount, category, date, description }) {
  const errors = {}

  const numericAmount = Number(amount)

  if (amount === '' || !Number.isFinite(numericAmount)) {
    errors.amount = 'Please enter an amount.'
  } else if (numericAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.'
  }

  if (!category) errors.category = 'Please select a category.'
  if (!date) errors.date = 'Please select a date.'

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`
  }

  return errors
}

function AddExpenseModal({ expense, onClose, onSave, categories }) {
  const isEditing = Boolean(expense)

  const [form, setForm] = useState(() => ({
    amount: expense ? String(expense.amount) : '',
    category: expense ? expense.category : '',
    date: expense ? expense.date : formatDate(new Date()),
    description: expense ? expense.description || '' : '',
  }))

  const [errors, setErrors] = useState({})
  const amountRef = useRef(null)

  const categoryOptions = categories?.length
    ? categories.map((category) =>
        typeof category === 'string' ? category : category.name
      )
    : CATEGORIES

  // Preserve an old category when editing an existing expense
  const availableCategories = [
    ...new Set([
      ...categoryOptions,
      ...(form.category ? [form.category] : []),
    ]),
  ]

  useEffect(() => {
    amountRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const validationErrors = validate(form)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) return

    onSave({
      amount: Math.round(Number(form.amount) * 100) / 100,
      category: form.category,
      date: form.date,
      description: form.description.trim(),
    })
  }

  const descriptionLength = form.description.length
  const descriptionTooLong = descriptionLength > MAX_DESCRIPTION_LENGTH

  return (
    <div className="aem-overlay" onClick={onClose}>
      <div
        className="aem-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="aem-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aem-header">
          <div>
            <h2 id="aem-title" className="aem-title">
              {isEditing ? 'Edit Expense' : 'Add Expense'}
            </h2>

            <p className="aem-subtitle">
              {isEditing
                ? 'Update the details of this transaction.'
                : 'Record a new transaction.'}
            </p>
          </div>

          <button
            type="button"
            className="aem-close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form className="aem-form" onSubmit={handleSubmit} noValidate>
          <div className="aem-field">
            <label htmlFor="aem-amount">Amount (₹)</label>

            <input
              id="aem-amount"
              ref={amountRef}
              type="number"
              name="amount"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              className={errors.amount ? 'aem-input has-error' : 'aem-input'}
            />

            {errors.amount && (
              <span className="aem-error">{errors.amount}</span>
            )}
          </div>

          <div className="aem-row">
            <div className="aem-field">
              <label htmlFor="aem-category">Category</label>

              <select
                id="aem-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className={errors.category ? 'aem-input has-error' : 'aem-input'}
              >
                <option value="">Select category</option>

                {availableCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {errors.category && (
                <span className="aem-error">{errors.category}</span>
              )}
            </div>

            <div className="aem-field">
              <label htmlFor="aem-date">Date</label>

              <input
                id="aem-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className={errors.date ? 'aem-input has-error' : 'aem-input'}
              />

              {errors.date && (
                <span className="aem-error">{errors.date}</span>
              )}
            </div>
          </div>

          <div className="aem-field">
            <label htmlFor="aem-description">Description / Note</label>

            <textarea
              id="aem-description"
              name="description"
              rows="3"
              placeholder="e.g. Lunch with friends (optional)"
              value={form.description}
              onChange={handleChange}
              className={
                errors.description || descriptionTooLong
                  ? 'aem-input has-error'
                  : 'aem-input'
              }
            />

            <div className="aem-meta">
              <span className="aem-error">
                {errors.description || ''}
              </span>

              <span
                className={
                  descriptionTooLong ? 'aem-counter over' : 'aem-counter'
                }
              >
                {descriptionLength}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
          </div>

          <div className="aem-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddExpenseModal