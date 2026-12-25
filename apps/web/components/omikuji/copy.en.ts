/**
 * 영어 산통 뽑기 화면의 고정 문구다. 한국어 짝은 `copy.ts` 이고 언어로 고르는 일은 `copy-by-locale.ts` 가 한다.
 *
 * 한국어를 옮기지 않고 영어로 새로 썼다. 이름은 「Santong」과 「Korean fortune sticks」만 쓴다. 다른 나라의 뽑기 이름은 쓰지 않는다.
 * 뽑기 횟수는 한국 시간 0시에 다시 차므로 시각을 말하는 줄마다 한국 시간이라고 밝힌다.
 */

import type { DateKey } from "../../server/fortune-calendar/kst-period";
import type { OmikujiSlipGrade } from "../../content/omikuji/slips.ko";
import type { OmikujiDrawIndex, OmikujiGrade } from "../../server/omikuji/grades";

import type {
  OmikujiDrawCopy,
  OmikujiForeignCopySet,
  OmikujiHeadCopy,
  OmikujiResultCopy,
  OmikujiSharedCopy,
  OmikujiSlipResultCopy,
} from "./copy";

const ENTERTAINMENT_NOTE_EN = "For fun only. Make important decisions on your own.";

const OMIKUJI_BOX_LOADING_EN = "Bringing out the santong";

function stickNumberLabelEn(stickNo: number | string): string {
  return `Stick no. ${stickNo}`;
}

const OMIKUJI_DRAW_COPY_EN: OmikujiDrawCopy = {
  title: "Shake a Korean fortune stick",
  documentTitle: "Santong: Shake a Korean Fortune Stick, Free | Crossfate",
  intro:
    "Shake a santong, the stick box of Korean fortune tellers, and draw a fortune stick for today. Free, three times a day, with a short verse and ten readings.",
  remaining: (n) => (n === 1 ? "1 draw left today" : `${n} draws left today`),
  soundToggle: "Sound and vibration",
  wishHint: "Think of a wish while you shake.",
  gaugeLabel: "Shake meter",
  shakeStart: "Start shaking",
  shakePrompt: "Shake your phone to fill the meter",
  permissionNote: "When you tap Start shaking, your phone asks to use its motion sensor. The sensor readings never leave this device.",
  altHint: "Can't shake? Press and hold the button below until the meter is full.",
  holdButton: "Press and hold to draw",
  deniedNotice: "The motion sensor isn't available. You can draw just the same by holding the button below.",
  waiting: "Drawing your stick",
  failServer: "We couldn't get your stick. It didn't use up a draw.",
  failOffline: "You're offline, so we couldn't get your stick. It didn't use up a draw.",
  retry: "Try again",
  exhausted: "You've used all three draws for today. New draws open at midnight, Korea time.",
  lastResultLink: "See your last stick",
  lead: "A santong is the box of sticks that Korean fortune tellers shake to read good and bad luck. Shake this one and a single stick comes out, with one of ten fortunes, a short verse and ten readings for your day.",
  soundNote: "You'll hear a click when the stick comes out and another sound when the number shows.",
  entertainmentNote: ENTERTAINMENT_NOTE_EN,
  boxAlt: {
    idle: "A wooden santong with one stick showing at the top",
    waiting: "A wooden santong, still for a moment",
    exhausted: "A wooden santong at rest",
    failed: "A wooden santong set upright again",
  },
};

const OMIKUJI_HEAD_COPY_EN: OmikujiHeadCopy = {
  drawTitle: "Santong",
  drawBack: "Home",
  resultTitle: "Your stick",
  resultBack: "Back to the santong",
};

const ORDINAL_WORDS: Readonly<Record<OmikujiDrawIndex, string>> = { 1: "First", 2: "Second", 3: "Third" };

