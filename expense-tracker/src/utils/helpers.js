export const formatDate = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const daysAgo = (n) => {
  const date = new Date()
  date.setDate(date.getDate() - n)
  return formatDate(date)
}

export const formatCurrency = (value) =>
  '₹' + Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })

export const formatDisplayDate = (dateString) =>
  new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })