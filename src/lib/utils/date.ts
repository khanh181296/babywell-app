/** YYYY-MM-DD in the device's time zone (not UTC: a Vietnamese morning is still "yesterday" in UTC) */
export function localDateKey(date: Date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
