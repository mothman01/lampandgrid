import type { Day, OpeningHours } from "../data/business.ts";

const dayNames: Record<Day, string> = {
  Mo: "Mon",
  Tu: "Tue",
  We: "Wed",
  Th: "Thu",
  Fr: "Fri",
  Sa: "Sat",
  Su: "Sun",
};

/** Full English day names, as schema.org's dayOfWeek expects. */
export const schemaDayNames: Record<Day, string> = {
  Mo: "Monday",
  Tu: "Tuesday",
  We: "Wednesday",
  Th: "Thursday",
  Fr: "Friday",
  Sa: "Saturday",
  Su: "Sunday",
};

/** "17:30" -> "5:30 PM" */
export function formatTime(time: string): string {
  const [hourText = "0", minute = "00"] = time.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return minute === "00" ? `${hour12} ${suffix}` : `${hour12}:${minute} ${suffix}`;
}

/** { days: [Mo..Fr], 09:00-17:00 } -> "Mon–Fri, 9 AM – 5 PM" */
export function formatHours(entry: OpeningHours): string {
  const first = entry.days[0];
  const last = entry.days[entry.days.length - 1];
  if (!first || !last) return "";
  const days = first === last ? dayNames[first] : `${dayNames[first]}–${dayNames[last]}`;
  return `${days}, ${formatTime(entry.opens)} – ${formatTime(entry.closes)}`;
}
