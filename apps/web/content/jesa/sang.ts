/** 제사상 차림(`/jesa/sang`)의 글이다. 말마다의 근거는 `sources` 에 모은다. */
import type { BoardKey, DishKind, RowNote } from "@/lib/jesa/boards";

import type { JesaSourceKey } from "./sources";

export const SANG_LEAD = "상을 바라보고 섰을 때 보이는 그대로예요.";

/** 줄 끝에서 갈려도 되는 자리에는 빈칸을 둔다. */
export const DISH_NAMES: Readonly<Record<DishKind, string>> = {
  rice: "밥",
  soup: "국",
  cup: "술잔",
  spoon: "수저",
  noodles: "국수",
  jeon: "전",
  jeok: "적",
  fish: "생선",
  tteok: "떡",
  tang_meat: "고기탕",
  tang_veg: "채소탕",
  tang_fish: "생선탕",
  po: "포",
  namul: "나물",
  soy: "간장",
  kimchi: "김치",
  sikhye: "젓갈, 식혜",
  jujube: "대추",
  chestnut: "밤",
  pear: "배",
  persimmon: "감",
  apple: "사과",
  sweets: "과자",
  tteokguk: "떡국",
  songpyeon: "송편",
  gui: "구이",
  fruit: "과일",
};

/** 한 줄이 함께 쓰는 이름이다. */
export const TOGETHER_NAMES = { tang: "탕" } as const;

export const ROW_NOTES: Readonly<Record<RowNote, string>> = {
  free_row: "이 줄의 자리는 집마다 달라요",
  free_fruit: "과일 종류와 차례는 집마다 달라요",
  free_all: "줄 안의 자리는 편한 대로 놓아요",
  more_people: "두세 사람이면 이 줄을 더해요",
};

export const BOARD_WORDS = {
  top: "지방이나 사진",
  bottom: "차리는 사람",
  left: "왼쪽",
  right: "오른쪽",
  /** 그림을 못 보는 사람이 줄을 세며 듣는 말이다. */
  row: "{n}줄, 왼쪽부터",
} as const;

export interface BoardCopy {
  /** 위쪽 링크 넷에 쓰는 짧은 이름이다. */
  short: string;
  title: string;
  /** 근거 표지다. 묶음마다 한 번만 적는다. */
  basis: string;
  notes: readonly string[];
}

export const BOARD_COPY: Readonly<Record<BoardKey, BoardCopy>> = {
  gije: {
    short: "기제사",
    title: "기제사 상",
    basis: "옛글과 관습",
    notes: [
      "맨 위가 지방이나 사진을 모신 자리이고 맨 아래가 차리는 사람 앞이에요.",
      "둘째 줄은 적을 가운데, 생선을 적의 오른쪽, 국수와 떡을 양 끝에 놓아요.",
      "생선은 머리가 오른쪽을 보게 놓아요.",
      "탕은 한 그릇에 합쳐도 돼요. 둘째 줄에 놓는 집도 있어요.",
      "그림에 있는 음식을 다 올리지 않아도 돼요.",
    ],
  },
  seol: {
    short: "설",
    title: "설 차례상",
    basis: "요즘 안내 · 성균관 2023년 1월",
    notes: ["떡국이 밥과 국을 대신해요."],
  },
  chuseok: {
    short: "추석",
    title: "추석 차례상",
    basis: "요즘 안내 · 성균관 2022년 9월",
    notes: ["설 상에서 떡국만 송편으로 바뀌어요."],
  },
  small: {
    short: "줄인 상",
    title: "줄인 상",
    basis: "저희 제안",
    notes: ["혼자이거나 상이 작으면 밥, 술 한 잔, 국만 놓아요.", "설과 추석에는 밥과 국 대신 떡국이나 송편을 놓아요."],
  },
};

export const NEXT_DAY = { seol: "다음 설날은 {date}이에요.", chuseok: "다음 추석은 {date}이에요." } as const;

/** 설과 추석이 함께 따르는 말이다. */
export const CHARYE = {
  title: "설과 추석 상은 이렇게 줄여도 돼요",
  basis: "요즘 안내 · 성균관 2022년 9월, 2023년 1월",
  items: [
    "음식을 놓는 순서나 자리는 중요하지 않다고 했어요.",
    "밤, 사과, 배, 감은 예로 든 과일이에요. 정해진 과일은 없어요.",
    "전은 꼭 부치지 않아도 돼요.",
    "고기와 생선도 형편에 따라 빼도 돼요.",
  ],
} as const;

