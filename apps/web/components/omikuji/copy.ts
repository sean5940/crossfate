/**
 * 뽑기 화면과 결과 화면의 고정 문구다 (ADR-0035 2.5·6절). 값은 두 화면 명세 3절 표와 글자까지 같다.
 *
 * 한국어에서만 그리므로 메시지 사전에 두지 않는다. `scripts/qa/haeyo-check.ts` 가 평 node 로도 읽으므로
 * 타입만 `import type` 으로 가져온다.
 */

import type { DateKey } from "../../server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex, OmikujiGrade } from "../../server/omikuji/grades";

export interface OmikujiDrawCopy {
  title: string;
  intro: string;
  remaining(n: 0 | 1 | 2 | 3): string;
  soundToggle: "소리·진동 켜기";
  wishHint: string;
  gaugeLabel: string;
  shakeStart: string;
  shakePrompt: string;
  permissionNote: string;
  altHint: string;
  holdButton: string;
  deniedNotice: string;
  waiting: string;
  failServer: string;
  failOffline: string;
  retry: string;
  exhausted: string;
  lastResultLink: string;
  /** 화면에 보이는 소개다(UX-epic-20261220-01). 메타 설명·구조화 데이터는 `intro` 를 그대로 쓴다. */
  lead: string;
  /** 소리 안내 한 줄이다. 소리를 켜면 상자 판에서 딸깍·열림 두 소리가 난다. */
  soundNote: string;
  /** 오락 목적 안내다. */
  entertainmentNote: string;
  /** SVG 상자의 대체 텍스트다. */
  boxAlt: string;
  /** SVG 상자 가운데 면에 세로로 쓰는 글씨다. 두 글자다. */
  boxLabel: string;
}

/**
 * 막대 번호 표시 「第 NN 番」 이다(UX-epic-20261220-01). 한자(제·번)는 코드 점 이스케이프로 적는다.
 * 문장이 아니라 번호 꼴이라 해요체 문구 목록에 들지 않게 문구 객체 밖에 둔다.
 */
export function stickNumberLabel(stickNo: number): string {
  return `\u7b2c ${stickNo} \u756a`;
}

/** 상자에서 나온 막대에 적을 번호 글이다(ADR-0075 6절). 아직 부르는 화면이 없는 스텁이다. */
export function stickFaceLabel(stickNo: number): string {
  void stickNo;
  return "";
}

/** 한국어 뽑기 화면에 보이는 문자열의 키 목록이다(ADR-0075 6절). 키 꼴은 `test-support/omikuji-ko-strings.ts` 가 정한다. */
export const OMIKUJI_KO_VISIBLE_STRING_KEYS: readonly string[] = [];

export const OMIKUJI_DRAW_COPY_KO: OmikujiDrawCopy = {
  title: "흔들어 뽑는 오늘의 운세",
  intro:
    "하루 세 번, 폰을 흔들어 일곱 단계 운세 가운데 하나를 뽑아요. 결과는 수묵화 위 시조 한 수와 풀이로 보여 드려요.",
  remaining: (n) => `오늘 남은 뽑기 ${n}번`,
  soundToggle: "소리·진동 켜기",
  wishHint: "소원을 마음속으로 빌며 흔들어 주세요",
  gaugeLabel: "흔들기 게이지",
  shakeStart: "흔들기 시작",
  shakePrompt: "폰을 흔들어 게이지를 채워 주세요",
  permissionNote: "흔들기 시작을 누르면 휴대폰이 움직임 센서를 써도 되는지 물어요. 센서 값은 이 기기 밖으로 보내지 않아요.",
  altHint: "흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요.",
  holdButton: "꾹 눌러서 뽑기",
  deniedNotice: "움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요.",
  waiting: "뽑기를 받는 중이에요",
  failServer: "뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
  failOffline: "인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
  retry: "다시 시도",
  exhausted: "오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.",
  lastResultLink: "오늘 마지막 결과 다시 보기",
  lead: "하루 세 번, 오미쿠지 상자를 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소원부터 건강까지 여덟 항목 풀이로 보여 드려요.",
  soundNote: "막대가 나올 때 딸깍, 번호가 보일 때 열리는 소리가 나요.",
  entertainmentNote: "재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요.",
  boxAlt: "황동 마개를 씌운 육각 나무 오미쿠지 상자",
  boxLabel: "운세",
};

export interface OmikujiResultCopy {
  ordinal(n: OmikujiDrawIndex): string;
  inkAlt: Readonly<Record<OmikujiGrade, string>>;
  todoPrefix: "오늘 해 볼 일: ";
  saveButton: string;
  saveBusy: string;
  saveNote: string;
  saveDone: string;
  saveFailed: string;
  shareBoxLabel: string;
  shareButton: string;
  copyButton: string;
  copyDone: string;
  redraw(n: 1 | 2): string;
  sajuLead: string;
  sajuCta: string;
  imageFooter: "교차운세 crossfate.app";
  copyManualNote: string;
  copyManualFieldLabel: "공유 주소";
  notFoundTitle: string;
  notFoundMessage: string;
  notFoundLink: string;
  /** 지난 날짜 결과에서 횟수 없이 뽑기 화면으로 보내는 링크 글이다 (ADR-0044 2.2). 함수 칸이 아니라 문자열이다. */
  redrawPast: string;
}

