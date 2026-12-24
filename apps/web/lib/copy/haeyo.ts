/**
 * 해요체 점검용 화면 문장 목록과 합쇼체 끝맺음 찾기 (ADR-0029 6절). 부수 효과가 없다.
 *
 * `scripts/qa/haeyo-check.ts` 가 평 node 로도 이 모듈을 읽는다. 그래서 `@/` 별칭 대신 상대 경로로 import 한다.
 * 확장자 없는 상대 경로와 JSON 은 그 스크립트가 거는 `scripts/ops/alias-hook.mjs` 가 푼다.
 */
import { pack } from "@crossfate/narrate";

import { AD_UNLOCK_MESSAGES_KO } from "../../components/ad-unlock/messages";
import { CHECKOUT_LEGAL_MESSAGES_HAEYO_KO } from "../../components/open-step/legal-editions";
import { OPEN_STEP_CHECKOUT_MESSAGES_KO } from "../../components/open-step/checkout-messages";
import { HOME_FEATURE_COPY_KO } from "../../components/home/jogakbo-copy";
import { HOME_MESSAGES_KO } from "../../components/home/messages";
import { HOME_OMIKUJI_ENTRY_COPY_KO } from "../../components/home/omikuji-entry";
import {
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
  OMIKUJI_SLIP_FRAME_COPY_KO,
  OMIKUJI_SLIP_RESULT_COPY_KO,
} from "../../components/omikuji/copy";
import { START_INTENT_MESSAGES } from "../../components/start-intent/messages";
import { OMIKUJI_VERSES_KO } from "../../content/omikuji/verses.ko";
import { TYPE_PAGE_COPY_KO, TYPE_PAGE_UI_COPY_KO } from "../../content/type-pages/type-pages.ko";
import {
  LOTTO_NOTE_KO,
  WEEK_AREA_MESSAGES_KO,
  WEEK_DEEP_TITLES_KO,
  YEAR_AREA_MESSAGES_KO,
  YEAR_MATCH_TITLE_KO,
  periodCheckoutMessagesKo,
  periodDeepMessagesKo,
} from "../../components/fortune-calendar/messages";
import {
  GROUP_AREA_MESSAGES_KO,
  GROUP_PAGE_MESSAGES_KO,
  JOIN_MESSAGES_KO,
  JOIN_VISIBILITY_NOTICE_KO,
  KEPT_PANEL_MESSAGES_KO,
  LINK_ACTION_MESSAGES_KO,
} from "../../components/fortune-calendar/group-messages";
import blocked from "../../i18n/blocked.json";
import epicCheckout from "../../i18n/epic-20261104-checkout.json";
import epicForms from "../../i18n/epic-20261104-forms.json";
import epicResult from "../../i18n/epic-20261104-result.json";
import koCompares from "../../i18n/ko/compares.json";
import koFaq from "../../i18n/ko/faq.json";
import koFrame from "../../i18n/ko/frame.json";
import koHomeJogakbo from "../../i18n/ko/home-jogakbo.json";
import koSystems from "../../i18n/ko/systems.json";
import koUi from "../../i18n/ko/ui.json";
import openStepCheckout from "../../i18n/open-step-checkout.json";
import openStep from "../../i18n/open-step.json";
import resultLayout from "../../i18n/result-layout.json";
import resultReaction from "../../i18n/result-reaction.json";
import resultTiming from "../../i18n/result-timing.json";
import sale from "../../i18n/sale.json";
import { splitFortuneSentences } from "../../server/result-view/fortune-summary";
import { listKoreanResultSentences } from "../../server/results/korean-sentences";
import { OMIKUJI_SLIP_GRADE_LABELS } from "@/content/omikuji/slips.ko";
import { RECEIPT_DELIVERY_METHOD_KO, RECEIPT_WITHDRAWAL_KO } from "../receipt";

export interface ScreenSentence {
  source: string;
  key: string;
  text: string;
}

/** 함수 칸 이름마다 불러 볼 견본 인자 목록이다. 한 칸을 여러 번 부르면 갈래마다 다른 글이 나온다. */
type SampleArgs = Readonly<Record<string, readonly (readonly unknown[])[]>>;

function argLabel(arg: unknown): string {
  return arg instanceof Date ? arg.toISOString() : String(arg);
}

