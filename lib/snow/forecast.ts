import { judgeHeight, judgeMountain, sortMountains, type HeightJudgement, type MountainVerdict } from "@/lib/snow/judge";
import { SPOTS, WEATHER_MODEL, type SpotPoint, type Thresholds } from "@/lib/snow/spots";
import { correctTemperature } from "@/lib/snow/temperature";

export const TIME_ZONE = "Asia/Seoul";

/** One Open-Meteo location result, in the order the coordinates were requested. */
export type OpenMeteoLocation = {
  elevation: number;
  hourly: { time: string[]; snow_depth: (number | null)[] };
  daily: {
    time: string[];
    temperature_2m_min: (number | null)[];
    temperature_2m_max: (number | null)[];
    wind_speed_10m_max: (number | null)[];
  };
};

export function forecastUrl(spots: SpotPoint[] = SPOTS): string {
  const params = new URLSearchParams({
    latitude: spots.map((s) => s.lat).join(","),
    longitude: spots.map((s) => s.lon).join(","),
    hourly: "snow_depth",
    daily: "temperature_2m_min,temperature_2m_max,wind_speed_10m_max",
    models: WEATHER_MODEL.id,
    timezone: TIME_ZONE,
    forecast_days: "1",
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

export type HeightReport = {
  name: string;
  officialAltM: number;
  /** Snow depth of the model grid cell, meters (Open-Meteo unit, not converted). */
  snowDepthM: number;
  sourceElevationM: number;
  altitudeDiffM: number;
  rawMinTempC: number;
  correctedMinTempC: number;
  correctedMaxTempC: number;
  maxWindKmh: number;
  strongWind: boolean;
  judgement: HeightJudgement;
};

export type MountainReport = {
  mountain: string;
  heights: HeightReport[];
  verdict: MountainVerdict;
  lowestRemainingAltM: number | null;
};

export type SnowReport = {
  /** Hour the snow depth refers to, "YYYY-MM-DDTHH:00" in Korea time. */
  snowAt: string;
  /** Day the temperature and wind refer to, "YYYY-MM-DD" in Korea time. */
  date: string;
  mountains: MountainReport[];
};

function need(value: number | null | undefined, what: string): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new Error(`Missing forecast value: ${what}`);
  }
  return value;
}

/** Current hour in Korea time as "YYYY-MM-DDTHH:00". */
export function koreaHourNow(now: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:00`;
}

/**
 * Turns one multi-location Open-Meteo response into the judged, sorted list.
 * Throws instead of guessing when the reference hour or any needed value is missing.
 */
export function buildReport(
  locations: OpenMeteoLocation[],
  snowAt: string,
  thresholds: Thresholds,
  spots: SpotPoint[] = SPOTS,
): SnowReport {
  if (!Array.isArray(locations) || locations.length !== spots.length) {
    throw new Error("Forecast response does not match the spot list");
  }
  const date = snowAt.slice(0, 10);

  const heights = spots.map((spot, i): HeightReport & { mountain: string } => {
    const loc = locations[i];
    const hourIndex = loc.hourly.time.indexOf(snowAt);
    const dayIndex = loc.daily.time.indexOf(date);
    if (hourIndex < 0 || dayIndex < 0) {
      throw new Error(`Forecast has no values for ${snowAt}`);
    }
    const snowDepthM = need(loc.hourly.snow_depth[hourIndex], `${spot.name} snow_depth`);
    const rawMinTempC = need(loc.daily.temperature_2m_min[dayIndex], `${spot.name} temperature_2m_min`);
    const rawMaxTempC = need(loc.daily.temperature_2m_max[dayIndex], `${spot.name} temperature_2m_max`);
    const maxWindKmh = need(loc.daily.wind_speed_10m_max[dayIndex], `${spot.name} wind_speed_10m_max`);
    const sourceElevationM = need(loc.elevation, `${spot.name} elevation`);

    const min = correctTemperature(rawMinTempC, sourceElevationM, spot.officialAltM);
    const max = correctTemperature(rawMaxTempC, sourceElevationM, spot.officialAltM);

    return {
      mountain: spot.mountain,
      name: spot.name,
      officialAltM: spot.officialAltM,
      snowDepthM,
      sourceElevationM,
      altitudeDiffM: min.altitudeDiffM,
      rawMinTempC,
      correctedMinTempC: min.correctedC,
      correctedMaxTempC: max.correctedC,
      maxWindKmh,
      strongWind: maxWindKmh >= thresholds.strongWindKmh,
      judgement: judgeHeight({ snowDepthM, correctedMinTempC: min.correctedC }, thresholds),
    };
  });

  const names = [...new Set(heights.map((h) => h.mountain))];
  const mountains = names.map((mountain): MountainReport => {
    const own = heights
      .filter((h) => h.mountain === mountain)
      .sort((a, b) => b.officialAltM - a.officialAltM);
    const verdict = judgeMountain(own.map((h) => ({ officialAltM: h.officialAltM, remains: h.judgement.remains })));
    return { mountain, heights: own, verdict, lowestRemainingAltM: verdict.lowestRemainingAltM };
  });

  return { snowAt, date, mountains: sortMountains(mountains) };
}
