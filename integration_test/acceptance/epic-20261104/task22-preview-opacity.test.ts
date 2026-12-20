// @vitest-environment node
/**
 * 결제 화면 미리보기 카드 글이 투명도·가림 없이 그려지는지 본다. 이 파일의 TC 는 049 하나다.
 *
 * - `checkoutPageElement` 를 luck-deep(P1 결과)·match-deep(잠긴 궁합)으로 스트리밍 렌더해 JSDOM 으로 읽는다.
 * - `04.preview_card` 와 그 자손, `preview_card` 에서 `04.checkout_block` 까지의 조상(둘 포함)의 class 토큰과 `style` 을 모은다.
 * - 판정 함수는 이 파일 안에 둔다. 시험마다 견본 단언을 먼저 돌려 판정 함수가 맞게 가르는지 본 뒤 렌더를 판정한다.
 *   그래서 견본 단언이 통과하고 렌더 판정만 실패하면 미리보기 카드 글에 위반이 남아 있다는 뜻이다.
 * - 위반 꼴은 ADR-0029 2.4 가 미리보기 카드 글에 걸지 말라고 적은 것이다(불투명도·색 투명도 꼴 클래스, 글자 위 그라데이션 가림).
 *   대비 값은 jsdom 이 내지 못해 TC-047 이 브라우저로 잰다.
 * - 머리 단언은 판매가 열린 `ko` 문맥(`assertSalesOpenHead`)만 건다. 문구 상수는 견주지 않는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { T_NEW } from "./support/clock";
import { assertSalesOpenHead, resetEpicContext, useSalesOpenKo } from "./support/context";
import { renderStreamDocument, type StreamDocument } from "./support/dom";
import { P1, createLockedMatch, createResult, resetFixtureWorld } from "./support/fixtures";
import { allByKey, epicKey } from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
// 훅 한도도 함께 올린다. 기본 10초 훅 한도를 넘기면 시험이 assertion 이 아니라 시간 초과 예외로 떨어진다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// ---------------------------------------------------------------------------
// 판정 함수
// ---------------------------------------------------------------------------

/**
 * 색을 받는 Tailwind 유틸리티 머리다. 이 머리 뒤 값에 `/알파` 가 붙으면 색 투명도 꼴이다.
 * 긴 머리부터 견준다(`inset-ring-x/50` 이 `ring` 이 아니라 `inset-ring` 으로 읽히게).
 */
const COLOR_UTILITY_HEADS = [
  "inset-ring",
  "inset-shadow",
  "drop-shadow",
  "text-shadow",
  "text",
  "bg",
  "border",
  "border-t",
  "border-b",
  "border-l",
  "border-r",
  "border-x",
  "border-y",
  "decoration",
  "outline",
  "ring",
  "fill",
  "stroke",
  "shadow",
  "placeholder",
  "caret",
  "accent",
  "divide",
  "from",
  "via",
  "to",
];

/**
 * 변형 앞머리(`dark:`·`hover:`·`md:` 등)를 떼고 유틸리티 몸만 낸다.
 * 임의 값 괄호(`[...]`) 안의 쌍점은 앞머리 구분이 아니라서 괄호 밖 쌍점만 자른다. 맨 앞 `!`(중요 표시)도 뗀다.
 */
function utilityBody(token: string): string {
  let depth = 0;
  let cut = 0;
  for (let index = 0; index < token.length; index += 1) {
    const char = token[index];
    if (char === "[" || char === "(") depth += 1;
    else if (char === "]" || char === ")") depth = Math.max(0, depth - 1);
    else if (char === ":" && depth === 0) cut = index + 1;
  }
  return token.slice(cut).replace(/^!/, "").replace(/!$/, "");
}

/** 글자 크기 이름이다. `text-sm/6` 의 `/6` 은 줄높이 약식이라 색 투명도가 아니다. */
const FONT_SIZE_NAMES = new Set(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl", "9xl"]);

/** `<값>/<알파>` 꼴이다. 값은 이름(`muted`)이거나 임의 값 괄호(`[#333]`·`[var(--color-gold)]`·`(--x)`)다. */
const VALUE_WITH_ALPHA = /^(\[[^\]]*\]|\([^)]*\)|[a-z0-9-]+)\/(\d+(?:\.\d+)?|\[[^\]]*\]|\([^)]*\))$/;