/** 옛 일곱 단계 결과의 틀 글이다. 시조와 풀이는 한국어 원문을 그대로 보인다. */
const OMIKUJI_RESULT_COPY_EN: OmikujiResultCopy = {
  ordinal: (n) => `${ORDINAL_WORDS[n]} draw today`,
  inkAlt: {
    daeun: "Ink painting of a morning sun above a pine on an eastern mountain",
    jungun: "Ink painting of a plum branch in bloom under a full moon",
    soun: "Ink painting of a few bamboo stems leaning in the wind",
    botong: "Ink painting of a stone bridge across still water",
    sohyung: "Ink painting of a mountain path winding up through thin mist",
    junghyung: "Ink painting of an empty chair under the eaves in the rain",
    daehyung: "Ink painting of a small lantern lit at the eaves under dark clouds",
  },
  todoPrefix: "To try today: ",
  saveButton: "Save as image",
  saveBusy: "Making your image",
  saveNote: "The image shows only the fortune, the picture, the verse and a line of the reading. No birth date, no wish.",
  saveDone: "Image saved",
  saveFailed: "We couldn't make the image. Please try once more.",
  shareBoxLabel: "Send this stick to a friend",
  shareButton: "Share",
  copyButton: "Copy link",
  copyDone: "Link copied",
  redraw: (n) => `Draw again (${n} left today)`,
  sajuLead: "Enter your birth date for a reading drawn from four traditions: Korean Saju, Western astrology, numerology and Thai astrology.",
  sajuCta: "See my birth date reading",
  imageFooter: "Crossfate crossfate.app",
  copyManualNote: "We couldn't copy the link for you. Select the address below and copy it.",
  copyManualFieldLabel: "Share link",
  notFoundTitle: "We couldn't find this stick",
  notFoundMessage: "The link may be wrong, or the stick may be too old and already deleted.",
  notFoundLink: "Draw your own stick",
  redrawPast: "Draw today's stick",
};