export const ROWS = {
  title: "줄마다 올리는 것",
  basis: "옛글과 관습",
  caption: "기제사 상의 다섯 줄",
  head: { row: "줄", food: "왼쪽부터 놓는 음식", note: "알아 둘 것" },
  rows: [
    { food: "밥, 수저, 술잔, 국", note: "밥이 왼쪽, 국이 오른쪽이에요." },
    { food: "국수, 전, 적, 생선, 떡", note: "적은 구운 고기예요. 전은 옛 책의 상에 없고 관습으로 올려요." },
    { food: "탕", note: "고기, 채소, 생선으로 끓여요. 한 그릇에 합쳐도 돼요." },
    { food: "포, 나물, 간장, 김치, 젓갈이나 식혜", note: "포를 왼쪽, 식혜를 오른쪽에 그린 것은 1993년 안내를 따랐어요." },
    { food: "과일, 과자", note: "과자는 관습으로 올려요." },
  ],
  items: [
    "주자의 『가례』와 조선의 『사례편람』에 나오는 상은 네 줄이에요. 이이의 『제의초』가 탕을 더해 다섯 줄이 됐어요.",
    "『가례』는 과일을 여섯 그릇 올린다고 해요. 어떤 과일인지는 적지 않았어요.",
    "국수를 왼쪽, 떡을 오른쪽에 그린 것은 1993년 성균관의 안내를 따랐어요.",
    "옛 책에서 말하는 동쪽은 차리는 사람의 오른쪽이에요.",
  ],
  now: {
    title: "성균관이 2023년 11월에 안내한 기제사 음식",
    basis: "요즘 안내",
    items: [
      "밥, 국, 술과 과일 세 가지가 있어요.",
      "떡, 나물, 나박김치, 젓갈, 식혜, 포, 탕, 간장을 함께 놓았어요.",
      "밥 한 그릇, 국 한 그릇이라도 괜찮다고 했어요.",
      "돌아가신 분이 좋아하시던 음식을 올려도 돼요.",
      "제기가 없으면 집에서 쓰는 그릇에 담아도 돼요.",
    ],
  },
} as const;

export const SMALL = {
  title: "형편에 맞춘 상",
  basis: "저희 제안",
  head: { who: "형편", gije: "기제사", charye: "설과 추석 차례" },
  rows: [
    { who: "혼자이거나 상이 작을 때", gije: "밥, 국, 술 한 잔", charye: "떡국이나 송편, 술 한 잔, 과일 한 접시" },
    { who: "두세 사람이 모일 때", gije: "위에 나물, 구이, 과일을 더해요", charye: "위에 나물과 구이를 더해요" },
    { who: "음식을 하지 못하는 날", gije: "사진과 좋아하시던 음식 하나", charye: "사진과 좋아하시던 음식 하나" },
  ],
  items: [
    "건전가정의례준칙도 평소에 먹는 간소한 반상 음식으로 자연스럽게 차리라고 적었어요.",
    "성균관은 2022년에 차례를 두고 술 대신 찻물이나 맑은 물을 올려도 좋겠다고 했어요.",
  ],
} as const;

export const SAYINGS = {
  title: "네 글자 말은 어디서 왔나요",
  basis: "관습",
  intro: "아래 방향은 모두 차리는 사람이 볼 때예요.",
  items: [
    { word: "홍동백서", mean: "붉은 과일은 오른쪽, 흰 과일은 왼쪽", text: "백과사전은 예법 책에 없는 규칙이라고 해요. 성균관도 2023년 1월에 옛 문헌에 없는 말이라고 했어요." },
    { word: "조율이시", mean: "대추, 밤, 배, 감 차례", text: "홍동백서와 같아요. 『가례』에는 과일의 종류가 없어요." },
    {
      word: "어동육서",
      mean: "생선은 오른쪽, 고기는 왼쪽",
      text: "생선을 적의 오른쪽에 두는 자리는 백과사전이 풀어 준 옛 상차림에 있어요. 고기를 모두 왼쪽에 두라는 규칙까지는 없어요. 조선 학자 장현광의 편지에는 어동육서라는 말이 나와요.",
    },
    { word: "좌포우해", mean: "포는 왼쪽, 젓갈은 오른쪽", text: "백과사전은 예법 책에 없는 규칙이라고 해요. 1993년 성균관의 안내에는 포가 왼쪽, 식혜가 오른쪽이에요." },
  ],
  closing: "성균관도 1993년에는 홍동백서로 놓는 상을 안내했어요. 집에서 이렇게 해 왔으면 그대로 놓으셔도 돼요.",
} as const;

export const AVOID = {
  title: "올리지 않는다고 하는 것",
  items: [
    { food: "복숭아, 잉어", basis: "옛글", text: "조선 학자 김장생은 두 가지를 쓰지 않는 까닭을 묻는 말에 옛 책의 이름을 들어 답했어요. 복숭아는 『공자가어』에, 잉어는 황씨의 글에 나온다고 했어요." },
    { food: "갈치, 꽁치, 삼치", basis: "관습", text: "피하는 집이 많아요. 예법 책의 규칙으로는 확인하지 못했어요." },
    { food: "고춧가루, 마늘", basis: "관습", text: "쓰지 않는 집이 많아요. 예법 책의 규칙으로는 확인하지 못했어요." },
  ],
  closing: "좋아하시던 음식이면 가족이 의논해 올려도 돼요.",
  closingBasis: "저희 제안",
} as const;

export const SANG_SOURCES: readonly JesaSourceKey[] = [
  "ency_table",
  "ency_rite",
  "ency_charye_table",
  "gov_1992",
  "sisul",
  "sgk_1993",
  "sgk_2022",
  "sgk_2022_water",
  "sgk_2023_01",
  "sgk_2023_11",
  "sgk_2023_11_table",
  "sgk_2023_11_who",
  "rule_2015",
  "kim_jangsaeng",
  "jang_hyeongwang",
  "avoid_2026",
];
