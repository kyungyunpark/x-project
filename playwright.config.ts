import { defineConfig, devices } from "@playwright/test";

// A separate port keeps e2e off a running `next dev` on 3000, and snapshot mode
// keeps results independent of today's weather.
const port = 3100;
const baseURL = `http://localhost:${port}`;

// 브라우저가 이미 설치된 환경(예: Claude Code 원격 세션)에서는
// PLAYWRIGHT_CHROMIUM_PATH로 실행 파일을 직접 지정한다.
// 로컬에서는 비워 두고 `bunx playwright install chromium`으로 내려받는다.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./e2e",
  testMatch: /.*\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: executablePath ? { executablePath } : {},
      },
    },
  ],
  webServer: {
    command: `bun run dev --port ${port}`,
    url: baseURL,
    env: {
      WEATHER_SNAPSHOT: "docs/specs/snow-check-first-loop/snapshot-2026-12-17.json",
      WEATHER_NOW: "2026-12-17T11:00",
    },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
