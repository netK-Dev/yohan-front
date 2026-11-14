/** An HTML date input represents a local calendar day, rather than a UTC instant. */
export function localCalendarDate(date = new Date()): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

/** Project dates are stored at midnight UTC and must retain their calendar day. */
export function formatProjectDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('fr-FR', { timeZone: 'UTC' });
}
