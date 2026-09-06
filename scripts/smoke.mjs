/**
 * 브라우저로 전체 흐름을 한 번 통과시키는 연기 테스트.
 *
 * 서버 액션은 클라이언트에서 fetch로 호출되므로 curl 로는 재현하기 어렵다.
 * 실제 브라우저를 띄워 사람이 하는 것과 같은 순서로 눌러본다.
 *
 * 사용법: node scripts/smoke.mjs [베이스URL]
 */

import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:4310";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`  ${ok ? "통과" : "실패"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

/**
 * 번들된 chromium 이 없는 환경이 흔하다. 시스템에 깔린 Chrome 을 먼저
 * 쓰고, 없을 때만 playwright 가 받아둔 브라우저로 물러선다.
 */
async function launch() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return await chromium.launch();
  }
}

const browser = await launch();
const page = await browser.newPage();

const consoleErrors = [];
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});
page.on("pageerror", (e) => consoleErrors.push(String(e)));

try {
  console.log("\n[1] 랜딩");
  await page.goto(BASE, { waitUntil: "networkidle" });
  check("제목이 뜬다", (await page.title()).includes("교차운세"));
  check(
    "시작 버튼이 있다",
    await page.getByRole("link", { name: "무료로 내 결과 보기" }).isVisible(),
  );

  console.log("\n[2] 입력 폼");
  await page.getByRole("link", { name: "무료로 내 결과 보기" }).click();
  await page.waitForURL("**/birth");
  check("입력 화면으로 이동한다", page.url().endsWith("/birth"));

  console.log("\n[3] 잘못된 입력을 걸러낸다");
  await page.fill('input[name="date"]', "19940230");
  await page.getByRole("button", { name: /네 체계로 보기|계산하는 중/ }).click();
  const err = page.locator("text=생년월일을 숫자 여덟 자리로");
  await err.waitFor({ timeout: 5000 });
  check("달력에 없는 날짜에 오류를 보여준다", await err.isVisible());

  console.log("\n[4] 결과 생성");
  await page.fill('input[name="nickname"]', "지민");
  await page.fill('input[name="date"]', "19940315");
  await page.fill('input[name="time"]', "0720");
  await page.getByRole("button", { name: /네 체계로 보기|계산하는 중/ }).click();
  await page.waitForURL("**/result/**", { timeout: 15000 });

  const resultUrl = page.url();
  check("결과 페이지로 이동한다", /\/result\/[A-Za-z0-9_-]+$/.test(resultUrl));
  check(
    "주소에 생년월일이 들어 있지 않다",
    !resultUrl.includes("1994") && !resultUrl.includes("0315"),
    resultUrl.split("/").pop(),
  );

  const body = await page.locator("body").innerText();
  check("네 체계 요약이 모두 나온다",
    body.includes("일간") && body.includes("요일생") &&
    body.includes("태양") && body.includes("생명수"));
  check("판정 근거가 함께 나온다", /정재|편재|타크사|보리완|생명수/.test(body));
  check("체계 이름이 모두 보인다",
    ["사주", "태국 점성술", "서양 점성술", "수비학"].every((s) => body.includes(s)));

  console.log("\n[5] 궁합 초대");
  await page.getByRole("link", { name: "궁합 보기" }).click();
  await page.waitForURL("**/invite/**", { timeout: 10000 });
  check("초대 화면으로 이동한다", page.url().includes("/invite/"));

  console.log("\n[6] 상대 입력과 궁합 결과");
  await page.fill('input[name="nickname"]', "현우");
  await page.fill('input[name="date"]', "19910823");
  await page.fill('input[name="time"]', "1905");
  await page.getByRole("button", { name: /궁합 보기|계산하는 중/ }).click();
  await page.waitForURL("**/match/**", { timeout: 15000 });
  check("궁합 결과로 이동한다", page.url().includes("/match/"));

  const matchBody = await page.locator("body").innerText();
  check("두 사람 이름이 나온다",
    matchBody.includes("지민") && matchBody.includes("현우"));
  check("궁합 여섯 축이 모두 나온다",
    ["기질 결합", "생활 리듬", "감정 소통", "거리 조율", "돈 가치관", "성장 궤도"]
      .every((s) => matchBody.includes(s)));
  check("같아야 좋은 축과 달라야 좋은 축을 구분해 보여준다",
    matchBody.includes("같아야 좋은 축") && matchBody.includes("달라야 좋은 축"));

  console.log("\n[7] 시간 모름 경로");
  await page.goto(`${BASE}/birth`, { waitUntil: "networkidle" });
  await page.fill('input[name="date"]', "19881201");
  await page.check('input[name="unknownTime"]');
  await page.getByRole("button", { name: /네 체계로 보기|계산하는 중/ }).click();
  await page.waitForURL("**/result/**", { timeout: 15000 });
  const noTimeBody = await page.locator("body").innerText();
  check("시간이 없으면 정밀도가 떨어진다고 밝힌다",
    noTimeBody.includes("태어난 시간을 넣지 않아"));
  check("발언하지 않는 체계를 밝힌다",
    noTimeBody.includes("개 체계만 말합니다"));

  console.log("\n[8] 콘솔 오류");
  check("브라우저 콘솔에 오류가 없다", consoleErrors.length === 0,
    consoleErrors.slice(0, 2).join(" | "));
} catch (e) {
  check("흐름이 끝까지 진행된다", false, String(e).split("\n")[0]);
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} 통과`);
process.exit(failed.length === 0 ? 0 : 1);
