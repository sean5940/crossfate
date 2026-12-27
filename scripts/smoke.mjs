/**
 * 브라우저로 전체 흐름을 한 번 통과시키는 연기 테스트.
 *
 * 서버 액션은 클라이언트에서 fetch로 호출되므로 curl 로는 재현하기 어렵다.
 * 실제 브라우저를 띄워 사람이 하는 것과 같은 순서로 눌러본다.
 *
 * 사용법: node scripts/smoke.mjs [베이스URL] [--age-gate-en off|1~19]
 * --age-gate-en 은 서버에 둔 영어판 기준 나이(AGE_GATE_EN)다. 빼면 기본값 13 으로 보고 영어판 나이 거절 단계를 돈다.
 * off 나 13 미만이면 그 단계를 SKIP 한다. 영어판이 꺼진 서버(/en/birth 가 404)도 SKIP 이다.
 * 결제창 방식(포트원) 화면이면 결제창을 여는 단계만 SKIP 으로 나오고 합계에 건너뜀 개수가 붙는다.
 * 결제 버튼 앞까지 보이는 가격·고지·입력 칸 검사는 두 방식 모두에서 돈다.
 *
 * 표지 토큰은 환경 변수로만 받는다(인자로 받으면 셸 기록에 남는다). 토큰이 있으면 이 실행이 만든 결과에
 * 표지를 붙이고 끝에서 표지 확인 경로에 물어 실행 요약 한 줄을 마지막에 낸다. 토큰이 없으면 로컬 개발 주소만 돌린다.
 */

import { randomBytes } from "node:crypto";
import { chromium } from "playwright";
// 화면 문장 기대값은 문구 사전에서 읽는다. 문구를 고쳐도 이 파일의 글자를 따로 맞추지 않아도 된다.
import koUi from "../apps/web/i18n/ko/ui.json" with { type: "json" };
import resultLayout from "../apps/web/i18n/result-layout.json" with { type: "json" };
import koDomains from "../packages/narrate/src/locales/ko/domains.json" with { type: "json" };
import {
  TEST_COUNTRY_HEADER,
  buildControlTargets,
  buildEuUkTargets,
  buildInjectedPayingTarget,
  checkEnFirstScreen,
  compareRedirects,
  countPayElements,
  detectPaymentMode,
  formatSkipLine,
  guardSmokeTarget,
  isSameOrigin,
  landingSkipHeaders,
  newSmokeContext,
  newSmokeRunId,
  paidStepPlan,
  parseSmokeArgs,
  resultIdFromUrl,
  runGuardedSmoke,
  skipResult,
  smokeMarkerHeaders,
  stripSmokeHeadersForOrigin,
  summarizeResults,
  tallyEuUkObservations,
  underAgeProbeBirthDate,
  underAgeProbeMinAge,
} from "./smoke-lib.mjs";

// 영어판 모드(`--` 플래그가 있을 때만). 아래 기존 흐름은 이 분기를 지나쳐 그대로 돈다.
// 이 분기가 모듈 위쪽에서 돌아, 아래 기존 흐름의 const(BASE·results 등)는 아직 만들어지기 전이라 쓰지 않는다.
const GLOBAL_CONCURRENCY = 8;
const GLOBAL_TIMEOUT_MS = 10_000;

async function fetchGlobal(base, path, extraHeaders) {
  // 착지 제외 헤더를 먼저 깔고 호출한 쪽 헤더를 그 위에 얹는다.
  const headers = { ...landingSkipHeaders(), ...extraHeaders };
  try {
    const res = await fetch(`${base}${path}`, {
      headers: { ...smokeMarkerHeaders(markerToken, smokeRunId), ...headers },
      redirect: "manual",
      signal: AbortSignal.timeout(GLOBAL_TIMEOUT_MS),
    });
    return { status: res.status, location: res.headers.get("location"), html: await res.text() };
  } catch {
    return { status: null, location: null, html: "" };
  }
}

/**
 * 표지 헤더를 싣는 브라우저 문맥을 만든다. 이 실행의 페이지는 모두 이 문맥에서 연다.
 * extra 는 문맥 헤더에 더할 헤더다(예: accept-language).
 * extraHTTPHeaders 는 그 문맥의 모든 요청에 붙어 글꼴·분석·결제 SDK 같은 외부 origin 요청에도 실린다.
 * 그래서 토큰이 있으면 요청마다 origin 을 견주어, 대상 주소와 다른 origin 으로 가는 요청에서는 표지 헤더 둘과 착지 제외 헤더를 뺀다.
 */
async function newMarkedContext(browser, base, extra = {}) {
  const context = await newSmokeContext(browser, { ...smokeMarkerHeaders(markerToken, smokeRunId), ...extra });
  if (markerToken) {
    await context.route("**/*", (route) => {
      const request = route.request();
      if (isSameOrigin(request.url(), base)) return route.continue();
      return route.continue({ headers: stripSmokeHeadersForOrigin(request.url(), base, request.headers()) });
    });
  }
  return context;
}

async function mapLimited(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next;
      next += 1;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

/**
 * --result-id·--match-id 를 뺐을 때 브라우저로 결과 하나와 궁합 하나를 만든다.
 * 기존 흐름([4]~[6])의 최소 복제다. 쓰기 요청을 보내므로 검증 배포의 임시 DB 에서만 쓴다.
 */
async function createGlobalFixtures(base) {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
  } catch {
    browser = await chromium.launch();
  }
  try {
    // 스위치를 켠 빌드는 로케일 없는 주소를 Accept-Language 로 옮긴다. 아래 한국어 라벨을 누르려면 한국어로 연다.
    const context = await newMarkedContext(browser, base, { "accept-language": "ko-KR" });
    const page = await context.newPage();
    await page.goto(`${base}/birth`, { waitUntil: "networkidle" });
    await page.fill('input[name="nickname"]', "지민");
    await page.fill('input[name="date"]', "19940315");
    await page.fill('input[name="time"]', "0720");
    await page.locator('label:has-text("여성")').click();
    await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
    await page.waitForURL("**/result/**", { timeout: 15000 });
    const resultId = page.url().split("?")[0].split("#")[0].split("/").pop();
    await page.getByRole("link", { name: "궁합 보러 가기" }).click();
    await page.waitForURL("**/invite/**", { timeout: 10000 });
    await page.fill('input[name="nickname"]', "현우");
    await page.fill('input[name="date"]', "19910823");
    await page.fill('input[name="time"]', "1905");
    await page.getByRole("button", { name: /궁합 보기|계산하는 중/ }).click();
    await page.waitForURL("**/match/**", { timeout: 15000 });
    const matchId = page.url().split("?")[0].split("#")[0].split("/").pop();
    return { resultId, matchId };
  } finally {
    await browser.close();
  }
}

