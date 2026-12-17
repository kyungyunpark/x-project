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

describe("SnowReportView", () => {
  test("산 8곳이 정렬 순서대로 보이고 판정 문구에 높이가 들어 있다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const cards = screen.getAllByRole("article");

    expect(cards.map((c) => within(c).getByRole("heading", { level: 2 }).textContent)).toEqual([
      "태기산", "치악산", "소백산", "오대산", "설악산", "월출산", "주왕산", "지리산",
    ]);
    expect(within(cards[0]).getByText("1,261m부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움")).toBeInTheDocument();
  });

  test("태기산 845m의 보정 전후 기온과 고도 차이가 보인다", () => {
    render(<SnowReportView report={report} thresholds={THRESHOLDS} />);
    const taegi = screen.getAllByRole("article")[0];

    expect(within(taegi).getByText(/보정 전 -4\.3℃/)).toBeInTheDocument();
    expect(within(taegi).getByText(/고도 차이 -127m/)).toBeInTheDocument();
    expect(within(taegi).getByText(/보정 후 -3\.47℃/)).toBeInTheDocument();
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
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
