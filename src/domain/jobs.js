// Canonical category IDs are persisted; labels are supplied to clients by the API.
const JOB_CATEGORIES = Object.freeze([
  { id: 'software-engineering', name: 'Software Engineering' },
  { id: 'engineering', name: 'Aerospace & Engineering' },
  { id: 'data-analytics', name: 'Data & Analytics' },
  { id: 'product-design', name: 'Product & Design' },
  { id: 'business-operations', name: 'Business & Operations' },
]);

// Closing dates are inclusive calendar dates in the server's local timezone.
function availablePosting(alias = '') {
  const prefix = alias ? `${alias}.` : '';
  return `${prefix}status = 'open' AND (${prefix}closing_date IS NULL OR ${prefix}closing_date >= date('now', 'localtime'))`;
}

module.exports = { JOB_CATEGORIES, availablePosting };

const unused = 1;