/** 알파 값이 완전 불투명(100·1·100%)인지 본다. */
function isOpaqueAlpha(alpha: string): boolean {
  const inner = alpha.replace(/^[[(]|[\])]$/g, "").trim();
  return inner === "100" || inner === "1" || inner === "100%" || inner === "1.0";
}

/** class 토큰 하나가 위반이면 까닭을, 아니면 null 을 낸다. */
function classViolation(token: string): string | null {
  const body = utilityBody(token);
  if (body === "") return null;

  const opacity = /^opacity-(.+)$/.exec(body);
  if (opacity !== null) return opacity[1] === "100" ? null : "불투명도 클래스";
  // v3 꼴 `text-opacity-60`·`bg-opacity-50`
  const colorOpacity = /^[a-z-]+-opacity-(.+)$/.exec(body);
  if (colorOpacity !== null) return colorOpacity[1] === "100" ? null : "색 불투명도 클래스";

  // 임의 속성 `[opacity:.6]`·`[mask-image:…]`·`[color:rgba(…)]`·`[background:linear-gradient(…)]`
  const property = /^\[([a-z-]+):(.+)\]$/.exec(body);
  if (property !== null) {
    const found = styleViolations(`${property[1]}: ${property[2]!.replace(/_/g, " ")}`);
    return found.length > 0 ? `임의 속성 ${found.join(", ")}` : null;
  }

  if (/^bg-(gradient|linear|radial|conic)-/.test(body) || /^bg-(linear|radial|conic)$/.test(body)) return "그라데이션 배경";
  if (/^bg-[[(].*(gradient|linear-|radial-|conic-)/.test(body)) return "임의 값 그라데이션 배경";
  if (/^(from|via|to)-/.test(body)) return "그라데이션 색 칸";
  if (/^mask(-|$)/.test(body)) return "가림(mask) 클래스";
  if (body === "text-transparent" || body === "bg-clip-text") return "글자 투명 처리";

  // 색 투명도 꼴: `<머리>-<값>/<알파>`. 머리는 긴 것부터 모두 견준다.
  for (const head of COLOR_UTILITY_HEADS) {
    if (!body.startsWith(`${head}-`)) continue;
    const alpha = VALUE_WITH_ALPHA.exec(body.slice(head.length + 1));
    if (alpha === null) continue;
    if (head === "text" && FONT_SIZE_NAMES.has(alpha[1]!)) continue;
    if (isOpaqueAlpha(alpha[2]!)) continue;
    return "색 투명도 클래스";
  }

  return null;
}

/** `style` 속성 글을 선언 목록으로 나눈다. 괄호 안 세미콜론은 자르지 않는다. */
function styleDeclarations(style: string): { property: string; value: string }[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < style.length; index += 1) {
    const char = style[index];
    if (char === "(") depth += 1;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === ";" && depth === 0) {
      parts.push(style.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(style.slice(start));
  return parts
    .map((part) => {
      const colon = part.indexOf(":");
      if (colon < 0) return null;
      return { property: part.slice(0, colon).trim().toLowerCase(), value: part.slice(colon + 1).trim().toLowerCase() };
    })
    .filter((declaration): declaration is { property: string; value: string } => declaration !== null && declaration.property !== "");
}

/** `style` 속성 글의 위반 목록을 낸다. 각 항목은 `속성: 값 (까닭)` 꼴이다. */
function styleViolations(style: string): string[] {
  const found: string[] = [];
  for (const { property, value } of styleDeclarations(style)) {
    const label = `${property}: ${value}`;
    if (property === "opacity") {
      const number = Number(value.endsWith("%") ? Number(value.slice(0, -1)) / 100 : value);
      if (!(number === 1)) found.push(`${label} (불투명도)`);
    }
    if (property === "color" && (/rgba\(|hsla\(/.test(value) || /\/\s*[0-9.]+%?\s*\)/.test(value) || /\(\s*[^)]*\/[^)]*\)/.test(value))) {
      found.push(`${label} (색 투명도)`);
    }
    if (property === "mask" || property.startsWith("mask-") || property === "-webkit-mask" || property.startsWith("-webkit-mask-")) {
      found.push(`${label} (가림)`);
    }
    if (/linear-gradient|radial-gradient/.test(value)) found.push(`${label} (그라데이션)`);
  }
  return found;
}

/** 요소 경로를 `tag[data-ux-key]` 나 `tag.첫class` 꼴로 이어 적는다. 실패 메시지에 싣는다. */
function elementPath(element: Element, stopAt: Element | null): string {
  const names: string[] = [];
  let current: Element | null = element;
  while (current !== null) {
    const key = current.getAttribute("data-ux-key");
    const first = (current.getAttribute("class") ?? "").trim().split(/\s+/)[0];
    names.unshift(key !== null ? `${current.tagName.toLowerCase()}[${key}]` : `${current.tagName.toLowerCase()}${first ? `.${first}` : ""}`);
    if (current === stopAt) break;
    current = current.parentElement;
  }
  return names.join(" > ");
}

/** 한 요소의 class 토큰과 `style` 에서 위반을 모은다. */
function elementViolations(element: Element, root: Element | null): string[] {
  const path = elementPath(element, root);
  const out: string[] = [];
  for (const token of (element.getAttribute("class") ?? "").split(/\s+/).filter((t) => t !== "")) {
    const reason = classViolation(token);
    if (reason !== null) out.push(`${path} : class ${token} (${reason})`);
  }
  const style = element.getAttribute("style");
  if (style !== null) for (const violation of styleViolations(style)) out.push(`${path} : style ${violation}`);
  return out;
}

/** 판정 함수 견본이다(테스트 계획 TC-049 측정 방법). 시험마다 렌더 판정보다 먼저 단언한다. */
function assertSamples(): void {
  const violating = ["opacity-60", "text-muted/60", "text-[#333]/50", "bg-gradient-to-b", "bg-linear-to-b", "from-transparent", "mask-b-from-50%"];
  const clean = ["opacity-100", "text-muted", "bg-card", "border-line"];
  for (const token of violating) expect(classViolation(token), `견본 ${token} 은 위반이다`).not.toBeNull();
  for (const token of clean) expect(classViolation(token), `견본 ${token} 은 위반이 아니다`).toBeNull();
  // 지금 미리보기 카드가 쓰는 임의 값 괄호 꼴도 위반으로 잡아야 한다(context 2절 S4a 주).
  expect(classViolation("text-[var(--color-gold)]/80"), "견본 text-[var(--color-gold)]/80 은 위반이다").not.toBeNull();
  expect(classViolation("dark:text-muted/60"), "견본 dark:text-muted/60 은 위반이다").not.toBeNull();
  expect(classViolation("w-1/2"), "견본 w-1/2 는 색이 아니라 위반이 아니다").toBeNull();
  // 우회 꼴도 위반으로 잡는다: 임의 값 그라데이션 배경, 임의 속성, v3 색 불투명도, 긴 색 머리.
  for (const token of ["bg-[linear-gradient(to_bottom,transparent,white)]", "[mask-image:linear-gradient(black,transparent)]", "[opacity:.6]", "[color:rgba(0,0,0,0.5)]", "text-opacity-60", "bg-opacity-50", "inset-ring-gold/50", "drop-shadow-gold/50"]) {
    expect(classViolation(token), `견본 ${token} 은 위반이다`).not.toBeNull();
  }
  // 줄높이 약식·완전 불투명 알파는 위반이 아니다.
  for (const token of ["text-sm/6", "text-base/7", "text-muted/100", "[opacity:1]", "bg-[var(--color-card)]"]) {
    expect(classViolation(token), `견본 ${token} 은 위반이 아니다`).toBeNull();
  }

  for (const style of ["opacity: 0.6", "color: rgba(0, 0, 0, 0.5)", "color: hsla(0, 0%, 0%, 0.5)", "color: rgb(0 0 0 / 50%)", "mask: linear-gradient(black, transparent)", "-webkit-mask-image: url(a.png)", "background: linear-gradient(red, blue)", "background-image: radial-gradient(red, blue)"]) {
    expect(styleViolations(style), `견본 style ${style} 은 위반이다`).not.toHaveLength(0);
  }
  for (const style of ["opacity: 1", "color: rgb(0, 0, 0)", "color: var(--color-text)", "background: #fff"]) {
    expect(styleViolations(style), `견본 style ${style} 은 위반이 아니다`).toHaveLength(0);
  }
}

// ---------------------------------------------------------------------------
// 렌더
// ---------------------------------------------------------------------------

const opened: StreamDocument[] = [];

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  resetEpicContext();
});

