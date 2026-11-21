/**
 * ADR-0029 6절이 정한 공개 이름이 모두 있는지 확인한다. ADR 이 값을 정한 상수는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261104/context/TASK-0a.md` 2절 순서로 든다. 이 표가 PR 본문 V2 표의 출처다.
 * 파일은 원문 경로가 아니라 이름을 실제로 정의한 경로다(`ShareBar.tsx` 와 test-support 모듈이 원문과 다르다).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { CHECKOUT_BLOCK_ORDER } from "@/components/checkout/CheckoutScreen";
import { OPEN_STEP_CHECKOUT_MESSAGES_KO } from "@/components/open-step/checkout-messages";
import { CHECKOUT_LEGAL_EDITIONS, HAEYO_EDITION_LIVE_AT } from "@/components/open-step/legal-editions";
import { PASTEL_TOKENS } from "@/lib/design/pastel-tokens";
import { INVESTMENT_ASSET_TERMS } from "@/lib/copy/investment-advice";
import { FIRST_VIEW_SIZES } from "@/scripts/qa/first-view-check";
import { SITE_THEMES } from "@/scripts/qa/contrast-audit";
import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";
import { RESULT_SECTION_GROUP_ORDER } from "@/server/result-view/section-groups";

import { COPY_REVIEW_83_PATH } from "../epic-20261104/fixtures";

vi.mock("server-only", () => ({}));

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));

function readSource(relativePath: string): string {
  return readFileSync(`${WEB_ROOT}${relativePath}`, "utf8");
}

/** 파일(apps/web 기준)과 그 파일이 내보내야 하는 이름. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "server/result-view/section-groups.ts",
    [
      "RESULT_SECTION_KEYS",
      "ResultSectionKey",
      "ResultSectionGroupId",
      "RESULT_SECTION_GROUP_ORDER",
      "RESULT_SECTION_GROUP_OF",
      "resultSectionKeyOf",
      "initiallyOpenSectionKeys",
      "SectionGroupModel",
      "buildSectionGroups",
      "ResultSectionGroupMessages",
      "getResultSectionGroupMessages",
    ],
  ],
  [
    "server/result-view/assemble.ts",
    [
      "PaidSlotContent",
      "RESULT_BODY_CHILD_ORDER",
      "ResultBodyModel",
      "assembleResultBody",
      "resultTitle",
      "typePagePath",
    ],
  ],
  ["components/result-layout/ResultBody.tsx", ["ResultBodyProps", "ResultBody"]],
  ["components/result-layout/ResultHeader.tsx", ["ResultHeader"]],
  ["components/result-layout/NextActions.tsx", ["NextActionsProps", "NextActions", "PRIMARY_BUTTON_CLASS"]],
  [
    "components/result-layout/FoldedSectionList.tsx",
    ["FoldedSectionProps", "FoldedSectionGroupProps", "FoldedSectionListProps", "FoldedSectionList"],
  ],
  ["components/premium/checkout-path.ts", ["premiumCheckoutPath"]],
  ["components/result-layout/luck-deep-checkout-target.ts", ["luckDeepCheckoutTarget"]],
  [
    "components/premium/PurchaseGuideCard.tsx",
    ["GuideScreen", "PurchaseGuideCardProps", "PurchaseGuideCard", "GuideCardMessages", "getGuideCardMessages"],
  ],
  ["components/premium/StickyBuyBar.tsx", ["StickyBuyBarProps", "StickyBuyBar"]],
  ["components/checkout/CheckoutScreen.tsx", ["CheckoutScreenProps", "CheckoutScreen", "CHECKOUT_BLOCK_ORDER"]],
  ["components/open-step/CheckoutOpenStepBlock.tsx", ["CheckoutOpenStepBlockProps", "CheckoutOpenStepBlock"]],
  ["components/checkout/boxed.ts", ["isBoxedElement", "boxedNesting"]],
  [
    "components/open-step/legal-editions.ts",
    [
      "CheckoutLegalEditionId",
      "CheckoutLegalEdition",
      "CHECKOUT_LEGAL_EDITIONS",
      "HAEYO_EDITION_LIVE_AT",
      "checkoutLegalEditionAt",
      "consentEditionAt",
      "getCheckoutLegalMessages",
      "CHECKOUT_LEGAL_MESSAGES_HAEYO_KO",
      "LegalNoticePair",
      "LEGAL_NOTICE_PAIRS_KO",
      "endsWithHaeyo",
    ],
  ],
  ["lib/receipt.ts", ["RECEIPT_WITHDRAWAL_KO", "RECEIPT_DELIVERY_METHOD_KO"]],
  ["components/receipt/receipt-element.ts", ["receiptElement"]],
  [
    "components/forms/PrivacySummary.tsx",
    ["PrivacySummaryProps", "PrivacySummary", "FormPrivacyMessages", "getFormPrivacyMessages", "privacyPolicyHref"],
  ],
  ["server/invite/invite-role.ts", ["InviteRole", "InviteRoleInput", "InviteRoleCheck", "getInviteRoleCheck"]],
  [
    "components/invite/InvitePageBody.tsx",
    ["InvitePageBodyProps", "InvitePageBody", "InviteFormMessages", "getInviteFormMessages"],
  ],
  ["components/invite/SendLinkBox.tsx", ["SendLinkBox"]],
  ["components/invite/InviteFormClient.tsx", ["InviteFormClientProps", "InviteFormClient"]],
  ["components/match/LockedMatchBody.tsx", ["LockedMatchBodyProps", "LockedMatchBody"]],
  [
    "components/ShareBar.tsx",
    ["MatchShareState", "MatchShareMethod", "MatchShareBoxProps", "MatchShareBox", "matchShareUrl"],
  ],
  ["components/common/PageLoadingIndicator.tsx", ["PageLoadingIndicator"]],
  [
    "lib/analytics/events.ts",
    [
      "AnalyticsEventParamMap",
      "ANALYTICS_EVENT_PARAMS",
      "ANALYTICS_PARAM_VALUES",
      "ANALYTICS_EVENT_PARAM_VALUES",
      "sanitizeEventParams",
    ],
  ],
  ["lib/design/pastel-tokens.ts", ["PASTEL_TOKENS", "pastelTokenValues", "cssThemeTokens"]],
  ["lib/design/type-emblems.ts", ["typeEmblemPath", "svgPaintColors", "TYPE_EMBLEM_MANIFEST_PATH"]],
  [
    "lib/copy/haeyo.ts",
    [
      "ScreenSentence",
      "listKoreanScreenSentences",
      "LEGAL_BODY_SOURCES",
      "FormalEnding",
      "findFormalEndings",
      "HAEYO_ALLOWLIST",
    ],
  ],
  ["lib/copy/investment-advice.ts", ["INVESTMENT_ASSET_TERMS", "findInvestmentAdvice", "listMoneySentences"]],
  ["server/results/selection-snapshot.ts", ["SnapshotDiff", "diffSelectionSnapshots"]],
  ["scripts/qa/contrast-audit.ts", ["AUDIT_SCREENS", "SITE_THEMES", "auditContrast"]],
  ["scripts/qa/first-view-check.ts", ["FIRST_VIEW_SIZES", "checkFirstView"]],
  [
    "test-support/epic-20261104/forms.ts",
    [
      "invitePageElement",
      "birthPageElement",
      "FormStoreMode",
      "FormSubmitError",
      "FormSubmitObservation",
      "submitBirthFormForTest",
      "submitInviteFormForTest",
      "FORM_FIELD_BASELINE_PATH",
      "formFieldNames",
    ],
  ],
  ["test-support/epic-20261104/match.ts", ["lockedMatchPageElement"]],
  [
    "test-support/epic-20261104/fixtures.ts",
    [
      "seedInviteForTest",
      "seedPurchaseForTest",
      "readConsentCheckedAtForTest",
      "ScreenId",
      "COPY_REVIEW_83_PATH",
      "loadCopyReview83",
    ],
  ],
  [
    "test-support/epic-20261104/checkout.ts",
    [
      "checkoutPageElement",
      "GuideEntryObservation",
      "observeGuideEntryForTest",
      "CheckoutSubmitObservation",
      "submitCheckoutForTest",
      "CHECKOUT_REQUEST_BASELINE_PATH",
    ],
  ],
  ["test-support/epic-20261104/screens.ts", ["screenTextForTest", "streamRouteForTest", "fetchOgImageForTest"]],
];

/** 원문 2절 블록 맨 끝 i18n 키 목록이다. 파일마다 ko 와 en 에 모두 있어야 한다. */
const I18N_KEY_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "i18n/epic-20261104-result.json",
    [
      "resultSectionGroups.self",
      "resultSectionGroups.timing",
      "resultSectionGroups.more",
      "resultHeader.titleWithName",
      "match.typeCardsHeading",
      "match.lockedScoreNote",
      "match.shareTitle",
      "match.shareKakao",
      "match.shareCopy",
      "match.shareNative",
      "match.loading",
    ],
  ],
  ["i18n/epic-20261104-checkout.json", ["guideCard.buttonLabel", "checkout.loading"]],
  [
    "i18n/epic-20261104-forms.json",
    ["formPrivacy.summary", "formPrivacy.policyLink", "invite.formTitleGuest", "invite.formTitleOwner", "invite.loading"],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

function valueAt(root: unknown, dottedKey: string): unknown {
  return dottedKey.split(".").reduce<unknown>((node, key) => {
    return typeof node === "object" && node !== null ? (node as Record<string, unknown>)[key] : undefined;
  }, root);
}

describe("ADR-0029 6절 공개 이름", () => {
  it("표의 이름이 서로 겹치지 않는다", () => {
    const names = EXPORT_TABLE.flatMap(([, fileNames]) => fileNames);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });

  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readSource(file);
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it.each(I18N_KEY_TABLE)("%s 의 ko 와 en 에 표의 문구 키가 모두 있다", (file, keys) => {
    const dictionary = JSON.parse(readSource(file)) as Record<string, unknown>;
    const missing = ["ko", "en"].flatMap((locale) =>
      keys.filter((key) => typeof valueAt(dictionary[locale], key) !== "string").map((key) => `${locale}:${key}`),
    );
    expect(missing).toEqual([]);
  });
});

describe("ADR-0029 이 값을 정한 상수", () => {
  it("구획 묶음 순서와 결과 본문 직계 자식 순서가 원문과 같다", () => {
    expect(RESULT_SECTION_GROUP_ORDER).toEqual(["self", "timing", "more"]);
    expect(RESULT_BODY_CHILD_ORDER).toEqual([
      "ux.result_expectation_gap.01.type_block",
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.paid_slot",
      "ux.result_expectation_gap.02.section_list",
      "ux.result_expectation_gap.03.reaction_list",
    ]);
  });

  it("결제 화면 블록 순서가 원문과 같다", () => {
    expect(CHECKOUT_BLOCK_ORDER).toEqual([
      "ux.epic_20261104.04.product_info",
      "ux.epic_20261104.04.preview_card",
      "ux.epic_20261102.04.notice_fold",
      "ux.epic_20261102.04.refund_link",
      "ux.epic_20261102.04.restriction_sentence",
      "ux.open_to_unlock.04.consent_label",
      "ux.open_to_unlock.04.pay_button",
    ]);
  });

  it("파스텔 색 토큰 열 개가 원문과 같다", () => {
    expect(PASTEL_TOKENS).toEqual({
      ink: "#fbf7f2",
      inkSoft: "#f5eee8",
      card: "#ffffff",
      line: "#ece2da",
      gold: "#b4475f",
      goldSoft: "#8f3550",
      text: "#2e2530",
      muted: "#6e6169",
      lilac: "#ebe4f7",
      peach: "#fce6dc",
    });
  });

  it("투자 자산 이름 다섯과 첫 화면 점검 크기 둘이 원문과 같다", () => {
    expect(INVESTMENT_ASSET_TERMS).toEqual(["주식", "코인", "부동산", "펀드", "채권"]);
    expect(FIRST_VIEW_SIZES).toEqual([
      { width: 375, height: 667 },
      { width: 1280, height: 800 },
    ]);
  });

  it("사이트 테마 목록은 라이트 한 벌이다", () => {
    expect(SITE_THEMES).toEqual(["light"]);
  });

  it("새 판이 서는 시각이 원문과 같다", () => {
    expect(HAEYO_EDITION_LIVE_AT).toBe("2026-12-31T23:00:00+09:00");
  });

  it("법 고지 판 목록은 liveAt 오름차순이고 첫 판은 두 상품 모두 지금 문구다", () => {
    const [first, second] = CHECKOUT_LEGAL_EDITIONS;
    expect(CHECKOUT_LEGAL_EDITIONS.map((edition) => edition.id)).toEqual(["open-to-unlock", "haeyo-2026"]);
    expect(Date.parse(first!.liveAt)).toBeLessThan(Date.parse(second!.liveAt));
    expect(second!.liveAt).toBe(HAEYO_EDITION_LIVE_AT);
    expect(first!.messages["luck-deep"]).toBe(OPEN_STEP_CHECKOUT_MESSAGES_KO);
    expect(first!.messages["match-deep"]).toBe(OPEN_STEP_CHECKOUT_MESSAGES_KO);
  });

  it("시험 도우미가 읽는 파일 경로 셋이 구현 문서가 정한 값과 같다", () => {
    expect(COPY_REVIEW_83_PATH).toBe("apps/web/test-support/copy-review-83.json");
    expect(readSource("test-support/epic-20261104/checkout.ts")).toContain(
      'CHECKOUT_REQUEST_BASELINE_PATH = "test/acceptance/epic-20261104/__golden__/checkout-request.json"',
    );
    expect(readSource("test-support/epic-20261104/forms.ts")).toContain(
      'FORM_FIELD_BASELINE_PATH = "test/acceptance/epic-20261104/__golden__/form-fields.json"',
    );
  });
});
