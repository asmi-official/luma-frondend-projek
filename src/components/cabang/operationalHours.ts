/** "08:00:00" + "22:00:00" -> "08:00 - 22:00" ("-" when either time is missing) */
export function formatOperationalHours(openTime: string | null, closeTime: string | null) {
  if (!openTime || !closeTime) return "-";
  return `${openTime.slice(0, 5)} - ${closeTime.slice(0, 5)}`;
}
