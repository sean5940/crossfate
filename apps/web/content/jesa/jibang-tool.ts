/** 지방 만드는 도구의 말이다. 이 파일만 브라우저로 간다. */
import type { ClanReading, JibangKin } from "@crossfate/engines/jibang";

import type { JibangWho, Script } from "@/lib/jibang/who";

/** 문장에 넣는 이름이다. 두 분이면 고르는 칸에서만 뒤에 「함께」 를 붙인다. */
export const WHO_NAMES: Readonly<Record<JibangWho, string>> = {
  father: "아버지",
  mother: "어머니",
  parents: "부모님",
  grandfather: "할아버지",
  grandmother: "할머니",
  grandparents: "조부모님",
  maternal_grandfather: "외할아버지",
  maternal_grandmother: "외할머니",
  maternal_grandparents: "외조부모님",
  great_grandfather: "증조 할아버지",
  great_grandmother: "증조 할머니",
  great_grandparents: "증조부모님",
  great_great_grandfather: "고조 할아버지",
  great_great_grandmother: "고조 할머니",
  great_great_grandparents: "고조부모님",
  husband: "남편",
  wife: "아내",
  brother: "형",
  brother_wife: "형수",
};

export const WHO_ROWS: readonly (readonly JibangWho[])[] = [
  ["father", "mother", "parents"],
  ["grandfather", "grandmother", "grandparents"],
  ["maternal_grandfather", "maternal_grandmother", "maternal_grandparents"],
  ["great_grandfather", "great_grandmother", "great_grandparents"],
  ["great_great_grandfather", "great_great_grandmother", "great_great_grandparents"],
  ["husband", "wife"],
  ["brother", "brother_wife"],
];

export const SCRIPT_NAMES: Readonly<Record<Script, string>> = { hangul: "한글 지방", hanja: "한자 지방" };

export const JIBANG_TOOL = {
  question: "어느 분의 지방인가요?",
  together: "{name} 함께",
  whose: "제사를 맡은 분이 부르는 말로 골라 주세요.",
  elder: "제사를 맡은 분이 손주일 때 쓰는 글귀예요. 자녀가 맡으면 아버지나 어머니로 골라 주세요.",
  empty: "어느 분인지 고르면 한글 지방과 한자 지방을 함께 보여 드려요.",
  clan: {
    title: "{name}의 본관과 성",
    lead: "한자 지방에만 들어가요. 한글 지방을 쓰시면 비워 두세요.",
    seat: "본관(한글)",
    seatHint: "예: 김해",
    surname: "성(한글)",
    surnameHint: "예: 김",
    own: "{name} 본인의 본관이에요. {husband} 쪽 본관이 아니에요.",
    privacy: "성과 본관은 이 화면에서만 써요. 어디에도 보내거나 저장하지 않아요.",
    pick: "집에서 쓰는 한자와 같은지 보고 골라 주세요",
    not: "이 한자가 아니에요",
  },
  gap: "색칠한 자리에는 본관과 성이 들어가요. 제적등본이나 족보를 보고 쓰세요.",
  gapLocked: "색칠한 자리가 차면 인쇄할 수 있어요.",
  noHanja: "한자를 모르시면 옆의 한글 지방을 쓰셔도 돼요.",
  hangulOnly: "외가 어른의 한자 글귀는 두 백과사전에 없고 쓰는 곳마다 글자가 달라요. 그래서 한글 지방만 만들어 드려요.",
  office: "직함을 쓰는 집은 학생(\u5b78\u751f) 자리에 직함을 써요. 이 도구로는 직함이 든 지방을 만들지 못해요.",
  left: "왼쪽",
  right: "오른쪽",
  copy: "보고 쓰기",
  print: "인쇄",
  scale: "인쇄 창에서 배율을 100%로 두세요. 조금 작게 나와도 지방으로 쓰는 데는 괜찮아요.",
  loading: "글자를 불러오고 있어요.",
  failed: "글자를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
  retry: "글자 다시 불러오기",
  inApp: {
    note: "이 앱 안에서는 인쇄가 되지 않을 수 있어요.",
    kakao: "여기서 넣은 성과 본관은 옮겨 가지 않아요. 브라우저에서 열고 넣어 주세요.",
    other: "사파리나 크롬에서 이 쪽을 열어 주세요. 여기서 넣은 성과 본관은 옮겨 가지 않아요.",
    open: "브라우저로 열기",
  },
  sheet: {
    whose: "{name}의 지방",
    sides: "지방을 바라볼 때 왼쪽이 남자분, 오른쪽이 여자분이에요.",
    cut: "선을 따라 자르세요. 폭 6cm, 길이 22cm예요.",
    ruler: "이 선이 5cm면 실제 크기예요.",
  },
  writing: {
    title: "보고 쓰기",
    at: "{at} / {all}",
    line: "{side} 줄",
    height: "22cm 종이에서는 위에서 {cm}cm 자리예요.",
    before: "앞 글자",
    after: "다음 글자",
    close: "닫기",
  },
} as const;

/** 본관을 넣는 동안 칸 아래에 보이는 말이다. */
export function readingNote(reading: ClanReading): string | null {
  switch (reading.status) {
    case "typing":
    case "found":
      return null;
    case "not_hangul":
      return "한글로 넣어 주세요. 한자는 다음에 골라요.";
    case "seat_with_surname":
      return "본관만 넣어 주세요. 예: 김해";
    case "unknown":
      return "이 본관의 한자는 저희 표에 없어요. 제적등본이나 족보에서 한자를 찾아 종이에 직접 쓰세요. 한자를 모르시면 한글 지방을 쓰셔도 돼요.";
  }
}

/** 본관을 헷갈리기 쉬운 쪽이다. 여자분의 지방에는 여자분 본인의 본관을 쓴다. */
export const HUSBANDS: Readonly<Partial<Record<JibangKin, string>>> = {
  mother: "아버지",
  grandmother: "할아버지",
  great_grandmother: "증조 할아버지",
  great_great_grandmother: "고조 할아버지",
  wife: "남편",
  brother_wife: "형",
};

/** 한글이 같은 본관이 따로 있어 헷갈리는 땅이다. 후보 옆에 적는다. */
export const CLAN_PLACES: Readonly<Record<string, string>> = {
  "\u5ee3\u5dde": "본관이 경기도 광주예요",
  "\u5149\u5dde": "본관이 전라도 광주예요",
  "\u6c38\u5ddd": "본관이 경상도 영천이에요",
};