const ORDINAL_WORDS: Readonly<Record<OmikujiDrawIndex, string>> = { 1: "첫", 2: "두", 3: "세" };

export const OMIKUJI_RESULT_COPY_KO: OmikujiResultCopy = {
  ordinal: (n) => `오늘 ${ORDINAL_WORDS[n]} 번째 뽑기`,
  inkAlt: {
    daeun: "대운 수묵화: 동쪽 산 소나무 위로 아침 해가 걸린 그림",
    jungun: "중운 수묵화: 보름달 아래 매화 가지가 핀 그림",
    soun: "소운 수묵화: 바람에 살짝 기운 대나무 몇 줄기 그림",
    botong: "보통 수묵화: 잔잔한 물 위 돌다리가 이어진 그림",
    sohyung: "소흉 수묵화: 옅은 안개 속 산길이 굽어 오르는 그림",
    junghyung: "중흉 수묵화: 비 내리는 처마 아래 빈 의자가 놓인 그림",
    daehyung: "대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림",
  },
  todoPrefix: "오늘 해 볼 일: ",
  saveButton: "이미지로 저장",
  saveBusy: "이미지를 만드는 중이에요",
  saveNote: "이미지에는 단계, 그림, 시조, 풀이 요약만 담겨요. 생년월일이나 소원은 담기지 않아요.",
  saveDone: "이미지를 저장했어요",
  saveFailed: "이미지를 만들지 못했어요. 한 번 더 눌러 주세요.",
  shareBoxLabel: "친구에게 이 결과 보내기",
  shareButton: "공유",
  copyButton: "링크 복사",
  copyDone: "링크를 복사했어요",
  redraw: (n) => `다시 뽑기(오늘 ${n}번 남음)`,
  sajuLead: "생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요.",
  sajuCta: "생년월일로 교차운세 보기",
  imageFooter: "교차운세 crossfate.app",
  copyManualNote: "링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.",
  copyManualFieldLabel: "공유 주소",
  notFoundTitle: "이 뽑기를 찾을 수 없어요",
  notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
  notFoundLink: "오늘의 운세 뽑으러 가기",
  redrawPast: "오늘의 운세 뽑으러 가기",
};

/**
 * 쪽지 판 결과 화면의 고정 문구다 (UX-epic-20261220-02). 저장·공유·다시 뽑기 문구는 `OMIKUJI_RESULT_COPY_KO` 를 함께 쓴다.
 * 번호 줄의 한자(제·번)는 UI 문구라 코드 점 이스케이프로 적는다.
 */
export interface OmikujiSlipResultCopy {
  stickLine(stickNo: number): string;
  itemListLabel: string;
  entertainmentNote: string;
  sajuLead: string;
  sajuCta: string;
}

export const OMIKUJI_SLIP_RESULT_COPY_KO: OmikujiSlipResultCopy = {
  stickLine: (stickNo) => `\u7b2c ${stickNo} \u756a`,
  itemListLabel: "항목별 운세",
  entertainmentNote: "재미로 뽑는 쪽지예요. 건강이나 돈이 걸린 일은 그 분야 전문가와 상의해 주세요.",
  sajuLead:
    "생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요. 모든 풀이를 결제 없이 볼 수 있어요.",
  sajuCta: "생년월일로 교차운세 보기",
};

/**
 * 지난 날짜 결과의 회차 줄이다 (ADR-0044 6절). 예: '2026년 11월 26일 첫 번째 뽑기'.
 * 월·일에 0 을 붙이지 않는다. 회차 낱말은 오늘 줄(`ordinal`)과 같다.
 */
export function formatPastRoundLine(kstDay: DateKey, drawIndex: OmikujiDrawIndex): string {
  const [year, month, day] = kstDay.split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일 ${ORDINAL_WORDS[drawIndex]} 번째 뽑기`;
}

/** 결과별 공유 페이지의 고정 문구다 (ADR-0041 6절). 값은 공유 페이지 명세 3절 표와 글자까지 같다. */
export interface OmikujiSharedCopy {
  tryHint: string;
  tryButton: string;
  notFoundTitle: string;
  notFoundMessage: string;
  notFoundLink: string;
  pageTitle(gradeName: string): string;
  description(gradeName: string): string;
  previewFooter: "교차운세 crossfate.app";
}

export const OMIKUJI_SHARED_COPY_KO: OmikujiSharedCopy = {
  tryHint: "폰을 흔들어 하루 세 번, 내 오늘의 운세도 뽑을 수 있어요.",
  tryButton: "나도 뽑아 보기",
  notFoundTitle: "이 뽑기를 찾을 수 없어요",
  notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
  notFoundLink: "오늘의 운세 뽑으러 가기",
  pageTitle: (gradeName) => `흔들어 뽑은 오늘의 운세 ${gradeName} - 교차운세`,
  description: (gradeName) =>
    `수묵화 위 시조 한 수로 받은 ${gradeName} 풀이예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.`,
  previewFooter: "교차운세 crossfate.app",
};
