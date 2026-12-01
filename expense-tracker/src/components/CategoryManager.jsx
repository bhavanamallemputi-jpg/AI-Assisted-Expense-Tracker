import { useState } from 'react'
import './CategoryManager.css'

const DEFAULT_COLOR = '#6366f1'

function CategoryManager({
  categories = [],
  expenses = [],
  onAdd,
  onEdit,
  onDelete,
}) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [editingCategory, setEditingCategory] = useState(null)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Please enter a category name.')
      return
    }

    const alreadyExists = categories.some(
      (category) =>
        category.name.toLowerCase() === trimmedName.toLowerCase() &&
        category.name !== editingCategory?.name
    )

    if (alreadyExists) {
      setError('This category already exists.')
      return
    }

    if (editingCategory) {
      onEdit(editingCategory.name, {
        name: trimmedName,
        color,
      })
    } else {
      onAdd({
        name: trimmedName,
        color,
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setName('')
    setColor(DEFAULT_COLOR)
    setEditingCategory(null)
    setError('')
  }

  const startEditing = (category) => {
    setEditingCategory(category)
    setName(category.name)
    setColor(category.color)
    setError('')
  }

  const handleDelete = (category) => {
    const usedCount = expenses.filter(
      (expense) => expense.category === category.name
    ).length

    if (usedCount > 0) {
      setError(
        `Cannot delete ${category.name}. It is used by ${usedCount} expense(s).`
      )
      return
    }

    if (window.confirm(`Are you sure you want to delete ${category.name}?`)) {
      onDelete(category.name)
      setError('')
    }
  }

  return (
    <div className="category-manager">

      <div className="category-intro">
        <h2>Manage Categories</h2>
        <p>Create and organize your expense categories.</p>
      </div>

      <div className="category-content">

        <form className="category-form" onSubmit={handleSubmit}>
          <h3>
            {editingCategory ? 'Edit Category' : 'Add New Category'}
          </h3>

          <div className="category-form-group">
            <label>Category Name</label>

            <input
              type="text"
              placeholder="Enter category name"
              value={name}
              maxLength={30}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
            />
          </div>

          <div className="category-form-group">
            <label>Choose Category Color</label>

            <div className="color-picker">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />

              <span>{color}</span>
            </div>
          </div>

          {error && <p className="category-error">{error}</p>}

          <div className="category-form-actions">
            <button type="submit" className="category-save-btn">
              {editingCategory ? 'Update Category' : 'Add Category'}
            </button>

            {editingCategory && (
              <button
                type="button"
                className="category-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="category-list-section">
          <h3>Available Categories</h3>

          <div className="category-grid">
            {categories.map((category) => {
              const count = expenses.filter(
                (expense) => expense.category === category.name
              ).length

              return (
                <div className="category-card" key={category.name}>
                  <div className="category-card-top">
                    <span
                      className="category-color-indicator"
                      style={{ backgroundColor: category.color }}
                    />

                    <span className="category-name">
                      {category.name}
                    </span>
                  </div>

                  <p className="category-expense-count">
                    {count} transaction{count !== 1 ? 's' : ''}
                  </p>

                  <div className="category-card-actions">
                    <button
                      onClick={() => startEditing(category)}
                      className="category-edit-btn"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(category)}
                      className="category-delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {categories.length === 0 && (
            <p className="category-empty">
              No categories available. Add your first category.
            </p>
          )}
        </div>

      </div>
    </div>
  )
}

export default CategoryManager