async function runGlobalMode(args) {
  const base = args.base.replace(/\/$/, "");
  const report = (ok, name, detail = "") => {
    console.log(`  ${ok ? "통과" : "실패"}  ${name}${detail ? ` — ${detail}` : ""}`);
    return ok ? 0 : 1;
  };

  if (args.mode === "locale-redirect") {
    const ask = (lang) => fetchGlobal(base, args.path, { "accept-language": lang });
    const a = await ask("ko-KR");
    const b = await ask("en-US");
    const verdict = compareRedirects(a, b);
    return report(verdict.ok, `${args.path} 이동이 Accept-Language 마다 다르다`, verdict.ok ? `${a.location} / ${b.location}` : verdict.reason);
  }

  if (args.mode === "en-first-screen") {
    const res = await fetchGlobal(base, "/en", { "accept-language": "en-US" });
    const verdict = checkEnFirstScreen(res);
    return report(verdict.ok, "/en 첫 화면이 200 이고 html lang=\"en\" 이다", verdict.ok ? "" : verdict.reason);
  }

  // --eu-uk: 브라우저 없이 서버가 그린 HTML 만 읽는다.
  const ids =
    args.resultId && args.matchId ? { resultId: args.resultId, matchId: args.matchId } : await createGlobalFixtures(base);
  const targets = [
    ...buildEuUkTargets(ids),
    ...buildControlTargets(ids),
    ...(args.injectPayingPage ? [buildInjectedPayingTarget(ids)] : []),
  ];
  const observations = await mapLimited(targets, GLOBAL_CONCURRENCY, async (t) => {
    const res = await fetchGlobal(base, t.path, { [TEST_COUNTRY_HEADER]: t.country, "accept-language": t.locale });
    return { ...t, status: res.status, payElements: countPayElements(res.html) };
  });
  const tally = tallyEuUkObservations(observations);
  for (const o of observations) {
    if (o.kind === "eu_uk" && (o.status !== 200 || o.payElements > 0)) {
      report(false, `${o.country} ${o.locale} ${o.page}`, `상태 ${o.status} 결제 요소 ${o.payElements}`);
    }
    if (o.kind === "control" && (o.status !== 200 || o.payElements < 1)) {
      report(false, `대조 ${o.country} ${o.locale} ${o.page}`, `상태 ${o.status} 결제 요소 ${o.payElements}`);
    }
  }
  // 끝 두 줄은 이 값 둘이어야 하므로 다른 글을 뒤에 붙이지 않는다.
  for (const line of tally.tail) console.log(line);
  return tally.exitCode;
}

const globalArgs = parseSmokeArgs(process.argv);
if (globalArgs.error) {
  console.error(globalArgs.error);
  process.exit(2);
}

// 토큰 없이 로컬 개발 주소가 아닌 곳을 대상으로 하면 어떤 요청도 보내기 전에 여기서 멈춘다.
const markerToken = process.env.SMOKE_MARKER_TOKEN || null;
const targetGuard = guardSmokeTarget({ baseUrl: globalArgs.base, token: markerToken });
if (!targetGuard.ok) {
  console.error(targetGuard.line);
  process.exit(targetGuard.exitCode);
}
const smokeRunId = newSmokeRunId(new Date(), randomBytes(3).toString("hex"));

if (globalArgs.mode !== "legacy") {
  process.exit(await runGlobalMode(globalArgs));
}

const BASE = globalArgs.base;

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`  ${ok ? "통과" : "실패"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

// 이 실행이 만든 결과의 아이디를 받는 기록기다. runGuardedSmoke 가 legacyFlow 를 부를 때 넘긴 것을 둔다.
// 지우는 단계의 결과도 남기고, 가드가 끝에서 표지 확인 경로에 한꺼번에 묻는다.
let smokeRecorder = null;

function noteResult(url) {
  const id = resultIdFromUrl(url);
  if (id !== null) smokeRecorder.addResultId(id);
}

/**
 * 궁합 화면의 「<이름>의 결과」 링크 둘에서 결과 아이디를 모은다. 상대 결과의 아이디는 궁합이 만들어진 뒤에야 생겨
 * 초대 화면 주소에도 궁합 화면 주소에도 없다. 링크가 두 사람의 결과를 가리키지 않으면 상대 결과를 모으지 못한 것이고
 * 그 결과는 끝 확인에서 빠진다. 통과로 남지 않게 실패 기록을 남기고 표준 오류에도 한 줄 쓴다.
 */
async function noteMatchResults(page) {
  const links = page.locator('main a[href*="/result/"]');
  await links.first().waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
  const ids = (await links.evaluateAll((els) => els.map((e) => e.href))).map(resultIdFromUrl).filter((id) => id !== null);
  ids.forEach((id) => smokeRecorder.addResultId(id));
  const collected = new Set(ids).size;
  check("궁합 화면에서 두 사람의 결과 아이디를 모은다", collected >= 2, `${collected}개`);
  if (collected < 2) {
    console.error("smoke_marker_result_ids_missing 궁합 화면에서 상대 결과 아이디를 모으지 못했습니다. 그 결과는 끝 확인에 들지 않습니다");
  }
}

/**
 * 돌릴 수 없어 건너뛴 단계를 남긴다. 건너뛴 항목은 실패로 세지 않는다.
 */
function skip(name, detail) {
  results.push(skipResult(name, detail));
  console.log(formatSkipLine(name, detail));
}

/**
 * 지금 화면의 결제 방식을 알아본다. 알아볼 수 없으면 실패를 남긴다.
 * 결제 버튼 앞의 검사는 방식과 상관없이 돌고 결제창을 여는 단계만 shouldOpenCheckout 이 가른다.
 */
async function readPaymentMode(page, label) {
  const mode = detectPaymentMode(await page.locator("main").innerHTML());
  if (paidStepPlan(mode).record === "fail") {
    check(`${label}: 결제 화면 방식을 알아본다`, false, "개발용 화면인지 결제창 방식 화면인지 알 수 없음");
  }
  return mode;
}

/**
 * 결제 버튼 바로 앞이 결제 방식에 맞게 나오는지 본다. 값을 넣거나 버튼을 누르지 않는다.
 * 개발용 화면은 결제 수단이 없다는 것을 밝혀야 하고 결제창 방식 화면은
 * 결제창에 넘길 구매자 이름·휴대폰 번호·이메일 칸과 결제 버튼을 보여야 한다.
 * 방식을 알아보지 못한 화면은 readPaymentMode 가 이미 실패를 남겼으니 넘어간다.
 */
async function checkCheckoutArea(page, label, mode) {
  const main = page.locator("main");
  if (mode === "dev") {
    check(`${label}: 결제 수단이 없다는 것을 밝힌다`,
      (await main.innerText()).includes(koUi.purchase.devNotice));
  }
  if (mode === "portone") {
    const visible = [];
    for (const id of ["payer-name", "payer-phone", "payer-email"]) {
      visible.push(await main.locator(`#${id}`).isVisible());
    }
    visible.push(await main.getByRole("button", { name: "결제하기", exact: true }).isVisible());
    // 실패하면 이름·휴대폰·이메일·버튼 순으로 보였는지 적는다.
    const ok = visible.every(Boolean);
    check(`${label}: 구매자 이름·휴대폰 번호·이메일 칸과 결제 버튼이 보인다`,
      ok, ok ? "" : visible.join(" "));
  }
}

/**
 * 결제창을 여는 단계를 돌릴지 정한다. 결제창 방식 화면이면 그 단계만 건너뛴 사실을 남긴다.
 */
function shouldOpenCheckout(mode, label) {
  const plan = paidStepPlan(mode);
  if (plan.record === "skip") {
    skip(label, "결제창을 열어야 하는 단계라 건너뜀 (포트원 설정이 일부 빠진 배포도 같은 화면이니 설정은 따로 확인)");
  }
  return plan.run;
}

/**
 * 결과·궁합 화면은 결제 구획 대신 안내 카드(ADR-0029)를 그리고, 결제는 카드 버튼이 여는 결제 화면
 * (`/result/<id>/checkout`·`/match/<id>/checkout`)에서 한다. 아래는 그 Key 다. 03 은 결과 화면, 07 은 잠긴 궁합 화면이다.
 */