/**
 * 문자열이면 한 줄로 담고 배열·객체는 안으로 들어간다. 함수 칸은 `samples` 의 견본 인자로 불러 key 에 인자를 적는다.
 * 견본 인자가 없는 함수 칸을 만나면 던진다. 새 함수 칸이 목록에서 조용히 빠지지 않게 하려는 것이다.
 */
function collect(out: ScreenSentence[], source: string, key: string, name: string, value: unknown, samples: SampleArgs = {}): void {
  if (typeof value === "string") {
    if (value !== "") out.push({ source, key, text: value });
    return;
  }
  if (typeof value === "function") {
    const argLists = samples[name];
    if (argLists === undefined) throw new Error(`견본 인자가 없는 문구 함수다: ${source}:${key}`);
    for (const args of argLists) {
      const called = (value as (...params: readonly unknown[]) => unknown)(...args);
      collect(out, source, `${key}(${args.map(argLabel).join(", ")})`, name, called, samples);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collect(out, source, `${key}[${index}]`, name, item, samples));
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [childName, child] of Object.entries(value)) {
      collect(out, source, key === "" ? childName : `${key}.${childName}`, childName, child, samples);
    }
  }
}

/** `{ ko, en }` 꼴 문구 파일 가운데 한국어 쪽만 모은다. */
const KO_KEYED_FILES: readonly (readonly [string, { ko: unknown }])[] = [
  ["apps/web/i18n/open-step.json", openStep],
  ["apps/web/i18n/open-step-checkout.json", openStepCheckout],
  ["apps/web/i18n/result-layout.json", resultLayout],
  ["apps/web/i18n/result-reaction.json", resultReaction],
  ["apps/web/i18n/result-timing.json", resultTiming],
  ["apps/web/i18n/sale.json", sale],
  ["apps/web/i18n/epic-20261104-result.json", epicResult],
  ["apps/web/i18n/epic-20261104-forms.json", epicForms],
  ["apps/web/i18n/epic-20261104-checkout.json", epicCheckout],
];

const KO_DIRECTORY_FILES: readonly (readonly [string, unknown])[] = [
  ["apps/web/i18n/ko/ui.json", koUi],
  ["apps/web/i18n/ko/faq.json", koFaq],
  ["apps/web/i18n/ko/systems.json", koSystems],
  ["apps/web/i18n/ko/compares.json", koCompares],
  ["apps/web/i18n/ko/frame.json", koFrame],
  ["apps/web/i18n/ko/home-jogakbo.json", koHomeJogakbo],
];

const SAMPLE_DATE = new Date("2026-11-13T12:00:00+09:00");
const SAMPLE_YEAR = 2026;

const CALENDAR_SOURCE = "apps/web/components/fortune-calendar/messages.ts";
const GROUP_SOURCE = "apps/web/components/fortune-calendar/group-messages.ts";
const TYPE_PAGE_SOURCE = "apps/web/content/type-pages/type-pages.ko.ts";

/** 이번 주·올해·그룹 상세의 견본 기간 키와 지난 기간 키다. */
const PERIOD_SAMPLES = [
  ["week-deep", "2026-11-09", "2026-11-02"],
  ["year-deep", "2026", "2025"],
  ["group-deep", "2026", "2025"],
] as const;

const GROUP_SAMPLES: SampleArgs = {
  linkLabel: [[SAMPLE_DATE]],
  selfLabel: [[1]],
  memberLabel: [[2]],
  overallScore: [[80]],
  yearLine: [[SAMPLE_YEAR, "(올해 한 줄)"]],
  axisLine: [["(축 이름)", 70]],
  tipsTitle: [[SAMPLE_YEAR]],
  tipsIntro: [[SAMPLE_YEAR]],
  title: [[SAMPLE_YEAR]],
  groupLine: [
    [SAMPLE_DATE, "deleted"],
    [SAMPLE_DATE, "left"],
  ],
  reasonNotice: [["deleted"], ["left"]],
};

