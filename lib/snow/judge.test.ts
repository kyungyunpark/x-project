import { describe, expect, test } from "vitest";

import { judgeHeight, judgeMountain, sortMountains } from "@/lib/snow/judge";
import { THRESHOLDS } from "@/lib/snow/spots";

describe("judgeHeight", () => {
  test("적설 기준 이상이고 보정 기온이 기준 이하이면 눈 남아 있음", () => {
    const j = judgeHeight({ snowDepthM: 0.41, correctedMinTempC: -6.2 }, THRESHOLDS);
    expect(j).toEqual({ snowOk: true, tempOk: true, remains: true });
  });

  test("완료 기준 11: 같은 기온이라도 보정 전후로 판정이 갈린다", () => {
    expect(judgeHeight({ snowDepthM: 0.41, correctedMinTempC: -4.3 }, THRESHOLDS).remains).toBe(true);
    expect(judgeHeight({ snowDepthM: 0.41, correctedMinTempC: -3.4745 }, THRESHOLDS).remains).toBe(false);
  });

  test("경계값은 충족으로 본다(이상, 이하)", () => {
    const j = judgeHeight({ snowDepthM: 0.05, correctedMinTempC: -4 }, THRESHOLDS);
    expect(j.remains).toBe(true);
  });

  test("적설이 기준 미만이면 기온과 상관없이 남아 있다고 보기 어렵다", () => {
    const j = judgeHeight({ snowDepthM: 0, correctedMinTempC: -8.1 }, THRESHOLDS);
    expect(j).toEqual({ snowOk: false, tempOk: true, remains: false });
  });
});

describe("judgeMountain 판정 문구", () => {
  const h = (altM: number, remains: boolean) => ({ officialAltM: altM, remains });

  test("정상만 충족", () => {
    expect(judgeMountain([h(1708, true), h(781, false)]).text).toBe(
      "1,708m부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움",
    );
  });

  test("두 높이 모두 충족", () => {
    const m = judgeMountain([h(1708, true), h(781, true)]);
    expect(m.text).toBe("781m부터 눈 남아 있음");
    expect(m.lowestRemainingAltM).toBe(781);
  });

  test("아래만 충족", () => {
    expect(judgeMountain([h(1261, false), h(845, true)]).text).toBe(
      "845m에 눈 남아 있음, 1,261m는 남아 있다고 보기 어려움",
    );
  });

  test("둘 다 못 미침", () => {
    const m = judgeMountain([h(749, false), h(84, false)]);
    expect(m.text).toBe("84m·749m 모두 남아 있다고 보기 어려움");
    expect(m.lowestRemainingAltM).toBeNull();
    expect(m.remains).toBe(false);
  });
});

describe("sortMountains", () => {
  test("눈 남은 가장 낮은 높이 순, 없으면 맨 아래, 같으면 원래 순서", () => {
    const list = [
      { id: "a", lowestRemainingAltM: null },
      { id: "b", lowestRemainingAltM: 1708 },
      { id: "c", lowestRemainingAltM: 781 },
      { id: "d", lowestRemainingAltM: null },
      { id: "e", lowestRemainingAltM: 1708 },
    ];
    expect(sortMountains(list).map((m) => m.id)).toEqual(["c", "b", "e", "a", "d"]);
  });
});