const GUIDE_CARD = {
  result: '[data-ux-key="ux.epic_20261104.03.guide_card"]',
  match: '[data-ux-key="ux.epic_20261104.07.guide_card"]',
};
const GUIDE_BUTTON = {
  result: '[data-ux-key="ux.epic_20261104.03.guide_button"]',
  match: '[data-ux-key="ux.epic_20261104.07.guide_button"]',
};

/** 안내 카드 버튼을 눌러 그 상품의 결제 화면으로 간다. 카드 버튼이 하나가 아니면 실패를 남기고 누르지 않는다. */
async function openCheckoutFromGuideCard(page, screen, label) {
  const button = page.locator(GUIDE_BUTTON[screen]);
  // 화면이 막 그려진 직후에는 isVisible 이 거짓으로 떨어질 때가 있다. 보일 때까지 잠깐 기다린 뒤 센다.
  await button.first().waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
  const count = await button.count();
  check(`${label}: 안내 카드 버튼이 하나 보인다`, count === 1 && (await button.isVisible()), `${count}개`);
  if (count !== 1) return;
  await button.click();
  await page.waitForURL("**/checkout", { timeout: 10000 });
  await settled(page);
  check(`${label}: 안내 카드 버튼이 결제 화면으로 간다`, page.url().endsWith("/checkout"), page.url().replace(BASE, ""));
}

/** 화면에서 Key 요소들이 문서 순서대로 늘어서 있는지 본다. 없는 Key 가 있으면 그 이름을 적는다. */
async function checkKeyOrder(page, name, keys) {
  const verdict = await page.evaluate((list) => {
    const els = list.map((k) => document.querySelector(`[data-ux-key="${k}"]`));
    const missing = list.filter((_, i) => els[i] === null);
    let ordered = missing.length === 0;
    for (let i = 1; ordered && i < els.length; i++) {
      if (!(els[i - 1].compareDocumentPosition(els[i]) & Node.DOCUMENT_POSITION_FOLLOWING)) ordered = false;
    }
    return { missing, ordered };
  }, keys);
  check(name, verdict.ordered, verdict.missing.length > 0 ? `없는 Key ${verdict.missing.join(", ")}` : "");
}

/**
 * 결과·궁합 페이지는 계산하는 동안 로딩 화면(loading.tsx)을 먼저 띄운다.
 * 주소가 바뀐 직후에는 아직 로딩 화면이 떠 있으므로, 본문을 읽기 전에 그것이
 * 사라지기를 기다린다. 로딩 화면이 없으면 곧바로 넘어간다.
 */
async function settled(page) {
  await page
    .locator('[role="status"][aria-busy="true"]')
    .waitFor({ state: "detached", timeout: 15000 });
}

/**
 * 결과 페이지의 접힌 구획을 제목 버튼으로 모두 연다. 본문은 접혀도 DOM 에 남지만
 * `hidden` 이라 innerText 에 잡히지 않는다. 구획 안에 남은 details 도 함께 연다.
 */
const SECTION_TOGGLE = '[data-ux-key="ux.result_expectation_gap.02.section_toggle"]';
async function openResultSections(page) {
  const toggles = page.locator(SECTION_TOGGLE);
  // 결과 화면은 "결과를 불러오고 있어요" 화면 뒤에 그려진다. 구획 제목이 나올 때까지 기다린다.
  await toggles.first().waitFor({ state: "visible", timeout: 15000 });
  const count = await toggles.count();
  for (let i = 0; i < count; i++) {
    if ((await toggles.nth(i).getAttribute("aria-expanded")) === "true") continue;
    await toggles.nth(i).click();
    await page.waitForFunction(
      ([selector, index]) =>
        document.querySelectorAll(selector)[index]?.getAttribute("aria-expanded") === "true",
      [SECTION_TOGGLE, i],
      { timeout: 5000 },
    );
  }
  await page.evaluate(() => {
    document.querySelectorAll("details").forEach((d) => { d.open = true; });
  });
}

/**
 * 제목이 title 인 결과 구획의 본문 글을 돌려준다. 그 제목의 구획이 없으면 null 이다.
 * 제목 버튼의 aria-controls 가 가리키는 본문만 읽어 다른 구획 글과 섞이지 않게 한다.
 */
async function sectionBodyText(page, title) {
  const toggle = page.locator(SECTION_TOGGLE).filter({ hasText: title }).first();
  if ((await toggle.count()) === 0) return null;
  const bodyId = await toggle.getAttribute("aria-controls");
  if (!bodyId) return null;
  const panel = page.locator(`[id="${bodyId}"]`);
  return (await panel.count()) === 0 ? null : panel.innerText();
}

/**
 * footer 에 사업자등록번호가 있고, 공정위 조회 링크는 통신판매업 신고번호가
 * 있을 때만 나온다. 공정위 페이지는 신고한 사업자만 싣기 때문이다.
 */
