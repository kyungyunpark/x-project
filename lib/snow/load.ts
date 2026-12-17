import { readFile } from "node:fs/promises";
import path from "node:path";

import { buildReport, forecastUrl, koreaHourNow, type OpenMeteoLocation, type SnowReport } from "@/lib/snow/forecast";
import { THRESHOLDS } from "@/lib/snow/spots";

/**
 * Loads today's report from Open-Meteo.
 *
 * Local snapshot mode (for the spec's snapshot acceptance criteria):
 *   WEATHER_SNAPSHOT=docs/specs/snow-check-first-loop/snapshot-2026-12-17.json
 *   WEATHER_NOW=2026-12-17T11:00
 * reads the saved response instead of calling the API.
 */
export async function loadReport(): Promise<SnowReport> {
  const snapshotPath = process.env.WEATHER_SNAPSHOT;
  if (snapshotPath) {
    const raw = await readFile(path.resolve(process.cwd(), snapshotPath), "utf8");
    const snowAt = process.env.WEATHER_NOW ?? koreaHourNow();
    return buildReport(JSON.parse(raw) as OpenMeteoLocation[], snowAt, THRESHOLDS);
  }

  // Fix the reference hour before the request so a response arriving after midnight still matches.
  const snowAt = koreaHourNow();
  const res = await fetch(forecastUrl(), { cache: "no-store" });
  if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);
  return buildReport((await res.json()) as OpenMeteoLocation[], snowAt, THRESHOLDS);
}
