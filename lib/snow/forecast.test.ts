import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, test } from "vitest";

import { buildReport } from "@/lib/snow/forecast";
import { THRESHOLDS } from "@/lib/snow/spots";

const snapshot = JSON.parse(
  readFileSync(
    path.join(process.cwd(), "docs/specs/snow-check-first-loop/snapshot-2026-12-17.json"),
    "utf8",
  ),
);
const AT = "2026-12-17T11:00";

describe("buildReport (2026-12-17 스냅숏)", () => {
  test("완료 기준 10: 태기산 845m는 보정 전 -4.3℃, 고도 차이 -127m, 보정 후 약 -3.47℃로 남아 있다고 보기 어렵다", () => {
    const report = buildReport(snapshot, AT, THRESHOLDS);
    const taegi = report.mountains.find((m) => m.mountain === "태기산")!;
    const low = taegi.heights.find((p) => p.officialAltM === 845)!;

    expect(low.rawMinTempC).toBe(-4.3);
    expect(low.altitudeDiffM).toBe(-127);
    expect(low.correctedMinTempC).toBeCloseTo(-3.47, 2);
    expect(low.judgement.remains).toBe(false);
    expect(taegi.verdict.text).toBe("1,261m부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움");
  });

  test("완료 기준 12: 목록 순서", () => {
    const report = buildReport(snapshot, AT, THRESHOLDS);
    expect(report.mountains.map((m) => m.mountain)).toEqual([
      "태기산", "치악산", "소백산", "오대산", "설악산", "월출산", "주왕산", "지리산",
    ]);
  });

  test("완료 기준 13: 최저기온 기준을 -3℃로 바꾸면 판정과 순서가 달라진다", () => {
    const report = buildReport(snapshot, AT, { ...THRESHOLDS, minTempC: -3 });
    const byName = Object.fromEntries(report.mountains.map((m) => [m.mountain, m]));

    expect(byName["설악산"].verdict.text).toBe("781m부터 눈 남아 있음");
    expect(byName["태기산"].verdict.text).toBe("845m부터 눈 남아 있음");
    expect(report.mountains.slice(0, 5).map((m) => m.mountain)).toEqual([
      "설악산", "태기산", "치악산", "소백산", "오대산",
    ]);
  });

  test("기준 시각과 날짜, 강풍 단서", () => {
    const report = buildReport(snapshot, AT, THRESHOLDS);
    expect(report.snowAt).toBe("2026-12-17T11:00");
    expect(report.date).toBe("2026-12-17");

    const seorak = report.mountains.find((m) => m.mountain === "설악산")!;
    const top = seorak.heights.find((p) => p.officialAltM === 1708)!;
    expect(top.maxWindKmh).toBe(37.6);
    expect(top.strongWind).toBe(true);
    expect(top.correctedMaxTempC).toBeCloseTo(-5.74, 2);
  });

  test("기준 시각이 응답에 없으면 판정하지 않고 오류를 낸다", () => {
    expect(() => buildReport(snapshot, "2026-12-18T11:00", THRESHOLDS)).toThrow();
  });

  test("값이 비어 있으면 판정하지 않고 오류를 낸다", () => {
    const broken = structuredClone(snapshot);
    broken[0].hourly.snow_depth[11] = null;
    expect(() => buildReport(broken, AT, THRESHOLDS)).toThrow();
  });
});
