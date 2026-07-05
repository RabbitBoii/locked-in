/** Format a Date as yyyy-mm-dd using its LOCAL calendar fields (never UTC). */
export function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today's date as yyyy-mm-dd in the user's LOCAL timezone. */
export function todayLocalISO(): string {
  return toLocalISO(new Date());
}

/** Parse a yyyy-mm-dd string into a local-midnight Date (no UTC shift). */
export function fromLocalISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** iso + n days, in local calendar terms. */
export function addDaysISO(iso: string, days: number): string {
  const d = fromLocalISO(iso);
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
}
