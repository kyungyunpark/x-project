// Post-release check: open the production URL once from a domestic (Korean) carrier
// network without signing in, and print PASS or FAIL against the spec's criterion.
// Run on a device connected to that network: node check-domestic-access.mjs
const URL_ = "https://x-project-rho.vercel.app/";
const TITLE = "눈은 몇 미터부터";
const MARKERS = ['aria-label="눈 남은 후보"', "오늘 눈이 남아 있는 후보가 없습니다."];

const reasons = [];
let res;
try {
  res = await fetch(URL_, { redirect: "follow", signal: AbortSignal.timeout(20_000) });
} catch (error) {
  console.log(`FAIL: request did not complete (${error.message})`);
  process.exit(1);
}
const html = await res.text();
const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "(none)";

console.log(`time: ${new Date().toISOString()}`);
console.log(`status: ${res.status}`);
console.log(`final url: ${res.url}`);
console.log(`title: ${title}`);

if (res.status !== 200) reasons.push(`status ${res.status}, expected 200`);
if (new URL(res.url).host !== new URL(URL_).host) reasons.push(`redirected to ${res.url} (login or other host)`);
if (title !== TITLE) reasons.push(`title "${title}", expected "${TITLE}"`);
if (!MARKERS.some((m) => html.includes(m))) reasons.push("neither the summary strip nor the empty-state message is in the page");

if (reasons.length) {
  console.log(`FAIL: ${reasons.join("; ")}`);
  process.exit(1);
}
console.log("PASS: production page opened without sign-in and shows the reworked screen");
