import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date) {
  return Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "America/New_York"
  }).format(date);
}

export function readingTime(html: string) {
  const textOnly = html.replace(/<[^>]+>/g, "");
  const wordCount = textOnly.split(/\s+/).length;
  const readingTimeMinutes = ((wordCount / 200) + 1).toFixed();
  return `${readingTimeMinutes} min read`;
}

export function dateRange(startDate: Date, endDate?: Date | string): string {
  const startMonth = startDate.toLocaleString("en-US", { month: "short" });
  const startYear = startDate.getFullYear().toString();
  const start = `${startMonth} ${startYear}`;

  if (!endDate) return `${start} - Present`;
  if (typeof endDate === "string") return `${start} - ${endDate}`;

  const endMonth = endDate.toLocaleString("en-US", { month: "short" });
  const endYear = endDate.getFullYear().toString();
  return `${start} - ${endMonth} ${endYear}`;
}