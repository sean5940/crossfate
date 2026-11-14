export interface PaidEntrySite {
  page: "home" | "type" | "system" | "compare" | "birth" | "result" | "match" | "invite" | "guide";
  module: string;
  selector: string;
}

const RESULT_PAGE = "apps/web/app/[locale]/result/[id]/page.tsx";
const MATCH_PAGE = "apps/web/app/[locale]/match/[id]/page.tsx";
// StickyBuyBar 최상위 div. 한국어 HTML 을 지키려고 속성을 더하지 않고 기존 클래스로 고른다.
const STICKY_BUY_BAR = "div.fixed.inset-x-0.bottom-0.z-30";
// 결제 화면으로 가는 링크가 든 구매 안내 카드(ADR-0029 2.3). 값은 `epicUxKey("03" | "07", "guide_card")` 와 같다.
// 운영 점검 스크립트가 별칭 없이 이 파일을 불러오므로 import 하지 않고 글자로 적는다.
const RESULT_GUIDE_CARD = '[data-ux-key="ux.epic_20261104.03.guide_card"]';
const MATCH_GUIDE_CARD = '[data-ux-key="ux.epic_20261104.07.guide_card"]';

export const PAID_ENTRY_SITES: readonly PaidEntrySite[] = [
  { page: "result", module: RESULT_PAGE, selector: "section#paywall" },
  { page: "result", module: RESULT_PAGE, selector: "[data-gender-pick]" },
  { page: "result", module: RESULT_PAGE, selector: STICKY_BUY_BAR },
  { page: "match", module: MATCH_PAGE, selector: "section#paywall" },
  { page: "match", module: MATCH_PAGE, selector: STICKY_BUY_BAR },
  { page: "result", module: RESULT_PAGE, selector: RESULT_GUIDE_CARD },
  { page: "match", module: MATCH_PAGE, selector: MATCH_GUIDE_CARD },
];

export const CHECKOUT_LINK_PATTERNS: readonly RegExp[] = [
  /#paywall$/,
  /[?&]pay=failed(?:[&#]|$)/,
  /^\/api\/payment\/return\//,
  // 상품별 결제 화면 주소(`premiumCheckoutPath`). 한국어는 접두어가 없고 다른 언어는 `/<언어>` 가 붙는다. 쿼리와 해시가 없다.
  /^(?:\/[a-z]{2}(?:-[a-z]+)?)?\/(?:result|match)\/[^/?#]+\/checkout$/,
];

const ABSOLUTE_ORIGIN = /^[a-z][a-z0-9+.-]*:\/\/[^/]+/i;

export function isCheckoutHref(href: string): boolean {
  const rest = href.replace(ABSOLUTE_ORIGIN, "");
  return CHECKOUT_LINK_PATTERNS.some((pattern) => pattern.test(rest));
}

export function countPaidEntryPoints(root: ParentNode): number {
  const candidates = new Set<Element>();
  for (const site of PAID_ENTRY_SITES) {
    root.querySelectorAll(site.selector).forEach((el) => candidates.add(el));
  }
  root.querySelectorAll("form").forEach((form) => {
    if (form.querySelector('input[name="productId"]') && form.querySelector('input[name="targetId"]')) {
      candidates.add(form);
    }
  });
  root.querySelectorAll("a[href]").forEach((a) => {
    if (isCheckoutHref(a.getAttribute("href") ?? "")) candidates.add(a);
  });
  let count = 0;
  for (const el of candidates) {
    let nested = false;
    for (const other of candidates) {
      if (other !== el && other.contains(el)) {
        nested = true;
        break;
      }
    }
    if (!nested) count += 1;
  }
  return count;
}
