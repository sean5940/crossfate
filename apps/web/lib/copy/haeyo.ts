/**
 * 해요체 점검용 화면 문장 목록과 합쇼체 끝맺음 찾기 (ADR-0029 6절). 부수 효과가 없다.
 *
 * `scripts/qa/haeyo-check.ts` 가 평 node 로도 이 모듈을 읽는다. 그래서 `@/` 별칭 대신 상대 경로로 import 한다.
 * 확장자 없는 상대 경로와 JSON 은 그 스크립트가 거는 `scripts/ops/alias-hook.mjs` 가 푼다.
 */
import { splitFortuneSentences } from "../../server/result-view/fortune-summary";

export interface ScreenSentence {
  source: string;
  key: string;
  text: string;
}

/** 스텁이다. 화면 문장을 모으는 일은 이후 task 가 채운다. */
export async function listKoreanScreenSentences(): Promise<readonly ScreenSentence[]> {
  return [];
}

/** 약관, 처리방침, 환불 정책 본문 파일과 `privacyGa4.*` 키 앞머리다. 화면 문장 목록은 여기서 아무것도 모으지 않는다. */
export const LEGAL_BODY_SOURCES: readonly string[] = ["apps/web/i18n/legal/", "apps/web/i18n/privacy-ga4.json", "privacyGa4."];

export interface FormalEnding {
  sentence: string;
  matched: string;
}

/** 문장 끝에서 떼는 끝 부호·닫는 부호·공백이다. */
const TRAILING_MARKS = /[.?!…~"'”’)\]」』\s]+$/u;

const FIXED_FORMAL_ENDINGS = ["습니다", "습니까", "십시오"] as const;

/** 한글 음절의 받침이 ㅂ 인가. 받침 번호 17 이 ㅂ 이다. */
function hasBieupFinal(syllable: string): boolean {
  const offset = syllable.charCodeAt(0) - 0xac00;
  return offset >= 0 && offset < 11172 && offset % 28 === 17;
}

/**
 * 글을 문장으로 나눠 끝이 합쇼체인 문장을 낸다. HTML 태그는 지우고 본다.
 * 끝 부호를 뗀 끝이 「습니다」·「습니까」·「십시오」 이거나 받침 ㅂ 음절 뒤 「니다」·「니까」(입니다·합니다 꼴)면 위반이다.
 */
export function findFormalEndings(text: string): readonly FormalEnding[] {
  return splitFortuneSentences(text.replace(/<[^>]*>/g, "")).flatMap((sentence): FormalEnding[] => {
    const tail = sentence.replace(TRAILING_MARKS, "");
    const fixed = FIXED_FORMAL_ENDINGS.find((ending) => tail.endsWith(ending));
    if (fixed !== undefined) return [{ sentence, matched: fixed }];
    const lastThree = tail.slice(-3);
    if (lastThree.length === 3 && (lastThree.endsWith("니다") || lastThree.endsWith("니까")) && hasBieupFinal(lastThree)) {
      return [{ sentence, matched: lastThree }];
    }
    return [];
  });
}

const OLD_LEGAL_EDITION_REASON = "법 고지 옛 판, 동의 기록 읽기와 뜻 대조에만 쓰인다";

const OLD_LEGAL_EDITION_SLOTS = ["deliveryMethod", "withdrawalNotice", "anyoneOpensNotice", "consentLabel"] as const;

/**
 * 합쇼체로 남겨 두는 글이다. 결제 화면 법 고지 옛 판(`open-to-unlock`) 네 칸만 둔다.
 * 같은 글이 메시지 상수와 문구 파일 두 출처로 목록에 들어오므로 둘 다 적는다.
 */
export const HAEYO_ALLOWLIST: readonly { source: string; key: string; reason: string }[] = [
  ...OLD_LEGAL_EDITION_SLOTS.map((slot) => ({
    source: "apps/web/components/open-step/checkout-messages.ts",
    key: `OPEN_STEP_CHECKOUT_MESSAGES_KO.${slot}`,
    reason: OLD_LEGAL_EDITION_REASON,
  })),
  ...OLD_LEGAL_EDITION_SLOTS.map((slot) => ({
    source: "apps/web/i18n/open-step-checkout.json",
    key: `openStepCheckout.${slot}`,
    reason: OLD_LEGAL_EDITION_REASON,
  })),
];

export interface FormalViolation {
  source: string;
  key: string;
  matched: string;
}

/** 허용 목록 밖 문장의 합쇼체 끝맺음을 문장 하나에 끝맺음 하나씩 낸다. */
export function listFormalViolations(
  sentences: readonly ScreenSentence[],
  allowlist: readonly { source: string; key: string }[] = HAEYO_ALLOWLIST,
): readonly FormalViolation[] {
  const allowed = new Set(allowlist.map((entry) => `${entry.source}:${entry.key}`));
  return sentences
    .filter((sentence) => !allowed.has(`${sentence.source}:${sentence.key}`))
    .flatMap((sentence) => findFormalEndings(sentence.text).map(({ matched }) => ({ source: sentence.source, key: sentence.key, matched })));
}
