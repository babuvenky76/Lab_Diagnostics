/**
 * Format a date string or timestamp to a human-readable date
 * @param {string|number} date - Date string or timestamp
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (err) {
    return 'Invalid Date';
  }
}

/**
 * Format a date string or timestamp to include time
 * @param {string|number} date - Date string or timestamp
 * @returns {string} Formatted date and time string
 */
export function formatDateTime(date) {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  } catch (err) {
    return 'Invalid Date';
  }
}
