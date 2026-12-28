// @vitest-environment node
/**
 * 비공개 페이지(결과·궁합·초대) 골든 인수 테스트.
 * 골든은 이 에픽 전 코드로 `ko` 렌더한 HTML 이다. 만들 때는 명령에 `-u` 를 붙인다.
 * 견주기 전에 FAQ 표지 속성 넷을 지운다. 이 에픽이 새로 다는 속성이라 그 밖의 차이만 골든과 견준다.
 *
 * 2026-11-14 epic-20261104 TASK-5(PR #501) 뒤 결과·궁합 골든을 다시 뽑았다. 바뀐 것은 ADR-0029 이 정한 새 배치뿐이다:
 * 머리 h1·영문 눈썹 제거(2.1), 유형 덩어리 → 운세 요약 → 유료 안내 자리 → 묶은 접힘 목록 순서(2.1·2.2),
 * 결과 화면의 결제 구획·미리보기·동의 칸을 걷고 결제 화면으로 가는 안내 카드로 바꿈(2.1·2.3), 잠긴 궁합의 유형 카드 → 잠긴 점수 →
 * 안내 카드 → 보내기 상자(2.8). 초대 골든은 바뀌지 않았고 체계 비교가 접힘 안에 있다는 단언(AC-seo-geo-aeo-018)은 새 렌더에서도 그대로 선다.
 *
 * 2026-11-18 epic-20261115-i2 TASK-1(PR #684) 뒤 결과 골든을 다시 뽑았다. 바뀐 것은 판정 문장 묶음 div(`ux.epic_20261115_i2.01.*`,
 * class contents), 묶음을 품은 구획 본문의 간격 클래스(space-y-2 → flex flex-col gap-2), 접힌 근거 보기 안 출처 줄(`source_note`)뿐이다
 * (UXDR-0026·UXDR-0032). 궁합·초대 골든은 그대로다.
 *
 * 2026-12-21 epic-20261220 TASK-1(PR #1013) 위에서 결과·궁합 골든을 다시 뽑았다. 바뀐 것은 ADR-0069 2.8 무료 열기뿐이다:
 * 결과는 유료 안내 자리의 가격·구매 버튼 카드와 대운 심화 입구가 빠지고 펼친 리포트·무료 안내·뽑기 글자 링크가 들어왔다
 * (UX-epic-20261220-03). 궁합은 잠긴 점수·안내 카드 대신 열린 궁합 본문이 그려진다. 초대 골든은 그대로다.
 *
 * 2026-12-22 reading-accuracy-fix 가 시기 부호·지지 십신·태국 요일·달 황경을 고친 뒤(ADR-0073 2.6) 결과 골든을 다시 뽑았다.
 * 바뀐 것은 고친 판정이 고른 문장과 그 순서뿐이고 태그·Key·class 는 그대로다. 궁합·초대 골든도 그대로다.
 *
 * 2026-12-22 무료 공개에 맞춰 초대 골든을 다시 뽑았다. 바뀐 것은 첫머리 안내 한 문장뿐이다(「점수와 풀이는 1,000원이고 한 사람만
 * 결제해도」 → 「점수와 풀이 모두 무료이고 같은 링크로」). 결과·궁합 골든은 그대로다.
 *
 * 2026-12-23 reading-accuracy-calendar 가 태국 피할 색을 고치고 세부형 자료를 다시 뽑은 뒤(ADR-0080 2.5·2.8) 결과 골든을 다시 뽑았다.
 * 바뀐 것은 셋뿐이다. 세부형이 고른 문장, 화요일 피할 색(노랑 → 흰색·크림), 결과 끝에 새로 붙은 계산 기준 안내 구획(`data-calc-basis`)이다.
 * 궁합·초대 골든은 그대로다.
 *
 * 2026-12-24 열 해 흐름·영역 덧붙임·애정과 직업 첫 두 문장을 사람마다 나눈 뒤(PR #1120) 결과 골든을 다시 뽑았다.
 * 바뀐 것은 그 글뿐이고 태그·Key·class 는 그대로다. 궁합·초대 골든도 그대로다.
 *
 * 2026-12-25 그 뒤에 쌓인 뜻한 변경 다섯을 확인하고 골든 셋을 모두 다시 뽑았다.
 * - 결과·궁합: 상세 풀이를 구간마다 접고 「관계:」 같은 이름표를 굵게 나눴다(eae20fab, ADR-0084). 풀이 글은 그대로다.
 * - 결과: 계산 기준 안내의 출생 시각·경도·서머타임 문장이 해외 출생 규칙을 따라 바뀌었다(52203cd5, ADR-0083).
 *   「해외에서 태어났으면 시도 그날 것으로 봐요」 는 틀린 말이 되어 빠졌다.
 * - 결과: 신년 운세 입구가 붙었다(e0812b35).
 * - 궁합: 태어난 계절 별명과 별명 안내 한 줄이 붙었다(bd26ed4d).
 * - 초대: 입력칸 class 의 순서만 바뀌었다(28002010).
 *
 * 2026-12-25 처리방침 3절에 맞춰 결과 골든을 다시 뽑았다. 이 골든은 쿠키 없는 브라우저, 곧 링크를 받은 사람의 화면이다.
 * 받은 사람에게는 네 기둥·별자리·생명수·태어난 곳을 싣지 않으므로 접힌 구획 안 체계별 요약 네 줄이 안내 한 줄로 바뀌었다.
 * 그 밖의 태그와 글은 그대로다. 체계별 요약이 접힘 안에 있다는 단언(AC-seo-geo-aeo-018)은 결과를 만든 브라우저의 화면으로 본다.
 * 같은 날 결과의 비교 접힘 끝에 「사주 계산 방법」 링크 하나를 더하고 결과 골든을 다시 뽑았다. 그 한 줄만 늘었다.
 *
 * 2026-12-25 공유 링크를 받은 사람의 화면을 고친 뒤(feat/recipient-screens) 골든 셋을 다시 뽑았다. 세 골든 모두 쿠키 없는 브라우저다.
 * - 결과: h1 이 「나의」 없는 제목이 됐고 그 아래에 유형 조각(`ux.recipient_screens.01.*`)이 붙었다. 태어난 해나 요일을 알 수 있는
 *   열 해 흐름과 행운 구획이 빠져 배치가 한 단이 됐다. 끝 주 단추와 그 안내, 공유 안내 글이 바뀌었다.
 * - 궁합: 공유 상자 자리에 「나도 궁합 보기」 가 오고 공유 상자는 끝으로 내려갔다. 맨 끝에 같은 단추가 하나 더 있다.
 * - 초대: 받은 사람의 이름 칸이 「닉네임」 이 됐고 개인정보 안내 한 문장이 바뀌었다.
 *
 * 골든 대체(2026-12-26, fix/first-screen PR #1228): 휴대폰 첫 화면을 고친 뒤 골든 셋을 다시 뽑았다. 글·태그·Key 는 그대로고 class 만 바뀌었다.
 * - 아래 메뉴: 쿠키 안내 위로 올라가지 않고 화면 바닥에 붙는다. 키보드 초점이 들어올 때만 안내 위로 올라간다.
 * - 언어 고르기: 폭 380 아래에서 옆 여백을 2 줄인다.
 * - 초대: 낮은 휴대폰에서 머리와 폼의 세로 여백을 줄인다.
 *
 * 골든 대체(2026-12-26, feat/share-heads): 초대 골든을 다시 뽑았다. 바뀐 것은 첫머리 안내 한 문장뿐이다
 * (「점수와 풀이 모두 무료이고 같은 링크로 둘 다 봐요」 → 「점수와 풀이 모두 무료예요. 나온 결과 링크를 보내 주면 둘 다 볼 수 있어요」).
 * 초대 링크로는 궁합이 보이지 않아 사실과 달랐다. 결과·궁합 골든은 그대로다.
 *
 * 골든 대체(2026-12-26, feat/friend-board): 초대한 사람의 화면에 친구 궁합이 모이게 한 뒤 초대·궁합 골든을 다시 뽑았다. 결과 골든은 그대로다.
 * - 초대: 첫머리 안내 한 문장, 제출 단추 위 안내, 닉네임 칸 아래 안내 한 줄이 바뀌었다.
 * - 궁합: 두 사람의 결과 링크가 빠지고 「나도 궁합 보기」 가 「두 사람」 앞으로 올라와 새모시 색이 됐다.
 *
 * 골든 대체(2026-12-26, feat/type-faces): 궁합 골든을 다시 뽑았다. 점수와 등급 오른쪽에 두 사람의 유형 그림 둘이 붙고 그 둘을 나란히 놓는 틀이 생겼다.
 * 점수·등급·막대의 글과 class 는 그대로다. 결과·초대 골든도 그대로다.
 * 골든 대체(2026-12-26, feat/home-corner): 궁합 화면 맨 끝의 「나도 궁합 보기」 를 테두리 단추로 바꾼 뒤 궁합 골든을 다시 뽑았다.
 * 채운 단추가 한 화면에 둘이었다. 결과·초대 골든은 그대로다.
 *
 * 골든 대체(2026-12-26, fix/friend-board-2-review): 궁합과 초대 골든을 다시 뽑았다. 결과 골든은 그대로다.
 * - 궁합: 「나도 궁합 보기」 조각의 안내 글이 링크를 바로 받는 새 길을 말한다.
 * - 초대: 제목의 class 하나가 늘었다. 띄어쓰기 없는 넓은 이름이 화면을 옆으로 밀지 않게 한다.
 *
 * 골든 대체(2026-12-26, feat/match-score): 궁합 점수를 40~99 로 넓히고 총평을 두 문장으로 바꾼 뒤 궁합 골든만 다시 뽑았다.
 * 바뀐 것은 점수·등급·총평·갈래 카드 글과 등급의 자리·줄바꿈 class, 조언 앞의 시각 안내 한 줄뿐이다. 다른 골든은 그대로다.
 * 골든 대체(2026-12-26, feat/match-card): 점수를 첫 화면에 두고 점수 다음에 등급을 읽게 한 뒤 궁합 골든만 다시 뽑았다.
 * 바뀐 것은 이름 제목의 아래 여백(mb-4 → mb-2), 그림 줄의 위 여백, 그림과 점수의 차례뿐이다.
 *
 * 골든 대체(2026-12-26, fix/thai-day-table): 태국 요일의 방향과 피할 색을 태국 자료에 맞춘 뒤 결과·궁합 골든을 다시 뽑았다.
 * 궁합은 화요일의 방향 한 낱말이, 결과는 계산 기준 안내의 태국 출처 글과 링크가 바뀌었다. 초대 골든은 그대로다.
 *
 * 골든 대체(2026-12-26, fix/birth-date-near-field): 초대 골든만 다시 뽑았다. 생년월일 칸과 시각 칸에 class `scroll-mb-40` 이 하나씩 붙었다.
 * 틀린 칸으로 초점을 옮길 때 그 아래 까닭이 바닥 메뉴 뒤에 숨지 않게 한다. 그것을 빼면 골든과 글자까지 같다.
 * 골든 대체(2026-12-27, fix/home-links): 날짜 도구와 신년 운세 입구가 앱 안에서 옮기는 링크로 바뀌어 결과 골든의 `href` 가 속성 맨 뒤로 갔다. 속성을 정렬해 견주면 전과 같다.
 * 골든 대체(2026-12-28, fix/birth-time-ampm): 초대 골든만 다시 뽑았다. 시각 칸의 `maxlength` 가 8 에서 12 로 늘었다. 「오전 09:30」 처럼 적은 시각이 잘리지 않게 한다. 그 밖은 글자까지 같다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PROD_ORIGIN } from "../../../integration_test/acceptance/seo-geo-aeo/support/constants";
import { renderUrl } from "../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { resetRequestHost, setRequestCookie, setRequestHost } from "../../../integration_test/acceptance/seo-geo-aeo/support/request-host";
import { attempt, errorText, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";
import {
  SEED_INVITE_ID,
  SEED_MATCH_ID,
  SEED_RESULT_ID,
  resetSeoStore,
} from "../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages";
import { FIXED_NOW, goldenPath, stripFaqAttrs } from "./support/golden";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 전체 실행 부하에서 기본 5초를 넘긴다
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule);

beforeEach(() => {
  resetSeoStore();
  stubEnvs({ SEO_GEO_AEO_INDEXING: "on", ENABLED_LOCALES: undefined, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(FIXED_NOW));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetRequestHost();
});

const KINDS = [
  { kind: "result", path: `/result/${SEED_RESULT_ID}` },
  { kind: "match", path: `/match/${SEED_MATCH_ID}` },
  { kind: "invite", path: `/invite/${SEED_INVITE_ID}` },
] as const;

// 2026-11-04 사용자 결정: 영역별 축 카드(「사주는 … 쪽으로 봅니다」·「N개 체계만 봐요」)를 없앴다. 교차 비교는 이제
// 접힌 구획 「어떤 계산으로 나온 결과인가요」 안의 체계별 한 줄 요약뿐이라 체계 비교 단언을 그 구조로 고쳐 썼다(ADR-0003, UXDR-0015).

/** 체계 이름이다. 구현 상수를 읽지 않고 리터럴로 둔다. */
const SYSTEM_NAMES = ["사주", "태국 점성술", "서양 점성술", "수비학"] as const;