/**
 * 픽스처를 비우고 판매가 열린 `ko` 문맥을 세운다. `resetFixtureWorld` 가 판매 여부까지 되돌리므로 머리 단언보다 먼저 부른다.
 * 초기화나 머리 단언이 던져도 시험은 예외가 아니라 `prepared.ok` 단언으로 실패한다(red-first 는 assertion 실패만 센다).
 */
async function prepareSalesOpenKo(): Promise<void> {
  const prepared = await settle(async () => {
    await resetFixtureWorld();
    useSalesOpenKo();
    await assertSalesOpenHead();
  });
  expect(prepared.ok, `픽스처 초기화와 판매 열림 머리 단언이 던지지 않아야 한다 ${prepared.ok ? "" : describeError(prepared.error)}`).toBe(true);
}

/** 픽스처 생성·모듈 import·렌더를 한 `settle` 안에서 돌린다. 어느 단계가 던져도 `rendered.ok` 단언으로 실패한다. */
async function renderCheckout(product: PremiumProduct): Promise<Document> {
  const rendered = await settle(async () => {
    const subjectId = product === "luck-deep" ? (await createResult(P1)).resultId : (await createLockedMatch()).matchId;
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    return renderStreamDocument(await checkoutPageElement({ product, subjectId, locale: "ko", now: T_NEW() }));
  });
  expect(rendered.ok, `${product} 결제 화면 렌더가 던지지 않아야 한다 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  return rendered.value.document;
}

const CASES: readonly { product: PremiumProduct; label: string }[] = [
  { product: "luck-deep", label: "결과 리포트(P1 결과)" },
  { product: "match-deep", label: "궁합 리포트(잠긴 궁합)" },
];

/** 한 렌더의 미리보기 카드 구조를 단언하고 위반 목록을 낸다. 위반 목록은 두 렌더를 모은 뒤 한 번에 판정한다. */
async function previewViolations(product: PremiumProduct, label: string): Promise<string[]> {
  await prepareSalesOpenKo();
  const document = await renderCheckout(product);

  const cards = allByKey(document, epicKey("04.preview_card"));
  expect(cards, `${label} 의 04.preview_card 수`).toHaveLength(1);
  const card = cards[0]!;
  const desc = allByKey(document, epicKey("04.preview_desc"));
  expect(desc.length, `${label} 의 04.preview_desc 수`).toBeGreaterThanOrEqual(1);
  expect(foldText(desc.map((element) => element.textContent ?? "").join(" ")), `${label} 의 04.preview_desc 글`).not.toBe("");

  const blockKey = epicKey("04.checkout_block");
  const ancestors: Element[] = [];
  let current: Element | null = card;
  while (current !== null) {
    ancestors.push(current);
    if (current.getAttribute("data-ux-key") === blockKey) break;
    current = current.parentElement;
  }
  expect(current, `${label} 의 preview_card 조상에 04.checkout_block 이 있다`).not.toBeNull();
  const block = current;

  const inspected = new Set<Element>([...ancestors, ...Array.from(card.querySelectorAll("*"))]);
  return Array.from(inspected).flatMap((element) => elementViolations(element, block).map((line) => `${label} ${line}`));
}

// 테스트 계획 기준값이 「두 렌더 모두 위반 0건」 하나라서 두 렌더를 한 시험에서 판정한다.
// 한 렌더만 고쳐진 판에서도 이 TC 는 남은 렌더의 위반으로 실패하고 고쳐진 렌더는 계속 지켜진다.
describe("결제 미리보기 카드 글의 투명도·가림", () => {
  it("TC-epic-20261104-049 결과 리포트·궁합 리포트 결제 화면의 미리보기 카드 글에 투명도·가림 클래스와 style 이 없다", async () => {
    assertSamples();
    const violations: string[] = [];
    for (const { product, label } of CASES) {
      violations.push(...(await previewViolations(product, label)));
      for (const doc of opened.splice(0)) doc.close();
      resetEpicContext();
    }
    expect(violations, "두 렌더의 미리보기 카드 위반 목록").toEqual([]);
  });
});
