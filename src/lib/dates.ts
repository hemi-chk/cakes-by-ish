import { business } from "@/config/business";

/** Today's date in London plus `days`, as YYYY-MM-DD (the format of <input type="date">). */
export function londonDatePlus(days: number, from = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: business.timeZone }).format(from); // 2027-01-02
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