function collectCalendar(out: ScreenSentence[]): void {
  collect(out, CALENDAR_SOURCE, "WEEK_DEEP_TITLES_KO", "WEEK_DEEP_TITLES_KO", WEEK_DEEP_TITLES_KO);
  collect(out, CALENDAR_SOURCE, "LOTTO_NOTE_KO", "LOTTO_NOTE_KO", LOTTO_NOTE_KO);
  collect(out, CALENDAR_SOURCE, "WEEK_AREA_MESSAGES_KO", "", WEEK_AREA_MESSAGES_KO, { nextChange: [["2026-11-16"]] });
  collect(out, CALENDAR_SOURCE, "YEAR_AREA_MESSAGES_KO", "", YEAR_AREA_MESSAGES_KO, {
    title: [[SAMPLE_YEAR]],
    nextChange: [[SAMPLE_YEAR + 1]],
  });
  collect(out, CALENDAR_SOURCE, "YEAR_MATCH_TITLE_KO", "YEAR_MATCH_TITLE_KO", YEAR_MATCH_TITLE_KO, {
    YEAR_MATCH_TITLE_KO: [[SAMPLE_YEAR]],
  });
  for (const [product, periodKey, pastKey] of PERIOD_SAMPLES) {
    for (const isCurrent of [true, false]) {
      collect(
        out,
        CALENDAR_SOURCE,
        `periodDeepMessagesKo(${product}, ${periodKey}, ${isCurrent})`,
        "",
        periodDeepMessagesKo(product, periodKey, isCurrent),
        { pastItem: [[pastKey]] },
      );
    }
    collect(out, CALENDAR_SOURCE, `periodCheckoutMessagesKo(${product}, ${periodKey})`, "", periodCheckoutMessagesKo(product, periodKey));
  }
}

function collectGroup(out: ScreenSentence[]): void {
  const messages: readonly (readonly [string, unknown])[] = [
    ["GROUP_AREA_MESSAGES_KO", GROUP_AREA_MESSAGES_KO],
    ["LINK_ACTION_MESSAGES_KO", LINK_ACTION_MESSAGES_KO],
    ["JOIN_MESSAGES_KO", JOIN_MESSAGES_KO],
    ["JOIN_VISIBILITY_NOTICE_KO", JOIN_VISIBILITY_NOTICE_KO],
    ["GROUP_PAGE_MESSAGES_KO", GROUP_PAGE_MESSAGES_KO],
    ["KEPT_PANEL_MESSAGES_KO", KEPT_PANEL_MESSAGES_KO],
  ];
  for (const [name, value] of messages) collect(out, GROUP_SOURCE, name, "", value, GROUP_SAMPLES);
}

function collectLegalNotices(out: ScreenSentence[]): void {
  collect(out, "apps/web/components/open-step/checkout-messages.ts", "OPEN_STEP_CHECKOUT_MESSAGES_KO", "", OPEN_STEP_CHECKOUT_MESSAGES_KO);
  collect(
    out,
    "apps/web/components/open-step/legal-editions.ts",
    "CHECKOUT_LEGAL_MESSAGES_HAEYO_KO",
    "",
    CHECKOUT_LEGAL_MESSAGES_HAEYO_KO,
  );
  collect(out, "apps/web/lib/receipt.ts", "RECEIPT_WITHDRAWAL_KO", "", RECEIPT_WITHDRAWAL_KO);
  collect(out, "apps/web/lib/receipt.ts", "RECEIPT_DELIVERY_METHOD_KO", "", RECEIPT_DELIVERY_METHOD_KO);
}

const OMIKUJI_COPY_SOURCE = "apps/web/components/omikuji/copy.ts";
const OMIKUJI_VERSES_SOURCE = "apps/web/content/omikuji/verses.ko.ts";
/** 공유 페이지 제목·설명 함수에 줄 일곱 단계 이름이다. 이 스크립트가 평 node 로 읽으므로 grades.ts 를 값으로 가져오지 않고 글자로 든다. */
const OMIKUJI_GRADE_NAME_SAMPLES: readonly string[] = ["대운", "중운", "소운", "보통", "소흉", "중흉", "대흉"];

