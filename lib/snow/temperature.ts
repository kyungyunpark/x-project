/** Standard atmospheric lapse rate, °C per km. */
export const LAPSE_RATE_C_PER_KM = 6.5;

export type CorrectedTemperature = {
  /** Official altitude minus the altitude the source value refers to, in meters. */
  altitudeDiffM: number;
  correctedC: number;
};

/**
 * The only place temperature is moved between altitudes. Open-Meteo returns
 * temperature for the terrain elevation of the requested coordinate; this moves
 * it to the KMA official altitude.
 */
export function correctTemperature(
  tempC: number,
  sourceElevationM: number,
  officialAltM: number,
): CorrectedTemperature {
  const altitudeDiffM = officialAltM - sourceElevationM;
  if (altitudeDiffM === 0) return { altitudeDiffM, correctedC: tempC };
  return {
    altitudeDiffM,
    correctedC: tempC - (LAPSE_RATE_C_PER_KM * altitudeDiffM) / 1000,
  };
}