/** 체계별 요약 줄의 이름 칸이다. 글이 체계 이름 하나뿐인 잎 요소다. */
function systemLabelElements(document: Document): Element[] {
  return Array.from(document.querySelectorAll("body *")).filter(
    (el) => el.children.length === 0 && (SYSTEM_NAMES as readonly string[]).includes((el.textContent ?? "").trim()),
  );
}

/**
 * 체계 이름별로 견주는 문장이다. 옛 축 카드의 「사주는 조금 … 쪽으로 봅니다」 꼴(체계 이름 + 주격·보조사)과
 * 「N개 체계만 봐요」 꼴을 잡는다. 입력 안내의 「사주에서는 …」 같은 설명은 체계를 견주지 않아 잡지 않는다.
 */
const SYSTEM_COMPARE_SENTENCE = new RegExp(`(?:${SYSTEM_NAMES.join("|")})(?:은|는|이|가)\\s|\\d+\\s*개 체계`);

/** 닫힌 접힘 영역이다. 접힘 버튼이 aria-expanded="false" 로 가리키고 `hidden` 이 붙은 영역, 또는 열리지 않은 details 본문이다. */
function closedFoldRegions(document: Document): Element[] {
  const closedIds = new Set(
    Array.from(document.querySelectorAll('[aria-controls][aria-expanded="false"]')).flatMap((b) =>
      (b.getAttribute("aria-controls") ?? "").split(/\s+/).filter((s: string) => s !== ""),
    ),
  );
  const hiddenRegions = Array.from(document.querySelectorAll("[hidden][id]")).filter((el) => closedIds.has(el.id));
  const detailsBodies = Array.from(document.querySelectorAll("details:not([open])")).flatMap((d) =>
    Array.from(d.children).filter((c) => c.tagName !== "SUMMARY"),
  );
  return [...hiddenRegions, ...detailsBodies];
}

