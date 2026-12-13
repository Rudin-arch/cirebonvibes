import type { Place } from "./schema";

export const week = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const wib = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function cirebonNow(now = new Date()) {
  const parts = Object.fromEntries(wib.formatToParts(now).map((p) => [p.type, p.value]));
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const midnight = Date.parse(`${date}T00:00:00Z`);
  return {
    date,
    previousDate: new Date(midnight - 86400000).toISOString().slice(0, 10),
    day: new Date(midnight).getUTCDay(),
    time: `${parts.hour}:${parts.minute}`,
  };
}
type Schedule = Pick<Place, "hours" | "exceptions"> & Pick<Place, "open24h">;
export function isOpen(p: Schedule, now = new Date()): boolean | null {
  if (p.open24h) return true;
  const { date, previousDate, day, time } = cirebonNow(now);
  const today = p.exceptions[date] ?? p.hours[day];
  // Jadwal khusus menggantikan seluruh tanggal lokal, termasuk ekor interval kemarin.
  if (!(date in p.exceptions)) {
    const yesterday = p.exceptions[previousDate] ?? p.hours[(day + 6) % 7];
    if (yesterday?.some(([start, end]) => start > end && time < end)) return true;
  }
  if (!today) return null;
  return today.some(([start, end]) => time >= start && (end < start || time < end));
}
export function statusText(p: Place) {
  const open = isOpen(p);
  if (open === null) return "Jam belum diketahui";
  return `${p.status === "demo" ? "Simulasi: " : p.status === "reference" ? "Menurut jadwal: " : ""}${open ? "buka" : "tutup"}`;
}
export function scheduleText(intervals?: [string, string][]) {
  if (!intervals) return "Belum diketahui";
  if (!intervals.length) return "Tutup";
  return intervals.map(([a, b]) => `${a}–${b}${b < a ? " (+1 hari)" : ""}`).join(", ") + " WIB";
}
