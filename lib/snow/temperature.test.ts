import { describe, expect, test } from "vitest";

import { correctTemperature } from "@/lib/snow/temperature";

describe("correctTemperature", () => {
  // 완료 기준 11: 태기산 845m 지점. 응답 고도 972m, 공식 고도 845m, -4.3℃.
  test("태기산 845m: 972m 기준 -4.3℃를 845m로 보정하면 약 -3.47℃", () => {
    const result = correctTemperature(-4.3, 972, 845);

    expect(result.altitudeDiffM).toBe(-127);
    expect(result.correctedC).toBeCloseTo(-3.4745, 4);
  });

  test("고도 차이가 없으면 기온이 그대로다", () => {
    const result = correctTemperature(-4.3, 845, 845);

    expect(result.altitudeDiffM).toBe(0);
    expect(result.correctedC).toBe(-4.3);
  });

  test("공식 고도가 더 높으면 기온이 내려간다", () => {
    expect(correctTemperature(-9.3, 1656, 1708).correctedC).toBeCloseTo(-9.638, 3);
  });
});
