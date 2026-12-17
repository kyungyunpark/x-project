import { readFileSync } from "node:fs";
import path from "node:path";

import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SnowBasis, SnowReportView } from "@/components/snow/snow-report-view";
import { buildReport } from "@/lib/snow/forecast";
import { THRESHOLDS } from "@/lib/snow/spots";

const snapshot = JSON.parse(
  readFileSync(
    path.join(process.cwd(), "docs/specs/snow-check-first-loop/snapshot-2026-12-17.json"),
    "utf8",
  ),
);
const report = buildReport(snapshot, "2026-12-17T11:00", THRESHOLDS);
// One condition item of a height: its dt label and the dd with value, badge, and detail line.
const condition = (scope: HTMLElement, label: string) => within(scope).getByText(label, { selector: "dt" }).parentElement!;

describe("SnowReportView", () => {
  test("산 8곳이 정렬 순서대로 보이고 판정 문구에 높이가 들어 있다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const cards = screen.getAllByRole("article");

    expect(cards.map((c) => within(c).getByRole("heading", { level: 2 }).textContent)).toEqual([
      "태기산", "치악산", "소백산", "오대산", "설악산", "월출산", "주왕산", "지리산",
    ]);
    expect(within(cards[0]).getByText("1,261m부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움")).toBeInTheDocument();
  });

  test("태기산 845m의 최저기온 항목은 보정 후 값, 못 미침 배지, 보정 전 값·고도 차이·기준 순으로 보인다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const low = screen.getByRole("region", { name: "태기산 · 845m" });
    const temp = condition(low, "② 그 높이의 최저기온");

    expect(within(temp).getByText("-3.47℃")).toBeInTheDocument();
    expect(within(temp).getByText("못 미침")).toBeInTheDocument();
    expect(within(temp).getByText(/보정 전 -4\.3℃ \(972m 기준\)/)).toBeInTheDocument();
    expect(within(temp).getByText(/고도 차이 -127m/)).toBeInTheDocument();
    expect(temp.textContent).toMatch(/보정 후.*-3\.47℃.*못 미침.*보정 전 -4\.3℃.*고도 차이 -127m.*기준 -4℃ 이하/);
  });

  test("적설 항목도 같은 모양으로 값, 충족 배지, 기준 순으로 보인다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const low = screen.getByRole("region", { name: "태기산 · 845m" });
    const snow = condition(low, "① 격자 적설량");

    expect(snow.textContent).toMatch(/0\.41 m.*충족.*주변 지역 값.*기준 0\.05 m 이상/);
  });

  test("눈 남은 후보 스트립이 카드 순서대로 눈 남은 가장 낮은 높이를 붙여 각 카드로 이어진다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const strip = screen.getByRole("navigation", { name: "눈 남은 후보" });
    const chips = within(strip).getAllByRole("link");

    expect(within(strip).getByText(/눈 남은 후보 5곳/)).toBeInTheDocument();
    expect(chips.map((c) => c.textContent)).toEqual([
      "태기산 1,261m", "치악산 1,288m", "소백산 1,440m", "오대산 1,565m", "설악산 1,708m",
    ]);
    const ids = screen.getAllByRole("article").slice(0, 5).map((a) => `#${a.id}`);
    expect(chips.map((c) => c.getAttribute("href"))).toEqual(ids);
  });

  test("최저기온 기준을 -3℃로 바꾸면 스트립 칩도 카드와 같은 새 순서와 높이로 바뀐다", () => {
    const warm = { ...THRESHOLDS, minTempC: -3 };
    render(<SnowReportView report={buildReport(snapshot, "2026-12-17T11:00", warm)} thresholds={warm} />);
    const chips = within(screen.getByRole("navigation", { name: "눈 남은 후보" })).getAllByRole("link");

    expect(chips.map((c) => c.textContent)).toEqual([
      "설악산 781m", "태기산 845m", "치악산 1,288m", "소백산 1,440m", "오대산 1,565m",
    ]);
    expect(screen.getAllByRole("article").slice(0, 5).map((a) => within(a).getByRole("heading", { level: 2 }).textContent))
      .toEqual(["설악산", "태기산", "치악산", "소백산", "오대산"]);
  });

  test("남아 있다고 보기 어려운 후보에는 맨 위 눈 남은 후보로 가는 같은 화면 링크가 있다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const jiri = screen.getAllByRole("article").at(-1)!;
    const link = within(jiri).getByRole("link", { name: /태기산/ });
    const target = screen.getAllByRole("article")[0];

    expect(link.getAttribute("href")).toBe(`#${target.id}`);
  });

  test("기준 시각, 격자 값 표시, 모델 이름, 예보 문구, 임계값이 보인다", () => {
    render(
      <>
        <SnowBasis thresholds={THRESHOLDS} />
        <SnowReportView report={report} thresholds={THRESHOLDS} />
      </>,
    );

    expect(screen.getByText(/2026-12-17 11:00/)).toBeInTheDocument();
    const basis = within(screen.getByRole("alert"));
    expect(basis.getByText(/주변 지역 격자 값/)).toBeInTheDocument();
    expect(basis.getByText(/ICON/)).toBeInTheDocument();
    expect(basis.getByText(/실측이 아닙니다/)).toBeInTheDocument();
    expect(basis.getByText(/0\.05 m 이상/)).toBeInTheDocument();
    expect(basis.getByText(/-4℃ 이하/)).toBeInTheDocument();
    expect(basis.getByText(/35 km\/h 이상/)).toBeInTheDocument();
    expect(basis.getByText(/그 지역 격자의 적설량으로 눈이 왔는지를 보고, 그 높이의 기온으로 눈이 남아 있는지를 가릅니다/)).toBeInTheDocument();
    expect(screen.getByRole("alert").querySelectorAll("p")).toHaveLength(2);
  });

  test("강풍 단서가 기준 이상인 높이에만 붙고, '녹았다'는 표현이 없다", () => {
    const { container } = render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const seorak = screen.getAllByRole("article")[4];

    expect(within(seorak).getAllByText(/강풍/).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/녹았/);
  });

  test("눈 남은 후보가 하나도 없으면 이동 링크 대신 그 사실을 알린다", () => {
    const none = buildReport(snapshot, "2026-12-17T11:00", { ...THRESHOLDS, minTempC: -50 });
    render(<SnowReportView report={none} thresholds={{ ...THRESHOLDS, minTempC: -50 }} />);

    expect(screen.getByText("오늘 눈이 남아 있는 후보가 없습니다.")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "눈 남은 후보" })).not.toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