function insideClosedFold(el: Element, regions: readonly Element[]): boolean {
  return regions.some((region) => region.contains(el));
}

/**
 * epic-20261115-2 가 공유 부품에 단 Key 속성(`ux.epic_20261115_2.*`)만 지운 HTML 이다. 요소와 다른 속성은 그대로 둔다.
 * 그 에픽은 속성만 더했으므로 이 속성을 빼면 골든을 뽑을 때의 렌더와 견줄 수 있다.
 */
function withoutShareTagKeys(html: string): string {
  return html.replace(/ data-ux-key="ux\.epic_20261115_2\.[^"]*"/g, "");
}

/** 닫힌 접힘 영역과 script 를 지운 뒤 남은 본문 글이다. 화면에 처음 보이는 글이다. */
function textOutsideFolds(html: string): string {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  for (const region of closedFoldRegions(document)) region.remove();
  for (const script of document.querySelectorAll("script")) script.remove();
  const text = (document.body?.textContent ?? "").replace(/\s+/g, " ");
  dom.window.close();
  return text;
}

describe("비공개 페이지 골든", () => {
  it("TC-seo-geo-aeo-010 한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고 체계 비교는 접힘 안에 있다", async () => {
    const htmls: Record<string, string> = {};
    for (const { kind, path } of KINDS) {
      const page = await attempt(() => renderUrl(PROD_ORIGIN + path));
      expect(page.ok, `${kind} 렌더 ${page.ok ? "" : errorText(page.error)}`).toBe(true);
      const html = page.ok ? page.value.html : null;
      expect(html, `${kind} 가 404 가 아니다`).not.toBeNull();
      htmls[kind] = html ?? "";
    }

    for (const { kind } of KINDS) {
      await expect(withoutShareTagKeys(stripFaqAttrs(htmls[kind] ?? "")), `${kind} 골든`).toMatchFileSnapshot(goldenPath(`private-${kind}.ko.html`));
    }

    // 결과를 만든 브라우저의 화면이다. 체계 요약은 이 화면에만 있다.
    stubEnvs({ OWNER_SECRET: "golden-private-test" });
    const { ownerCookieHeader } = await import("@/lib/ownership");
    setRequestCookie(await ownerCookieHeader([SEED_RESULT_ID]));
    const owned = await renderUrl(`${PROD_ORIGIN}/result/${SEED_RESULT_ID}`);
    htmls.owned_result = owned.html ?? "";

    // 체계 비교는 접힘 안에만 있다. 만든 사람의 결과에는 체계 요약이 반드시 있고 받은 사람의 결과에는 없다.
    // 궁합(이 픽스처는 열기 전이라 체계 이야기가 없다)과 초대(입력 화면)는 체계 요약이 있다면 모두 접힘 안이어야 한다.
    // 네 화면 모두 접힘 밖 글에 체계별 비교 문장이 없다.
    for (const kind of [...KINDS.map((page) => page.kind), "owned_result"]) {
      const html = htmls[kind] ?? "";
      const dom = new JSDOM(html);
      const { document } = dom.window;
      const labels = systemLabelElements(document);
      if (kind === "owned_result") expect(labels.length, "만든 사람의 결과 체계 요약 요소 수").toBe(SYSTEM_NAMES.length);
      if (kind === "result") expect(labels, "받은 사람의 결과 체계 요약").toEqual([]);
      const regions = closedFoldRegions(document);
      for (const el of labels) {
        expect(insideClosedFold(el, regions), `${kind} 체계 요약 "${(el.textContent ?? "").trim()}" 이 닫힌 접힘 안에 있다`).toBe(true);
      }
      dom.window.close();
      expect(textOutsideFolds(html), `${kind} 접힘 밖 글에 체계별 비교 문장이 없다`).not.toMatch(SYSTEM_COMPARE_SENTENCE);
    }
  });
});
