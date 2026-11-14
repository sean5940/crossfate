export interface PaidEntrySite {
  page: "home" | "type" | "system" | "compare" | "birth" | "result" | "match" | "invite" | "guide";
  module: string;
  selector: string;
}

const RESULT_PAGE = "apps/web/app/[locale]/result/[id]/page.tsx";
const MATCH_PAGE = "apps/web/app/[locale]/match/[id]/page.tsx";
// StickyBuyBar 최상위 div. 한국어 HTML 을 지키려고 속성을 더하지 않고 기존 클래스로 고른다.
const STICKY_BUY_BAR = "div.fixed.inset-x-0.bottom-0.z-30";
// 결제 칸 없는 안내 카드(PurchaseGuideCard). 고정 구매 막대는 카드를 지나기 전에는 그리지 않아서
// 서버 HTML 에 남는 구매 진입은 이 카드뿐이다(ADR-0029 2.3, 결과 '03'·궁합 '07').
const RESULT_GUIDE_CARD = '[data-ux-key="ux.epic_20261104.03.guide_card"]';
const MATCH_GUIDE_CARD = '[data-ux-key="ux.epic_20261104.07.guide_card"]';

export const PAID_ENTRY_SITES: readonly PaidEntrySite[] = [
  { page: "result", module: RESULT_PAGE, selector: "section#paywall" },
  { page: "result", module: RESULT_PAGE, selector: "[data-gender-pick]" },
  { page: "result", module: RESULT_PAGE, selector: STICKY_BUY_BAR },
  { page: "result", module: RESULT_PAGE, selector: RESULT_GUIDE_CARD },
  { page: "match", module: MATCH_PAGE, selector: "section#paywall" },
  { page: "match", module: MATCH_PAGE, selector: STICKY_BUY_BAR },
  { page: "match", module: MATCH_PAGE, selector: MATCH_GUIDE_CARD },
];

export const CHECKOUT_LINK_PATTERNS: readonly RegExp[] = [
  /#paywall$/,
  /[?&]pay=failed(?:[&#]|$)/,
  /^\/api\/payment\/return\//,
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
