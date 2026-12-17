import { expect, test } from "@playwright/test";

// The e2e web server runs in snapshot mode (see playwright.config.ts), so these
// expectations come from docs/specs/snow-check-first-loop/spots.md and stay stable.

test("산 후보 목록이 스냅숏 기준 순서와 높이가 들어간 판정으로 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("눈은 몇 미터부터");
  await expect(page.getByText("적설 기준 시각 2026-12-17 11:00 (한국 시간)", { exact: false })).toBeVisible();

  const titles = page.getByRole("article").getByRole("heading", { level: 2 });
  await expect(titles).toHaveText(["태기산", "치악산", "소백산", "오대산", "설악산", "월출산", "주왕산", "지리산"]);

  const taegi = page.getByRole("article").first();
  await expect(taegi.getByText("1,261m부터 눈 남아 있음, 그 아래는 남아 있다고 보기 어려움")).toBeVisible();
  await expect(taegi.getByText(/보정 전 -4\.3℃.*고도 차이 -127m.*보정 후 -3\.47℃.*못 미침/)).toBeVisible();
});

test("남아 있다고 보기 어려운 후보에서 같은 화면의 눈 남은 후보로 이동한다", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    (window as unknown as { __sameDoc: boolean }).__sameDoc = true;
  });

  const jiri = page.getByRole("article").last();
  await jiri.getByRole("link", { name: /눈 남은 후보로 이동: 태기산/ }).click();

  await expect(page).toHaveURL(/#mountain-1261$/);
  await expect(page.getByRole("article").first()).toBeInViewport();
  expect(await page.evaluate(() => (window as unknown as { __sameDoc?: boolean }).__sameDoc)).toBe(true);
});

test("예보 값이라는 표시, 모델 이름, 격자 값 표시, 임계값이 보이고 '녹았다'는 표현이 없다", async ({ page }) => {
  await page.goto("/");
  const basis = page.locator("header").getByRole("alert");

  await expect(basis).toContainText("ICON의 예보 값이며 실측이 아닙니다");
  await expect(basis).toContainText("주변 지역 격자 값");
  await expect(basis).toContainText("0.05 m 이상");
  await expect(basis).toContainText("-4℃ 이하");
  await expect(basis).toContainText("35 km/h 이상");
  await expect(page.locator("body")).not.toContainText("녹았");
});
