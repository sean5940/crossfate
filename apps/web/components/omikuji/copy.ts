/**
 * 뽑기 화면과 결과 화면의 고정 문구다 (ADR-0035 2.5·6절). 값은 두 화면 명세 3절 표와 글자까지 같다.
 *
 * 한국어에서만 그리므로 메시지 사전에 두지 않는다. `scripts/qa/haeyo-check.ts` 가 평 node 로도 읽으므로
 * 타입만 `import type` 으로 가져온다.
 */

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
}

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
};

/** 불태우기 묶음과 재 상태의 고정 문구다 (ADR-0041 6절). 값은 결과 화면 명세 3절 표와 글자까지 같다. */
export interface OmikujiBurnCopy {
  offerTitle: string;
  notice: string;
  button: string;
  checking: string;
  failNotConfirmed: string;
  failNotFinished: string;
  failOffline: string;
  unavailable: string;
  retry: string;
  burning: string;
  burnedTitle: string;
  burnedArtAlt: string;
  burnedNote: string;
}

export const OMIKUJI_BURN_COPY_KO: OmikujiBurnCopy = {
  offerTitle: "원하면 이 종이를 태워 보낼 수 있어요",
  notice: "광고 한 편을 끝까지 보면 이 결과가 적힌 종이가 타서 재가 돼요. 태우지 않아도 풀이는 그대로 볼 수 있어요.",
  button: "광고 보고 불태우기",
  checking: "광고 시청을 확인하고 있어요",
  failNotConfirmed: "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.",
  failNotFinished: "광고를 끝까지 보지 않아 태우지 못했어요. 다시 시도해 주세요.",
  failOffline: "인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.",
  unavailable: "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.",
  retry: "다시 시도",
  burning: "종이를 태우고 있어요",
  burnedTitle: "태워 보낸 뽑기",
  burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
  burnedNote: "이 뽑기는 종이째 태워 재가 됐어요. 남은 하루는 가볍게 보내요.",
};

/** 결과별 공유 페이지의 고정 문구다 (ADR-0041 6절). 값은 공유 페이지 명세 3절 표와 글자까지 같다. */
export interface OmikujiSharedCopy {
  tryHint: string;
  tryButton: string;
  burnedTitle: string;
  burnedArtAlt: string;
  burnedNote: string;
  notFoundTitle: string;
  notFoundMessage: string;
  notFoundLink: string;
  pageTitle(gradeName: string): string;
  description(gradeName: string): string;
  burnedPageTitle: string;
  burnedDescription: string;
  previewFooter: "교차운세 crossfate.app";
}

export const OMIKUJI_SHARED_COPY_KO: OmikujiSharedCopy = {
  tryHint: "폰을 흔들어 하루 세 번, 내 오늘의 운세도 뽑을 수 있어요.",
  tryButton: "나도 뽑아 보기",
  burnedTitle: "태워 보낸 뽑기",
  burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
  burnedNote: "뽑은 사람이 이 종이를 태워 보내 재만 남았어요. 오늘의 운세는 직접 뽑아 보세요.",
  notFoundTitle: "이 뽑기를 찾을 수 없어요",
  notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
  notFoundLink: "오늘의 운세 뽑으러 가기",
  pageTitle: (gradeName) => `흔들어 뽑은 오늘의 운세 ${gradeName} - 교차운세`,
  description: (gradeName) =>
    `수묵화 위 시조 한 수로 받은 ${gradeName} 풀이예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.`,
  burnedPageTitle: "태워 보낸 뽑기 - 교차운세",
  burnedDescription: "뽑은 사람이 태워 보낸 운세예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.",
  previewFooter: "교차운세 crossfate.app",
};
