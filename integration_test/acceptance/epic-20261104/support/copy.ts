/**
 * epic-20261104 인수 테스트가 기대값으로 쓰는 문구 상수다.
 * 값은 `context/TASK-0d.md` 4절(화면 명세 3절 문구 발췌)에서 글자 그대로 옮겼다. 구현 상수를 읽어 만들지 않는다.
 * 원문과 다르면 원문이 이긴다. 4절 글과 같은지는 `env:` 시험이 `readCopySpec()` 으로 파일을 읽어 견준다.
 *
 * - 템플릿 자리(`{닉네임}`·`{nickname}`)는 원문 꼴 그대로 둔다.
 * - 영어 판 마지막 항목(`Check our match`·`Share via another app`)은 원문 목록 끝의 마침표를 문장 부호로 보지 않고 뗐다.
 *   원문이 이 둘에 마침표를 의도했다면 구현 task 가 알려 주고 이 두 줄만 고친다.
 * - match-deep 누구나 열기 문장은 원문이 「지금 문장에서 끝만 바꾼다」 라 상수를 두지 않는다.
 *   `copy-heads.ts` 의 `assertLegalCopy` 가 운영 상수끼리 견준다.
 * - 영수증 청약철회 칸 문장은 결제 화면 청약철회 안내와 같은 글이다. 일부러 따로 적어 `env:` 시험이 둘이 같은지 본다.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** 원문 사본의 저장소 기준 경로다. */
export const COPY_SPEC_PATH = ".planning/epics/epic-20261104/context/TASK-0d.md";

/** 결과 화면(UX-03) 문구다. 영어 판은 원문에 일곱 줄뿐이다. */
export const RESULT_COPY = {
  ko: {
    titleTemplate: "{닉네임}님의 운세",
    typeLink: "유형 풀이 보기",
    guideCardPrice: "1,000원 (부가세 포함)",
    guideCardButton: "미리보기 보고 열기",
    stickyBuyButton: "미리보기 보고 열기",
    stickyProductLine: "인생 흐름 상세 리포트 1,000원",
    sectionGroups: { self: "나는 어떤 사람", timing: "시기", more: "더 보기" },
    nextPrimaryButton: "궁합 보러 가기",
    loading: "결과를 불러오고 있어요",
  },
  en: {
    titleTemplate: "Your fortune, {nickname}",
    typeLink: "See your type",
    guideCardButton: "Preview and unlock",
    sectionGroups: { self: "About you", timing: "Timing", more: "More" },
    nextPrimaryButton: "Check our match",
  },
} as const;

/**
 * 결과 화면 끝 「이 결과 지우기」 요소의 글이다(ko). 원문은 context/TASK-26.md 4절의 화면 명세 3절 문구 표다.
 * 원문 사본이 `COPY_SPEC_PATH` 와 달라 `ALL_COPY` 에 넣지 않는다(env 시험의 원문 대조와 개수 단언은 그 사본만 본다).
 */
export const RESULT_DELETE_TEXT = "이 결과 지우기";

/** 결제 화면(UX-04) 문구다. */
export const CHECKOUT_COPY = {
  productName: "인생 흐름 상세 리포트",
  price: "1,000원 (부가세 포함)",
  previewDesc: "리포트의 한 부분을 그대로 보여 드려요. 나머지도 같은 구성으로 이어져요.",
  previewTitle: "미리보기",
  loading: "결제 화면을 준비하고 있어요",
  minorNotice: "만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.",
  restrictionSentence: "열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.",
  consentLabel: "열어보기를 누르면 리포트 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.",
  foldOpen: "결제 전 안내 더 보기",
  foldClose: "접기",
  foldHeadings: { deliveryMethod: "제공 방법", withdrawal: "청약철회 안내", anyoneOpens: "누가 열 수 있나요" },
  deliveryMethod: {
    luckDeep: "결제가 확인되면 결과 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.",
    matchDeep: "결제가 확인되면 궁합 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.",
  },
  withdrawalNotice:
    "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드려요. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.",
  anyoneOpensLuckDeep:
    "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
  refundLink: "환불 정책 보기",
  payButton: "결제하기",
  termsLink: "이용약관",
} as const;

/** 영수증(UX-05) 문구다. */
export const RECEIPT_COPY = {
  deliveryMethod: "결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이고, 열어보기를 눌러야 리포트 본문이 열려요. 열어보기를 누르는 때 리포트 제공이 시작돼요.",
  withdrawalLabel: "청약철회",
  withdrawalText:
    "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드려요. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.",
} as const;

/** 초대(UX-06) 문구다. */
export const INVITE_COPY = {
  titleGuest: "내 생년월일",
  titleOwner: "상대 생년월일",
  privacySummary: "넣은 정보는 결과를 보여 주는 데 쓰고 해외 서버에 3년 보관해요.",
  privacyLink: "개인정보처리방침",
  submit: "궁합 보기",
  sendLinkBox: "상대에게 보낼 링크",
  share: "공유",
  copy: "링크 복사",
  loading: "초대를 불러오고 있어요",
} as const;

/** 생년월일(UX-02) 문구다. 개인정보 한 줄 요약과 처리방침 링크는 초대와 같은 글이다. */
export const BIRTH_COPY = {
  privacySummary: "넣은 정보는 결과를 보여 주는 데 쓰고 해외 서버에 3년 보관해요.",
  privacyLink: "개인정보처리방침",
  submit: "내 운세 보기",
} as const;

/** 궁합(UX-07) 문구다. 결제 안내 카드 버튼·고정 구매 막대 버튼은 결과 화면과 같은 글이다. */
export const MATCH_COPY = {
  ko: {
    typeCardsHeading: "두 사람의 유형",
    lockedScoreNote: "궁합을 열면 점수와 총평이 나와요.",
    guideCardButton: "미리보기 보고 열기",
    stickyBuyButton: "미리보기 보고 열기",
    shareTitle: "상대에게 이 궁합 보내기",
    shareKakao: "카카오톡으로 보내기",
    shareCopy: "링크 복사",
    shareNative: "다른 앱으로 보내기",
    loading: "궁합을 불러오고 있어요",
  },
  en: {
    typeCardsHeading: "Your two types",
    lockedScoreNote: "Unlock to see your score and summary.",
    shareTitle: "Send this match",
    shareKakao: "Share on KakaoTalk",
    shareCopy: "Copy link",
    shareNative: "Share via another app",
  },
} as const;

/** 위 상수에서 문자열만 평탄화한 목록이다. 빈 문자열이 있는지 볼 때 쓴다. */
export function flattenCopyStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(flattenCopyStrings);
}

/** 문구 상수 전부다. 빈 문자열과 원문 일치를 세는 `env:` 시험이 쓴다. */
export const ALL_COPY = {
  RESULT_COPY,
  CHECKOUT_COPY,
  RECEIPT_COPY,
  INVITE_COPY,
  BIRTH_COPY,
  MATCH_COPY,
} as const;

/** `context/TASK-0d.md` 전문을 읽는다. 경로는 이 파일에서 저장소 루트로 올라가 푼다. */
export function readCopySpec(): string {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
  return readFileSync(resolve(root, COPY_SPEC_PATH), "utf8");
}