/** 산통 뽑기 화면들의 고정 문구와 문구 풀의 풀이·오늘 해 볼 일이다. 시조 세 줄은 시조 말투라 담지 않는다(ADR-0035 2.5). */
function collectOmikuji(out: ScreenSentence[]): void {
  collect(out, OMIKUJI_COPY_SOURCE, "OMIKUJI_DRAW_COPY_KO", "", OMIKUJI_DRAW_COPY_KO, { remaining: [[0], [1], [2], [3]] });
  collect(out, OMIKUJI_COPY_SOURCE, "OMIKUJI_RESULT_COPY_KO", "", OMIKUJI_RESULT_COPY_KO, {
    ordinal: [[1], [2], [3]],
    redraw: [[1], [2]],
  });
  // 쪽지 판 틀 글은 옛 결과 문구와 두 줄만 달라 그 두 줄만 더한다.
  const { saveNote, shareBoxLabel } = OMIKUJI_SLIP_FRAME_COPY_KO;
  collect(out, OMIKUJI_COPY_SOURCE, "OMIKUJI_SLIP_FRAME_COPY_KO", "", { saveNote, shareBoxLabel });
  collect(out, OMIKUJI_COPY_SOURCE, "OMIKUJI_SLIP_RESULT_COPY_KO", "", OMIKUJI_SLIP_RESULT_COPY_KO);
  collect(out, OMIKUJI_COPY_SOURCE, "OMIKUJI_SHARED_COPY_KO", "", OMIKUJI_SHARED_COPY_KO, {
    pageTitle: OMIKUJI_GRADE_NAME_SAMPLES.map((name) => [name]),
    slipDescription: Object.values(OMIKUJI_SLIP_GRADE_LABELS).map((label) => [label.ko]),
    description: OMIKUJI_GRADE_NAME_SAMPLES.map((name) => [name]),
  });
  for (const [grade, verses] of Object.entries(OMIKUJI_VERSES_KO)) {
    for (const verse of verses) {
      collect(out, OMIKUJI_VERSES_SOURCE, `${grade}#${verse.no}.reading`, "", verse.reading);
      collect(out, OMIKUJI_VERSES_SOURCE, `${grade}#${verse.no}.todo`, "", verse.todo);
    }
  }
}

function collectNarrate(out: ScreenSentence[]): void {
  for (const [file, dictionary] of Object.entries(pack("ko"))) {
    collect(out, `packages/narrate/src/locales/ko/${file}.json`, "", "", dictionary);
  }
  // 사전 값과 글이 같은 문장은 이미 위에서 담았다. 틀을 채워 완성한 문장(`rendered:`)만 더한다.
  for (const sentence of listKoreanResultSentences()) {
    if (sentence.key.startsWith("rendered:")) {
      out.push({ source: "apps/web/server/results/korean-sentences.ts", key: sentence.key, text: sentence.text });
    }
  }
}

/**
 * 한국어 화면 문장 전체다. 한 값은 쪼개지 않고 통째로 낸다. 약관 본문(`LEGAL_BODY_SOURCES`)은 모으지 않는다.
 * 같은 출처·키는 한 번만 낸다.
 */
export async function listKoreanScreenSentences(): Promise<readonly ScreenSentence[]> {
  const out: ScreenSentence[] = [];
  for (const [source, dictionary] of KO_DIRECTORY_FILES) collect(out, source, "", "", dictionary);
  for (const [source, dictionary] of KO_KEYED_FILES) collect(out, source, "", "", dictionary.ko);
  blocked.lines.forEach((line, index) => {
    if (line.lang === "ko") collect(out, "apps/web/i18n/blocked.json", `lines[${index}].text`, "", line.text);
  });
  collect(out, "apps/web/components/home/messages.ts", "HOME_MESSAGES_KO", "", HOME_MESSAGES_KO);
  collect(out, "apps/web/components/home/jogakbo-copy.ts", "HOME_FEATURE_COPY_KO", "", HOME_FEATURE_COPY_KO);
  collect(out, "apps/web/components/home/omikuji-entry.ts", "HOME_OMIKUJI_ENTRY_COPY_KO", "", HOME_OMIKUJI_ENTRY_COPY_KO);
  collect(out, "apps/web/components/start-intent/messages.ts", "START_INTENT_MESSAGES.ko", "", START_INTENT_MESSAGES.ko);
  collect(out, TYPE_PAGE_SOURCE, "TYPE_PAGE_COPY_KO", "", TYPE_PAGE_COPY_KO);
  collect(out, TYPE_PAGE_SOURCE, "TYPE_PAGE_UI_COPY_KO", "", TYPE_PAGE_UI_COPY_KO);
  collectCalendar(out);
  collectGroup(out);
  collectLegalNotices(out);
  collectOmikuji(out);
  collect(out, "apps/web/components/ad-unlock/messages.ts", "AD_UNLOCK_MESSAGES_KO", "", AD_UNLOCK_MESSAGES_KO);
  collectNarrate(out);

  const seen = new Set<string>();
  return out.filter((sentence) => {
    const id = `${sentence.source}:${sentence.key}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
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
