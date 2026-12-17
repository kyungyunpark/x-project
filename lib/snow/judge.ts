import type { Thresholds } from "@/lib/snow/spots";

export type HeightJudgement = {
  snowOk: boolean;
  tempOk: boolean;
  remains: boolean;
};

export function judgeHeight(
  values: { snowDepthM: number; correctedMinTempC: number },
  thresholds: Thresholds,
): HeightJudgement {
  const snowOk = values.snowDepthM >= thresholds.snowDepthM;
  const tempOk = values.correctedMinTempC <= thresholds.minTempC;
  return { snowOk, tempOk, remains: snowOk && tempOk };
}

export const formatAlt = (altM: number) => `${altM.toLocaleString("en-US")}m`;

export type MountainVerdict = {
  remains: boolean;
  lowestRemainingAltM: number | null;
  text: string;
};

/** Verdict text always names the heights; never a bare "눈이 남아 있음". */
export function judgeMountain(
  heights: { officialAltM: number; remains: boolean }[],
): MountainVerdict {
  const sorted = [...heights].sort((a, b) => a.officialAltM - b.officialAltM);
  const remaining = sorted.filter((h) => h.remains);
  const notRemaining = sorted.filter((h) => !h.remains);
  const lowest = remaining[0]?.officialAltM ?? null;

  let text: string;
  if (remaining.length === 0) {
    text = `${sorted.map((h) => formatAlt(h.officialAltM)).join("·")} 모두 남아 있다고 보기 어려움`;
  } else if (notRemaining.length === 0) {
    text = `${formatAlt(lowest!)}부터 눈 남아 있음`;
  } else if (notRemaining.every((h) => h.officialAltM < lowest!)) {
    text = `${formatAlt(lowest!)}부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움`;
  } else {
    const yes = remaining.map((h) => formatAlt(h.officialAltM)).join("·");
    const no = notRemaining.map((h) => formatAlt(h.officialAltM)).join("·");
    text = `${yes}에 눈 남아 있음, ${no}는 남아 있다고 보기 어려움`;
  }

  return { remains: remaining.length > 0, lowestRemainingAltM: lowest, text };
}

/** Lowest remaining height first; mountains with none go last. Stable otherwise. */
export function sortMountains<T extends { lowestRemainingAltM: number | null }>(list: T[]): T[] {
  const key = (m: T) => m.lowestRemainingAltM ?? Number.POSITIVE_INFINITY;
  return [...list].sort((a, b) => key(a) - key(b));
}