const OMIKUJI_SLIP_RESULT_COPY_EN: OmikujiSlipResultCopy = {
  documentTitle: "Your Santong Stick | Crossfate",
  itemListLabel: "Ten readings",
  itemListLabelLegacy: "Eight readings",
  poemHeading: "Your verse",
  entertainmentNote: ENTERTAINMENT_NOTE_EN,
  sajuLead:
    "Enter your birth date for a reading drawn from four traditions: Korean Saju, Western astrology, numerology and Thai astrology. All of it is free.",
  sajuCta: "See my birth date reading",
  nextDrawNote: "New draws open at midnight, Korea time.",
  opening: "Opening your stick",
  openFail: "We couldn't open this stick. Please try again in a moment.",
  openFailKept: "The draws you have left today haven't changed.",
  openRetry: "Try again",
  backToDraw: "Back to the santong",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** 날짜는 뽑은 한국 날짜 그대로다. 예: 'December 1'. */
function monthDay(kstDay: DateKey): string {
  const [, month, day] = kstDay.split("-");
  return `${MONTHS[Number(month) - 1] ?? ""} ${Number(day)}`;
}

/** 지난 날짜 쪽지의 날짜 줄이다. 예: 'Drawn on December 19'. */
function formatPastSlipLineEn(kstDay: DateKey): string {
  return `Drawn on ${monthDay(kstDay)}`;
}

/** 지난 날짜 옛 결과의 회차 줄이다. 예: 'First draw on November 26, 2026'. */
function formatPastRoundLineEn(kstDay: DateKey, drawIndex: OmikujiDrawIndex): string {
  return `${ORDINAL_WORDS[drawIndex]} draw on ${monthDay(kstDay)}, ${kstDay.slice(0, 4)}`;
}

/** 공유 화면의 날짜 줄이다. 예: 'Drawn on December 1, 2026'. */
function formatDrawDateEn(kstDay: DateKey): string {
  return `Drawn on ${monthDay(kstDay)}, ${kstDay.slice(0, 4)}`;
}

const OMIKUJI_SHARED_COPY_EN: OmikujiSharedCopy = {
  tryHint: "A santong is a Korean box of fortune sticks. Shake it to draw your own, free, three times a day. No birth date needed.",
  tryButton: "Shake my own stick",
  notFoundTitle: "We couldn't find this stick",
  notFoundMessage: "The link may be wrong, or the stick may be too old and already deleted.",
  notFoundLink: "Draw your own stick",
  pageTitle: (gradeName) => `I drew ${gradeName} from a Korean Santong | Crossfate`,
  description: (gradeName) => `A Korean fortune stick came out as ${gradeName}. Shake the santong and draw your own, free.`,
  slipDescription: (gradeName) => `A Korean fortune stick came out as ${gradeName}. Shake the santong and draw your own, free.`,
  previewFooter: "Crossfate crossfate.app",
};

/** 옛 일곱 단계의 영어 이름이다. 열 등급 이름은 `content/expressions/omikuji.en.ts` 에 있다. */
const OMIKUJI_LEGACY_GRADE_NAMES_EN: Readonly<Record<OmikujiGrade, string>> = {
  daeun: "Great fortune",
  jungun: "Good fortune",
  soun: "Small fortune",
  botong: "Calm fortune",
  sohyung: "Small misfortune",
  junghyung: "Misfortune",
  daehyung: "Great misfortune",
};

/** 한글 낙관 아래에 읽는 법으로 적는 로마자다(국어의 로마자 표기법). */
const OMIKUJI_GRADE_ROMAN: Readonly<Record<OmikujiSlipGrade, string>> = {
  daikichi: "daegil",
  kichi: "gil",
  chukichi: "junggil",
  shokichi: "sogil",
  hankichi: "gilhyung sangban",
  suekichi: "seonhyung hugil",
  sueshokichi: "pyeong",
  shokyo: "sohyung",
  kyo: "hyung",
  daikyo: "daehyung",
};

export const OMIKUJI_COPY_EN: OmikujiForeignCopySet = {
  draw: OMIKUJI_DRAW_COPY_EN,
  head: OMIKUJI_HEAD_COPY_EN,
  boxLoading: OMIKUJI_BOX_LOADING_EN,
  result: OMIKUJI_RESULT_COPY_EN,
  slipFrame: OMIKUJI_RESULT_COPY_EN,
  slipResult: OMIKUJI_SLIP_RESULT_COPY_EN,
  shared: OMIKUJI_SHARED_COPY_EN,
  stickNumber: stickNumberLabelEn,
  pastSlipLine: formatPastSlipLineEn,
  pastRoundLine: formatPastRoundLineEn,
  drawDate: formatDrawDateEn,
  foreign: {
    readingLabel: "In Korean: ",
    gradeReading: OMIKUJI_GRADE_ROMAN,
    readingLang: "ko-Latn",
    gradeScene: {
      daikichi: "the sun rising over a ridge under a patchwork sky",
      kichi: "a round sun high above two peaks in a gold sky",
      chukichi: "a round sun to the left of a large mountain in a gold sky",
      shokichi: "a small sun just above a low hill in a gold sky",
      hankichi: "the sun where a gold sky meets a blue one",
      suekichi: "the sun coming out behind a hill on the right, with blue sky on the left",
      sueshokichi: "a low sun in a pale sky over a flat field",
      shokyo: "the sun half hidden behind a peak on the left in a pale blue sky",
      kyo: "the sun half hidden between two mountains in a deep blue sky",
      daikyo: "one large mountain half covering the sun in a dark blue sky",
    },
    legacyGradeNames: OMIKUJI_LEGACY_GRADE_NAMES_EN,
    legacyNote: "This stick comes from an older set written only in Korean, so its verse and reading are shown in Korean.",
    shareText: (gradeName) => `I shook a Korean santong and drew ${gradeName}. Your turn:`,
    image: { heading: "Korean fortune sticks", brand: "Crossfate", invite: ["Shake", "a Santong"], cta: "Shake your own, free" },
  },
};