async function footerBusinessOk(page) {
  const text = await page.locator("footer").innerText();
  const hasLink =
    (await page.locator('footer a[href*="ftc.go.kr/bizCommPop.do?wrkr_no=8153501854"]').count()) > 0;
  return text.includes("815-35-01854") && hasLink === text.includes("통신판매업 신고번호");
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

/**
 * 기존 모드 흐름 전체다. runGuardedSmoke 의 body 로 넘긴다(ADR-0038 2.2).
 * 브라우저를 띄우고 단계를 돈 뒤 finally 에서 브라우저를 닫고 합계 줄을 낸 다음 summarizeResults 의 종료 코드를 돌려준다.
 * 이 안에서는 프로세스를 끝내지 않는다. 띄우기·문맥 만들기에서 던지면 가드가 그대로 받아 중단 요약을 낸다.
 */
async function legacyFlow(recorder) {
  smokeRecorder = recorder;
  const browser = await launch();
  try {
    const context = await newMarkedContext(browser, BASE);
    const page = await context.newPage();

    const consoleErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    // 콘솔에는 "리소스 404" 만 찍혀 어느 주소인지 알 수 없다. 주소를 따로 모은다.
    const badResponses = [];
    page.on("response", (r) => {
      if (r.status() < 400) return;
      const from = (page.url() || "").replace(BASE, "");
      badResponses.push(`${r.status()} ${r.url().replace(BASE, "")} (화면 ${from})`);
    });

    await legacySteps({ browser, page, consoleErrors, badResponses });
  } finally {
    await browser.close();
  }

  const summary = summarizeResults(results);
  console.log(`\n${summary.line}`);
  return summary.exitCode;
}

/**
 * 기존 모드의 단계 [1]~[9] 다. 단계 안에서 던지면 「흐름이 끝까지 진행된다」 실패로 기록하고 끝낸다.
 * 이 함수로 옮기면서 본문 들여쓰기는 바꾸지 않았다(단계 본문 diff 를 줄이려는 것이다).
 */
async function legacySteps({ browser, page, consoleErrors, badResponses }) {
try {
  console.log("\n[1] 랜딩");
  await page.goto(BASE, { waitUntil: "networkidle" });
  // footer는 레이아웃 공통이라 화면마다 새로 그리지 않지만 실제로 나오는지는
  // 대표 화면 세 곳(랜딩·출생지·약관)에서 따로 확인한다.
  check("footer에 사업자등록번호가 나오고 조회 링크는 신고번호가 있을 때만 나온다",
    await footerBusinessOk(page));
  check("제목이 뜬다", (await page.title()).includes("교차운세"));

  const landing = await page.locator("main").innerText();
  // 메인은 기능 카드 대시보드다(epic-20261102). 한국어 카드는 개인 운세·그룹 운세·궁합 셋인데
  // 그룹 카드는 단계 표지 FORTUNE_CALENDAR_PHASES 에 group 이 있을 때만 나온다(HomeDashboard groupOpen).
  // 이 스크립트는 서버의 단계 표지를 모르므로 늘 나오는 두 카드만 요구하고 그룹 카드 유무는 적어 둔다.
  check("기능 카드를 보여준다",
    ["개인 운세", "궁합"].every((s) => landing.includes(s)),
    landing.includes("그룹 운세") ? "그룹 카드 있음" : "그룹 카드 없음(그룹 단계 닫힘)");
  check("네 체계를 소개한다",
    ["사주", "태국 점성술", "서양 점성술", "수비학"]
      .every((s) => landing.includes(s)));
  check("궁합 설명이 있다", landing.includes(koUi.home.matchTitle));
  check("자주 묻는 질문이 있다", landing.includes("자주 묻는 질문"));

  // 문답을 검색엔진이 읽을 수 있게 구조화해 둔다.
  // 색인 표지(SEO_GEO_AEO_INDEXING)가 꺼진 빌드는 JSON-LD 를 하나도 내지 않는다(seo-geo-aeo 배포 A, AC-seo-geo-aeo-024).
  const lds = await page.locator('script[type="application/ld+json"]').allInnerTexts();
  if (lds.length > 0) {
    const faq = lds.map((s) => JSON.parse(s)).find((b) => b["@type"] === "FAQPage");
    check("문답이 구조화 데이터로 실린다",
      faq !== undefined && faq.mainEntity.length >= 5,
      `${faq?.mainEntity?.length ?? 0}개`);
  }

  // 개인 운세 카드가 생년월일 입력으로 가는 시작 링크다.
  const startLink = page.getByRole("link", { name: /개인 운세/ }).first();
  check("시작 링크가 있다", await startLink.isVisible());

  console.log("\n[2] 입력 폼");
  await startLink.click();
  await page.waitForURL("**/birth");
  check("입력 화면으로 이동한다", page.url().endsWith("/birth"));

  console.log("\n[3] 잘못된 입력을 걸러낸다");
  await page.fill('input[name="date"]', "19940230");
  await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
  const err = page.locator(`text=${koUi.errors.badDate}`);
  await err.waitFor({ timeout: 5000 });
  check("달력에 없는 날짜에 오류를 보여준다", await err.isVisible());

  // 영어판은 기준 나이(기본 13)에 못 미치면 결과를 만들지 않는다. 한국어판은 기준 나이가 없다.
  // 아래 한국어 흐름이 이 화면의 입력 칸을 이어 쓰므로 같은 문맥의 새 페이지에서 본다.
  const probeName = "영어판에서 기준 나이에 못 미치면 결과를 만들지 않는다";
  const probeMinAge = underAgeProbeMinAge(globalArgs.ageGateEn);
  if (probeMinAge === null) {
    skip(probeName, `--age-gate-en ${globalArgs.ageGateEn} 이라 만 12세 날짜가 거절되지 않는다`);
  } else {
    const enPage = await context.newPage();
    const enBirth = await enPage.goto(`${BASE}/en/birth`, { waitUntil: "networkidle" });
    if (enBirth?.status() === 404) {
      skip(probeName, "/en/birth 가 404 라 영어판이 꺼진 서버다");
    } else {
      await enPage.fill('input[name="date"]', underAgeProbeBirthDate(new Date()));
      // 머리말·바닥글의 다른 폼 버튼을 누르지 않게 생년월일 폼의 제출 버튼 Key 로 고른다.
      await enPage.locator('[data-ux-key="ux.epic_20261104.02.submit_button"]').click();
      const notice = enPage.locator('[data-ux-key="ux.age_limit_off.01.under_age_notice"]');
      const shown = await notice.waitFor({ timeout: 5000 }).then(() => true, () => false);
      const text = shown ? await notice.innerText() : "";
      check(probeName, shown && text.includes(String(probeMinAge)), shown ? text : "나이 안내가 나오지 않음");
    }
    await enPage.close();
  }

  console.log("\n[4] 결과 생성");
  await page.fill('input[name="nickname"]', "지민");
  await page.fill('input[name="date"]', "19940315");
  await page.fill('input[name="time"]', "0720");
  await page.locator('label:has-text("여성")').click();

  // 계산하는 동안 로딩 화면이 떠야 한다. 로컬에서는 너무 빨리 끝나 놓치므로
  // 이 한 번만 서버 액션 요청을 1.5초 늦춰 화면을 붙잡아 본다.
  const slowSubmit = async (route) => {
    if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  };
  await page.route("**/birth", slowSubmit);
  await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
  const loading = page.locator('[role="status"][aria-busy="true"]');
  await loading.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
  check("제출하면 계산 중 화면이 뜬다", await loading.isVisible(),
    (await loading.isVisible()) ? (await loading.innerText()).split("\n")[0] : "안 보임");
  await page.waitForURL("**/result/**", { timeout: 15000 });
  noteResult(page.url());
  await page.unroute("**/birth", slowSubmit);
  await settled(page);
  check("결과가 뜨면 계산 중 화면이 사라진다", (await loading.count()) === 0);

  const resultUrl = page.url();
  check("결과 페이지로 이동한다", /\/result\/[A-Za-z0-9_-]+$/.test(resultUrl));
  check(
    "주소에 생년월일이 들어 있지 않다",
    !resultUrl.includes("1994") && !resultUrl.includes("0315"),
    resultUrl.split("/").pop(),
  );

  // 표면 문구 검사는 펼치기 전 본문으로 하고, 영역별 내용은 접힌 구획을 연 뒤 본다.
  await page.locator(SECTION_TOGGLE).first().waitFor({ state: "visible", timeout: 15000 });
  const surface = await page.locator("body").innerText();
  await openResultSections(page);
  const body = await page.locator("body").innerText();
  // 첫 문장은 "지민님은 ~이에요. <장면>" 이다. 예전의 "~을 타고났습니다"는
  // 누구에게나 들어맞는 말투라 걷어냈다.
  // 결과 화면은 접힌 구획 목록이다(result-expectation-gap). 구획 제목으로 영역을 본다.
  check("성격 설명이 나온다",
    body.includes("성격 설명") && !body.includes("타고났습니다"));
  check("영역별 운세가 모두 나온다",
    ["재물운", "애정운", "직업운"].every((s) => body.includes(s)));
  check("인생의 흐름이 나온다",
    body.includes(koUi.fortune.lifeTitle) && body.includes("초년"));
  check("행운 요소가 나온다",
    body.includes("행운의 색") && body.includes("행운의 방향") && body.includes("행운의 숫자"));

  // 성별을 밝히면 10년 단위 흐름 구획이 생기고 그 본문에 문장이 있다.
  // 접힌 구획 목록(result-expectation-gap)에서는 구획 본문에 나이 구간 숫자를 쓰지 않는다. 나이 구간은 상세 리포트 목차에만 있다.
  const luckBody = await sectionBodyText(page, koUi.fortune.luckTitle);
  check("성별을 밝히면 대운이 나온다",
    luckBody !== null && luckBody.trim().length > 0,
    luckBody === null ? "구획 없음" : `${luckBody.trim().length}자`);
  check("지금 지나는 구간을 표시한다", body.includes("지금"));

  // 십신이나 체계 이름은 접힘 안에만 있어야 한다. 펼치기 전에는 안 보인다.
  check("전문 용어가 표면에 드러나지 않는다",
    !/정재|편재|정관|편관|식신|상관|타크사|보리완|깔라끼니/.test(surface),
    (surface.match(/정재|편재|정관|편관|식신|상관|타크사|보리완|깔라끼니/) ?? [])[0] ?? "");
  check("체계 이름이 표면에 드러나지 않는다",
    !/수비학|서양 점성술/.test(surface));

  // 결과 화면은 머리 제목 → 유형 → 운세 요약 → 구매 안내 카드 → 접힌 구획 목록 → 다음 행동 순서다(epic-20261104).
  // 결제 구획(#paywall)은 걷혀 결과 화면에는 결제 확인 칸이 없다.
  await checkKeyOrder(page, "결과 화면이 제목, 유형, 운세 요약, 안내 카드, 구획 목록, 다음 행동 순서다", [
    "ux.epic_20261104.03.result_title",
    "ux.result_expectation_gap.01.type_block",
    "ux.result_expectation_gap.01.fortune_summary",
    "ux.epic_20261104.03.guide_card",
    "ux.result_expectation_gap.02.section_list",
    "ux.epic_20261104.03.next_actions",
  ]);
  check("결과 화면에 결제 구획이 없다",
    (await page.locator("#paywall").count()) === 0 && (await page.locator('input[name="consent"]').count()) === 0);

  console.log("\n[5] 궁합 초대");
  await page.getByRole("link", { name: "궁합 보러 가기" }).click();
  await page.waitForURL("**/invite/**", { timeout: 10000 });
  check("초대 화면으로 이동한다", page.url().includes("/invite/"));
  const inviteUrl = page.url();

  console.log("\n[6] 상대 입력과 궁합 결과");
  await page.fill('input[name="nickname"]', "현우");
  await page.fill('input[name="date"]', "19910823");
  await page.fill('input[name="time"]', "1905");
  await page.getByRole("button", { name: /궁합 보기|계산하는 중/ }).click();
  await page.waitForURL("**/match/**", { timeout: 15000 });
  await settled(page);
  await noteMatchResults(page);
  check("궁합 결과로 이동한다", page.url().includes("/match/"));

  // 궁합은 점수부터 유료다. 열기 전에는 점수가 새지 않고, 가격과 담긴 것을
  // 먼저 밝혀야 한다. 두 사람의 유형은 각자의 무료 결과라 보여도 된다.
  const lockedMatch = await page.locator("main").innerText();
  // 총평과 두 사람 머리 눈썹(match.heroEyebrow)은 연 뒤에만 나온다.
  check("열기 전에는 궁합 점수가 보이지 않는다",
    lockedMatch.includes("??") && !/\d{2}\s*점/.test(lockedMatch) &&
      !lockedMatch.includes(koUi.match.heroEyebrow));
  check("궁합 가격과 담긴 것을 먼저 밝힌다",
    lockedMatch.includes("궁합 풀이") && lockedMatch.includes("1,000원"));
  check("열기 전에도 두 사람은 보인다",
    lockedMatch.includes("지민") && lockedMatch.includes("현우"));

  // 잠긴 궁합 화면은 유형 카드 → 잠긴 점수 → 안내 카드 → 보내기 상자 순서다(epic-20261104).
  await checkKeyOrder(page, "잠긴 궁합 화면이 유형 카드, 잠긴 점수, 안내 카드, 보내기 상자 순서다", [
    "ux.epic_20261104.07.type_cards",
    "ux.epic_20261104.07.locked_score",
    "ux.epic_20261104.07.guide_card",
    "ux.epic_20261104.07.share_box",
  ]);
  check("잠긴 궁합 화면에 결제 구획이 없다",
    (await page.locator("#paywall").count()) === 0 && (await page.locator('input[name="consent"]').count()) === 0);

  // 미리보기·결제 고지·결제 칸은 안내 카드 버튼이 여는 결제 화면에 있다.
  const matchUrl = page.url();
  await openCheckoutFromGuideCard(page, "match", "궁합");
  check("궁합 결제 화면이 한 항목을 미리보기로 보여 준다",
    (await page.locator("main").innerText()).includes("미리보기"));

  const matchMode = await readPaymentMode(page, "궁합 열기");
  await checkCheckoutArea(page, "궁합", matchMode);
  if (shouldOpenCheckout(matchMode, "궁합 열기")) {
    // 결제 수단이 없는 동안에는 돈을 받지 않고 연다. 취소·환불 안내 확인 칸을 먼저 체크한다.
    await page.locator('input[name="consent"]').check();
    await page.getByRole("button", { name: /결제하기/ }).click();
    // 산 궁합은 결제 화면이 궁합 화면으로 되돌려 보낸다. 개발 서버 없이 맞춘 기대라 처음 돌릴 때 이 대기를 확인한다.
    await page.waitForURL((u) => !u.pathname.endsWith("/checkout"), { timeout: 15000 });
    await page.getByText(koUi.match.heroEyebrow).waitFor({ timeout: 15000 });

    const matchBody = await page.locator("body").innerText();
    check("두 사람 이름이 나온다",
      matchBody.includes("지민") && matchBody.includes("현우"));
    check("궁합 점수와 등급이 나온다",
      /\d{2}\s*점/.test(matchBody) && /사이/.test(matchBody));
    // 총평은 두 사람이 잘 맞는 데와 맞춰 볼 데를 두 문장으로 말한다. 예전의 "~의 만남입니다"는
    // 모든 궁합에 똑같이 붙어 찍어낸 티가 나서 걷어냈다.
    const summary = (await page.locator("main section").filter({ hasText: koUi.match.heroEyebrow }).first().locator("p").last().innerText()).trim();
    check("총평이 나온다",
      summary.length > 20 && !matchBody.includes("만남입니다"));
    // 유형 이름이 조합식에서 고유 이름으로 바뀌어 낱말로는 찾을 수 없다.
    // 두 사람 카드가 실제로 그려졌는지로 확인한다.
    check("두 사람 각각의 결이 나온다",
      matchBody.includes(koUi.match.heroEyebrow) &&
        (await page.locator("main section a, main section div").filter({ hasText: "지민" }).count()) > 0);
    // 카드 제목은 축 이름("기질 결합") 대신 생활어로 나온다.
    check("궁합 여섯 가지가 모두 나온다",
      ["누가 앞장서는지", "쉬는 날 보내는 법", "속마음 꺼내는 법",
        "연락과 거리", "돈 쓰는 기준", "각자 바쁜 시기"]
        .every((s) => matchBody.includes(s)));
    check("같을수록 좋은 것과 다를수록 좋은 것을 구분해 보여준다",
      matchBody.includes("같을수록 좋은 것") && matchBody.includes("다를수록 좋은 것"));
    check("관계 조언이 나온다", matchBody.includes("오래 가려면"));
    // 무료로 여는 동안에는 생년월일을 다시 넣어 만든 새 궁합도 무료다.
    // 공유 칸에 옛 결제 안내가 아니라 무료 안내가 있어야 한다.
    check("연 궁합에 공유 칸과 무료 안내가 있다",
      matchBody.includes("궁합 결과 공유하기") && matchBody.includes("새 궁합도 무료로 볼 수 있어요") &&
        !matchBody.includes("다시 결제해야 해요") &&
        (await page.getByRole("button", { name: "링크 복사" }).count()) === 1);

    // 궁합에서도 체계 이야기는 접힘 안에만 있어야 한다.
    check("궁합 화면에 체계 이름이 드러나지 않는다",
      !/수비학|서양 점성술|체계 합의|체계 갈림/.test(matchBody));
  }

  // 점수 근거 줄은 연 궁합의 카드 접힘 안에 있다. 접힘을 모두 연 글에서 "C4 -2 대 -1" 같은
  // 축 아이디 대신 "필요한 거리 -2 대 -1" 처럼 항목 이름이 나오는지 본다.
  // 근거 줄이 하나도 안 보이면 접힘이 안 열린 것이라 통과로 치지 않는다.
  // 결제창 방식 화면에서는 위에서 궁합을 열지 못해 근거 카드가 없는 잠긴 화면이 남는다.
  // 그 화면에서 이 검사를 돌리면 화면 결함과 상관없이 늘 "근거 줄이 보이지 않는다" 로 실패하므로 건너뛴다.
  if (shouldOpenCheckout(matchMode, "궁합 근거 펼침")) {
    await page.evaluate(() => {
      document.querySelectorAll("details").forEach((d) => { d.open = true; });
    });
    const matchOpened = await page.locator("body").innerText();
    const evidenceShown = /[가-힣] -?\d 대 -?\d/.test(matchOpened);
    const leakedAxisId = (matchOpened.match(/[A-E][1-4] -?\d.{0,20}/) ?? [])[0] ?? "";
    check("궁합 근거를 펼쳐도 축 아이디가 나오지 않는다",
      evidenceShown && leakedAxisId === "",
      leakedAxisId || (evidenceShown ? "" : "근거 줄이 보이지 않는다"));
  }

  console.log("\n[6-2] 공유 이미지");
  // 공유 이미지는 Satori 가 그리는데, 규칙에 어긋나면(자식이 여럿인 상자에
  // display 가 없다거나 읽지 못하는 그림 형식을 넘기면) 화면은 멀쩡하고
  // 이미지 주소만 500 을 낸다. 링크를 붙여 봐야 드러나므로 여기서 직접 받는다.
  async function shareImage(pageUrl) {
    const html = await (await page.request.get(pageUrl)).text();
    const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (!og) return null;
    const { pathname, search } = new URL(og.replaceAll("&amp;", "&"));
    const res = await page.request.get(`${BASE}${pathname}${search}`);
    return { status: res.status(), type: res.headers()["content-type"], bytes: (await res.body()).length };
  }
  for (const [label, url] of [["결과", resultUrl], ["궁합", matchUrl]]) {
    const img = await shareImage(url);
    check(`${label} 공유 이미지가 그려진다`,
      img?.status === 200 && img.type === "image/png" && img.bytes > 10_000,
      img ? `${img.status} ${img.type} ${Math.round(img.bytes / 1024)}KB` : "og:image 없음");
  }

  console.log("\n[7] 시간 모름 경로");
  await page.goto(`${BASE}/birth`, { waitUntil: "networkidle" });
  await page.fill('input[name="date"]', "19881201");
  await page.check('input[name="unknownTime"]');
  await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
  await page.waitForURL("**/result/**", { timeout: 15000 });
  noteResult(page.url());
  await settled(page);
  await openResultSections(page);
  const noTimeBody = await page.locator("body").innerText();
  // 출생 시각 없음 안내 문구는 UX-result-expectation-gap-01 화면 명세의 글이다.
  check("시간이 없으면 정밀도가 떨어진다고 밝힌다",
    noTimeBody.includes(resultLayout.ko.birthTimeNotice));

  // 성별을 고르지 않은 결과는 10년 단위 흐름 구획을 만들지 않는다(UX-result-expectation-gap-02, Q-35).
  // 본문 글자가 아니라 구획 제목 버튼으로 본다. 만든 브라우저에 보이는 성별 고르기 안내 문장에도 같은 낱말이 든다.
  const noGenderLuckToggles = await page.locator(SECTION_TOGGLE).filter({ hasText: koUi.fortune.luckTitle }).count();
  check("성별을 밝히지 않으면 10년 단위 흐름 구획이 없다",
    noGenderLuckToggles === 0,
    `구획 ${noGenderLuckToggles}개`);
  const noGenderUrl = page.url();

  console.log("\n[7-2] 성별 없는 결과에서 상세 리포트로");
  // 성별 없이 만든 결과도 만든 브라우저에서는 성별을 골라 상세 리포트로 갈 수 있어야 한다.
  await page.goto(noGenderUrl, { waitUntil: "networkidle" });
  await settled(page);
  const pickBox = page.locator("[data-gender-pick]");
  check("성별 없는 결과에서 소유자에게 성별 고르기 구획이 보인다", await pickBox.isVisible());
  const pickText = await pickBox.innerText();
  check("구획에 상품 이름과 가격이 있다",
    pickText.includes("인생 흐름 상세 리포트") && pickText.includes("1,000원"));
  check("성별을 고르기 전에는 결제 확인 칸이 없다",
    (await page.locator('input[name="consent"]').count()) === 0);

  // 390 폭에서 가로로 넘치지 않고 버튼이 누르기 쉬운 크기여야 한다.
  await page.setViewportSize({ width: 390, height: 844 });
  await pickBox.scrollIntoViewIfNeeded();
  check("390 폭에서 가로 넘침이 없다",
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  const pickButtons = await pickBox.locator('button[name="gender"]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { h: r.height, left: r.left, right: r.right };
    }));
  check("390 폭에서 남성·여성 버튼이 폭 안에 들어가고 높이가 44 이상이다",
    pickButtons.length === 2 &&
      pickButtons.every((b) => b.h >= 44 && b.left >= 0 && b.right <= 390),
    JSON.stringify(pickButtons));
  await page.setViewportSize({ width: 1280, height: 720 });

  // 서버 액션 요청에 입력했던 생년월일이 실려 가면 안 된다.
  const pickPosts = [];
  const onPickRequest = (req) => {
    if (req.method() === "POST") pickPosts.push(req.postData() ?? "");
  };
  page.on("request", onPickRequest);
  await pickBox.getByRole("button", { name: "여성" }).click();
  await page.waitForURL((u) => u.href.includes("/result/") && u.href.split("#")[0] !== noGenderUrl,
    { timeout: 15000 });
  noteResult(page.url());
  await settled(page);
  page.off("request", onPickRequest);
  check("성별 선택 요청에 생년월일이 실리지 않는다",
    pickPosts.length > 0 && pickPosts.every((p) => !p.includes("19881201")),
    `${pickPosts.length}건`);

  const pickedBody = await page.locator("main").innerText();
  check("성별을 고르면 다른 결과 주소로 이동한다",
    page.url().split("#")[0] !== noGenderUrl && /\/result\/[A-Za-z0-9_-]+/.test(page.url()));
  // 결제 확인 칸과 미리보기는 결과 화면이 아니라 안내 카드 버튼이 여는 결제 화면에 있다.
  // 성별을 고른 뒤 이동 주소의 #paywall 앵커는 걷힌 요소를 가리켜 "이동 직후 결제 구획이 화면에 보인다" 검사는 옮길 곳이 없어 뺐다.
  check("새 결과에 안내 카드가 하나 있고 결제 확인 칸은 결과 화면에 없다",
    (await page.locator(GUIDE_CARD.result).count()) === 1 && (await page.locator('input[name="consent"]').count()) === 0);
  check("새 결과에는 성별을 넣지 않았다는 문구가 없다", !pickedBody.includes("성별을 넣지 않아서"));
  await openCheckoutFromGuideCard(page, "result", "새 결과");
  check("새 결과의 결제 화면에 결제 확인 칸과 미리보기가 있다",
    (await page.locator('input[name="consent"]').count()) === 1 && (await page.locator("main").innerText()).includes("미리보기"));

  // 쿠키 없는 브라우저에서는 구획이 없고, 성별 있는 결과는 기존처럼 안내 카드가 보인다.
  const outsider = await newMarkedContext(browser, BASE);
  const outsiderPage = await outsider.newPage();
  await outsiderPage.goto(noGenderUrl, { waitUntil: "networkidle" });
  check("링크를 받은 사람에게는 성별 고르기 구획과 버튼이 없다",
    (await outsiderPage.locator("[data-gender-pick]").count()) === 0 &&
      (await outsiderPage.getByRole("button", { name: "여성" }).count()) === 0);
  await outsiderPage.goto(resultUrl, { waitUntil: "networkidle" });
  check("성별 있는 결과는 링크를 받은 사람에게도 안내 카드가 보인다",
    (await outsiderPage.locator(GUIDE_CARD.result).count()) === 1 &&
      (await outsiderPage.locator("main").innerText()).includes("인생 흐름 상세 리포트"));
  await outsider.close();

  // 입력 폼 안내는 개인 결과 폼에만 있다.
  await page.goto(`${BASE}/birth`, { waitUntil: "networkidle" });
  check("입력 폼에 상세 리포트에 성별이 필요하다는 안내가 있다",
    (await page.locator("form").first().innerText()).includes(koUi.birthForm.genderReportNote));
  await page.goto(inviteUrl, { waitUntil: "networkidle" });
  check("궁합 상대 폼에는 그 안내가 없다",
    !(await page.locator("form").first().innerText()).includes(koUi.birthForm.genderReportNote));

  // 발언권과 계산 근거는 접힘 안에 둔다. 신뢰를 위한 정보이지 읽을거리가
  // 아니라서 펼친 사람에게만 보이면 된다.
  // 음력으로 알고 있는 사람이 적지 않다. 넣으면 양력으로 바꿔 계산한다.
  console.log("\n[8] 음력 입력");
  await page.goto(`${BASE}/birth`, { waitUntil: "networkidle" });
  await page.locator('label:has-text("음력")').click();
  check("음력을 고르면 윤달 선택이 나타난다",
    await page.locator('input[name="leapMonth"]').isVisible());

  await page.fill('input[name="date"]', "19940204");
  await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
  await page.waitForURL("**/result/**", { timeout: 15000 });
  noteResult(page.url());
  await settled(page);
  await openResultSections(page);
  const lunarBody = await page.locator("body").innerText();
  // 음력 1994년 2월 4일은 양력 1994년 3월 15일이고, 그날의 일간은 경이다.
  check("음력이 양력으로 바뀌어 계산된다",
    lunarBody.includes("경자") && lunarBody.includes("갑술"),
    (lunarBody.match(/일간 .\(.\)/) ?? [])[0] ?? "");

  console.log("\n[8-2] 체계 해설");
  await page.goto(`${BASE}/system/thai`, { waitUntil: "networkidle" });
  const guide = await page.locator("main").innerText();
  check("해설 페이지가 열린다", guide.includes("태국 점성술이란"));
  check("계산 방법을 설명한다", guide.includes("어떻게 계산하나요"));
  check("보지 못하는 것도 밝힌다", guide.includes("보지 못하는 것"));
  check("요일 자료를 표로 싣는다",
    guide.includes("요일마다 정해진 것들") && guide.includes("수요일(밤)"));

  console.log("\n[8-4] 유료 리포트");
  await page.goto(resultUrl, { waitUntil: "networkidle" });
  // 결과 화면은 안내 카드까지만 보이고 가격·고지·결제 칸은 카드 버튼이 여는 결제 화면에 있다.
  // 결제 버튼 앞까지는 결제창 방식 화면에서도 같은 가격·고지가 보여야 한다.
  // 결제창을 여는 단계(버튼을 누른 뒤)만 방식에 따라 건너뛴다.
  // 옛 결제 구획의 "무료로 이미 보신 것" 나란히 밝히기는 안내 카드·결제 화면 어디에도 옮길 글이 없어 이 검사에서 뺐다.
  const guideText = await page.locator("main").innerText();
  check("무료 결과 뒤에 상세 리포트를 안내한다",
    guideText.includes("인생 흐름 상세 리포트") && guideText.includes("1,000원"));
  await openCheckoutFromGuideCard(page, "result", "유료 리포트");
  const reportMode = await readPaymentMode(page, "유료 리포트");
  const locked = await page.locator("main").innerText();
  // 결제 고지는 시행 시각에 따라 open-to-unlock 판(「없습니다」)과 해요체 판(「없어요」)이 갈린다
  // (apps/web/components/open-step/legal-editions.ts). 두 판에 글자 그대로 남는 구절까지만 본다.
  check("단순 변심 취소·환불 불가를 미리 알린다",
    locked.includes("열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없"));
  check("리포트 일부를 미리보기로 보여 준다",
    locked.includes("미리보기") && locked.includes("이 구간에 할 것"));
  check("미성년자 취소권과 부가세 포함을 밝힌다",
    locked.includes("법정대리인") && locked.includes("부가세 포함"));
  const openButton = page.getByRole("button", { name: /결제하기/ });
  check("확인 칸을 체크하기 전에는 열 수 없다", await openButton.isDisabled());
  await page.locator('input[name="consent"]').check();
  check("확인 칸을 체크하면 열 수 있다", await openButton.isEnabled());
  // 결제 수단이 없는 동안 그 사실을 숨기지 않는다. 결제창 방식이면 구매자 정보 칸을 본다.
  await checkCheckoutArea(page, "유료 리포트", reportMode);

  if (shouldOpenCheckout(reportMode, "유료 리포트 열기")) {
    // 여는 순간 서버가 상세를 계산한다. 이때도 계산 중 화면이 떠야 한다.
    // 로컬에서는 너무 빨리 끝나 놓치므로 이 한 번만 요청을 1.5초 늦춘다.
    const slowUnlock = async (route) => {
      if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    };
    await page.route("**/result/**", slowUnlock);
    await page.getByRole("button", { name: /결제하기/ }).click();
    const unlocking = page.locator('[role="status"][aria-busy="true"]');
    await unlocking.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    check("리포트를 여는 동안 계산 중 화면이 뜬다", await unlocking.isVisible(),
      (await unlocking.isVisible()) ? (await unlocking.innerText()).split("\n")[0] : "안 보임");
    // 산 결과는 결제 화면이 결과 화면으로 되돌려 보낸다. 개발 서버 없이 맞춘 기대라 처음 돌릴 때 이 대기를 확인한다.
    await page.waitForURL((u) => !u.pathname.endsWith("/checkout"), { timeout: 15000 });
    await settled(page);
    await page.unroute("**/result/**", slowUnlock);
    await page.waitForTimeout(1000);
    const unlockedReport = await page.locator("main").innerText();
    check("열면 구간별 상세가 나온다",
      unlockedReport.includes(koUi.premium.luckTitle) &&
        unlockedReport.includes("이 구간에 할 것"));
    check("돈을 받지 않았음을 리포트에도 남긴다",
      unlockedReport.includes(koUi.premium.unsettled));
  }

  console.log("\n[8-5] 약관과 정책");
  for (const [slug, title] of [
    ["terms", "이용약관"],
    ["privacy", "개인정보처리방침"],
    ["refund", "취소·환불 정책"],
  ]) {
    await page.goto(`${BASE}/legal/${slug}`, { waitUntil: "networkidle" });
    if (slug === "terms") {
      check("약관 페이지 footer에도 사업자등록번호가 나오고 조회 링크는 신고번호가 있을 때만 나온다",
        await footerBusinessOk(page));
    }
    const legal = await page.locator("main").innerText();
    check(`${title} 페이지가 열린다`, legal.includes(title));
  }
  const refund = await page.locator("main").innerText();
  check("사업자등록번호가 보인다", refund.includes("815-35-01854"));
  check("문의 창구를 적는다", refund.includes("contact@crossfate.app"));
  await page.goto(`${BASE}/legal/privacy`, { waitUntil: "networkidle" });
  const privacy = await page.locator("main").innerText();
  check("처리방침에 보관 기간과 국외 이전을 적는다",
    privacy.includes("3년") && privacy.includes("국외 이전") && privacy.includes("Cloudflare"));

  console.log("\n[8-6] 체계 비교와 유형 페이지");
  await page.goto(`${BASE}/compare/saju-vs-thai`, { waitUntil: "networkidle" });
  const compare = await page.locator("main").innerText();
  check("비교 페이지가 열린다",
    compare.includes("무엇이 다른가") && compare.includes("한눈에 비교하기"));
  check("함께 보면 무엇이 나오는지 적는다", compare.includes("함께 보면"));

  await page.goto(`${BASE}/type/${encodeURIComponent("새벽의-제비")}`, {
    waitUntil: "networkidle",
  });
  const typePage = await page.locator("main").innerText();
  check("유형 페이지가 열린다", typePage.includes("새벽의 제비"));
  check("유형 페이지에 영역별 풀이가 있다",
    [koDomains.copy.A.positive.title, "재물운", "애정운", "직업운"].every((s) => typePage.includes(s)));

  console.log("\n[8-7] 출생지");
  await page.goto(`${BASE}/birth`, { waitUntil: "networkidle" });
  check("출생지 화면 footer에도 사업자등록번호가 나오고 조회 링크는 신고번호가 있을 때만 나온다",
    await footerBusinessOk(page));
  const cityBox = page.getByRole("combobox", { name: "도시" });
  const cityEnabled = () =>
    page.waitForFunction(() => !document.querySelector('input[aria-label="도시"]')?.disabled);
  await cityEnabled();
  check("출생지는 서울을 골라 둔다",
    (await cityBox.inputValue()) === "서울특별시", await cityBox.inputValue());

  // 인구가 적은 군에서 태어난 사람도 자기 고장을 찾아야 한다.
  await cityBox.click();
  await cityBox.fill("양평");
  const countyOptions = await page.locator("#birth-city-options").innerText();
  check("군 단위 고장도 찾는다", countyOptions.includes("양평군"), countyOptions.split("\n")[0]);
  await cityBox.press("Escape");

  // 서머타임 한가운데인 1990년 7월 4일 뉴욕에서 태어난 사람이다.
  await page.getByRole("combobox", { name: "나라" }).selectOption("US");
  // 새 목록을 받아 가장 큰 도시로 바뀔 때까지 기다린다.
  await page.waitForFunction(() => {
    const box = document.querySelector('input[aria-label="도시"]');
    return box && !box.disabled && box.value && box.value !== "서울특별시";
  });
  await cityBox.click();
  await cityBox.fill("new york");
  await page.locator("#birth-city-options").getByRole("option").first().click();
  check("다른 나라 도시를 찾아 고른다",
    (await cityBox.inputValue()) === "뉴욕", await cityBox.inputValue());

  await page.fill('input[name="date"]', "19900704");
  await page.fill('input[name="time"]', "1000");
  await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
  await page.waitForURL("**/result/**", { timeout: 15000 });
  noteResult(page.url());
  await settled(page);
  await openResultSections(page);
  const placeBody = await page.locator("body").innerText();
  check("결과에 출생지와 그때 시차를 밝힌다",
    placeBody.includes("뉴욕 · 미국 · UTC-4"),
    (placeBody.match(new RegExp(`${koUi.result.placeLabel}\\s*[^\\n]+`)) ?? [])[0] ?? "");
  check("서머타임을 빼고 사주를 봤다고 적는다",
    placeBody.includes("서머타임 1시간을 빼고"));
  const placeResultUrl = page.url();

  console.log("\n[8-3] 접힘 안의 근거");
  // 해설 페이지를 거쳤으니 결과 화면으로 돌아온다. 영역 접힘 안에 축
  // 접힘이 또 들어 있어 한 번 눌러서는 안쪽까지 열리지 않는다.
  await page.goto(resultUrl, { waitUntil: "networkidle" });
  await openResultSections(page);
  const opened = await page.locator("body").innerText();
  check("펼치면 판정 근거가 나온다", /정재|편재|타크사|보리완|생명수|일간/.test(opened));
  // 「N개 체계만 봐요」 줄은 결과 화면 재구성으로 빠지고 계산 설명 구획이 네 체계 요약을 보인다
  // (TC-seo-geo-aeo-010 을 같은 기준으로 고친 e5a3f1ef).
  check("펼치면 네 체계 요약을 밝힌다",
    ["사주", "태국 점성술", "서양 점성술", "수비학"].every((s) => opened.includes(s)));

  console.log("\n[8-8] 결과 지우기");
  // 뉴욕 결과는 이 브라우저가 만들었으니 지울 수 있어야 한다.
  await page.goto(placeResultUrl, { waitUntil: "networkidle" });
  await settled(page);
  await page.getByText("이 결과 지우기").click();
  await page.locator('input[name="confirm"]').check();
  await page.getByRole("button", { name: /결과 지우기|지우는 중/ }).click();
  await page.waitForURL("**/deleted", { timeout: 15000 });
  check("만든 브라우저에서는 결과를 지울 수 있다",
    (await page.locator("main").innerText()).includes("결과를 지웠어요"));
  // 개발 서버는 로딩 화면을 먼저 흘려보내서 없는 결과도 상태 코드가 200 이다.
  // 그래서 상태 코드가 아니라 화면에 404 가 뜨는지 본다. 일부러 연 404 라
  // 이때 콘솔에 찍히는 리소스 404 는 오류 검사에서 뺀다.
  const errorsBeforeGone = consoleErrors.length;
  await page.goto(placeResultUrl, { waitUntil: "networkidle" });
  const goneBody = await page.locator("body").innerText();
  check("지운 결과는 다시 열리지 않는다",
    goneBody.includes("404") && !goneBody.includes("뉴욕"), goneBody.slice(0, 40));
  consoleErrors.splice(errorsBeforeGone);

  // 다른 브라우저(쿠키 없음)에서는 지우기 칸이 보이지 않는다.
  const stranger = await newMarkedContext(browser, BASE);
  const strangerPage = await stranger.newPage();
  await strangerPage.goto(resultUrl, { waitUntil: "networkidle" });
  check("링크를 받은 사람에게는 지우기 칸이 없다",
    (await strangerPage.getByText("이 결과 지우기").count()) === 0);
  await stranger.close();

  console.log("\n[9] 콘솔 오류");
  check("브라우저 콘솔에 오류가 없다", consoleErrors.length === 0,
    [...consoleErrors.slice(0, 2), ...badResponses.slice(0, 4)].join(" | "));
} catch (e) {
  check("흐름이 끝까지 진행된다", false, String(e).split("\n")[0]);
}
}

// 가드가 시작 줄을 내고 legacyFlow 를 돈 뒤 표지 확인과 실행 요약 한 줄(마지막 줄)을 낸다.
// 흐름이 던지거나 실패를 기록했거나 끝 확인이 실패하면 요약에 중단 표시를 달고 표준 오류에 이유 한 줄을 쓴다.
const guarded = await runGuardedSmoke({
  baseUrl: BASE,
  token: markerToken,
  runId: smokeRunId,
  now: () => new Date(),
  fetch,
  log: console.log,
  logError: console.error,
  body: legacyFlow,
});
process.exit(guarded.exitCode);
