// Mountain candidates and walking-height points.
// Source of truth: docs/specs/snow-check-first-loop/spots.md
// (KMA mountain forecast points, API guide 2025-03-05 appendix).
// Coordinates are kept exactly as the guide publishes them; officialAltM is the
// KMA official altitude used for display, verdict text, and temperature correction.

export type SpotPoint = {
  mountainNum: number;
  mountain: string;
  name: string;
  lat: number;
  lon: number;
  officialAltM: number;
};

export const SPOTS: SpotPoint[] = [
  { mountainNum: 1, mountain: "설악산", name: "설악산(정상)", lat: 38.119169, lon: 128.465222, officialAltM: 1708 },
  { mountainNum: 2, mountain: "설악산", name: "설악산(권금성대피소)", lat: 38.1609, lon: 128.485553, officialAltM: 781 },
  { mountainNum: 107, mountain: "소백산", name: "소백산(정상)", lat: 36.9574, lon: 128.4844, officialAltM: 1440 },
  { mountainNum: 108, mountain: "소백산", name: "소백산(관리사무소)", lat: 36.960144, lon: 128.427372, officialAltM: 439 },
  { mountainNum: 3, mountain: "오대산", name: "오대산(정상)", lat: 37.7941, lon: 128.5431, officialAltM: 1565 },
  { mountainNum: 4, mountain: "오대산", name: "오대산(탐방센터)", lat: 37.7, lon: 128.604167, officialAltM: 612 },
  { mountainNum: 5, mountain: "치악산", name: "치악산(정상)", lat: 37.365167, lon: 128.055611, officialAltM: 1288 },
  { mountainNum: 6, mountain: "치악산", name: "치악산(구룡탐방센터)", lat: 37.414139, lon: 128.050389, officialAltM: 265 },
  { mountainNum: 12, mountain: "태기산", name: "태기산(정상)", lat: 37.601944, lon: 128.285556, officialAltM: 1261 },
  { mountainNum: 25, mountain: "태기산", name: "태기산", lat: 37.59, lon: 128.29, officialAltM: 845 },
  { mountainNum: 62, mountain: "월출산", name: "월출산(정상)", lat: 34.7667, lon: 126.7041, officialAltM: 749 },
  { mountainNum: 63, mountain: "월출산", name: "월출산(관리사무소)", lat: 34.775278, lon: 126.721944, officialAltM: 84 },
  { mountainNum: 105, mountain: "주왕산", name: "주왕산(정상)", lat: 36.3895, lon: 129.1627, officialAltM: 722 },
  { mountainNum: 106, mountain: "주왕산", name: "주왕산(탐방안내소)", lat: 36.394078, lon: 129.142108, officialAltM: 276 },
  { mountainNum: 86, mountain: "지리산", name: "지리산(정상)", lat: 35.3371, lon: 127.7306, officialAltM: 1915 },
  { mountainNum: 85, mountain: "지리산", name: "지리산(뱀사골)", lat: 35.371389, lon: 127.577778, officialAltM: 492 },
];

export type Thresholds = {
  /** Grid snow depth must be at or above this, in meters. */
  snowDepthM: number;
  /** Altitude-corrected daily minimum temperature must be at or below this, in °C. */
  minTempC: number;
  /** Daily maximum wind speed at or above this shows the strong-wind note, in km/h. */
  strongWindKmh: number;
};

// The only place the verdict thresholds are defined. The screen shows these values.
export const THRESHOLDS: Thresholds = {
  snowDepthM: 0.05,
  minTempC: -4,
  strongWindKmh: 35,
};

// The only place the weather model is chosen. The screen shows `label`.
export const WEATHER_MODEL = { id: "icon_seamless", label: "ICON" } as const;
