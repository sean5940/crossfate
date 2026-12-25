/** 제사 순서(`/jesa`)의 글이다. */
import type { JesaSourceKey } from "./sources";

export const ORDER_LEAD = "제사를 지내는 동안 옆에 두고 보세요.";

export interface OrderStep {
  /** 하는 일이다. 가장 크게 보인다. */
  act: string;
  /** 옛 이름이다. */
  name?: string;
  bow?: string;
  aside?: string;
}

export interface OrderPart {
  title: string;
  steps: readonly OrderStep[];
}

const HOST_BOWS = "제사를 맡은 분이 두 번 절해요";
const ALL_BOW = "모두 두 번 절해요";

export const GIJE = {
  short: "기제사",
  title: "기제사 순서",
  basis: "백과사전이 옛글과 관습을 함께 풀어 쓴 순서예요. 네 묶음은 보기 쉽게 저희가 나눴어요.",
  ready: { title: "먼저 할 일", text: "과일, 포, 나물처럼 식어도 되는 음식을 먼저 놓아요. 그다음 지방이나 사진을 모셔요.", name: "진설" },
  parts: [
    {
      title: "맞이하기",
      steps: [
        { act: "향을 피우고, 모래를 담은 그릇에 술을 세 번 나눠 부어요.", name: "강신", bow: HOST_BOWS },
        { act: "모인 사람이 다 함께 절해요.", name: "참신", bow: ALL_BOW },
        { act: "밥, 국, 탕처럼 따뜻한 음식을 올려요.", name: "진찬" },
      ],
    },
    {
      title: "술 올리기",
      steps: [
        { act: "첫 잔을 올리고 밥뚜껑을 열어요.", name: "초헌" },
        { act: "축문을 읽어요.", name: "독축", bow: "첫 잔을 올린 분이 두 번 절해요", aside: "읽지 않는 집도 많아요." },
        { act: "둘째 잔을 올려요.", name: "아헌", aside: "절하는 횟수는 집마다 달라요." },
        { act: "셋째 잔을 올려요. 가득 채우지 않아요.", name: "종헌", aside: "절하는 횟수는 집마다 달라요." },
      ],
    },
    {
      title: "식사하시는 동안",
      steps: [
        { act: "셋째 잔을 가득 채우고 숟가락을 밥에 꽂아요.", name: "유식", bow: HOST_BOWS },
        { act: "문을 닫고 나와 5분쯤 기다려요.", name: "합문", aside: "나갈 곳이 없으면 불을 낮추고 기다려요." },
        { act: "기침 소리를 세 번 내고 들어가요.", name: "계문" },
        { act: "국을 물로 바꾸고 밥을 세 숟가락 말아요.", name: "헌다" },
      ],
    },
    {
      title: "보내 드리기",
      steps: [
        { act: "수저를 거두고 밥뚜껑을 덮어요.", name: "철시복반" },
        { act: "다 함께 절하고 지방과 축문을 태워요.", name: "사신", bow: ALL_BOW },
        { act: "상을 물리고 음식을 나눠 먹어요.", name: "음복", aside: "예법 책에는 없던 순서인데 관습으로 해요." },
      ],
    },
  ] satisfies readonly OrderPart[],
  items: ["나무로 만든 신주를 모신 집은 첫째와 둘째의 차례가 바뀌어요.", "누가 몇째 잔을 올릴지는 가족이 정하면 돼요."],
} as const;

export const SHORT = {
  short: "짧게 지낼 때",
  title: "짧게 지낼 때",
  basis: "요즘 안내 · 성균관 2023년 11월",
  steps: [
    { act: "향을 피우고 술을 세 번 나눠 부어요." },
    { act: "다 함께 두 번 절해요." },
    { act: "술을 한 번 올려요." },
    { act: "축문을 읽고 묵념해요." },
    { act: "다시 다 함께 두 번 절해요." },
    { act: "상을 정리하고 축문을 태워요." },
  ] satisfies readonly OrderStep[],
} as const;

export const CHARYE_ORDER = {
  short: "설과 추석",
  title: "설과 추석 차례 순서",
  basis: "관습과 요즘 안내 · 성균관 2023년 1월",
  intro: "차례에는 술을 한 번만 올리고 축문을 읽지 않아요.",
  steps: [
    { act: "상을 차리고 지방이나 사진을 모셔요." },
    { act: "향을 피우고 술을 나눠 부어요.", name: "강신" },
    { act: "다 함께 절해요.", name: "참신", bow: ALL_BOW },
    { act: "술을 한 번 올려요.", name: "단헌" },
    { act: "잠시 조용히 서서 기다려요." },
    { act: "다 함께 절하고 지방을 거둬요.", name: "사신", bow: ALL_BOW },
    { act: "음식을 나눠 먹어요.", name: "음복" },
  ] satisfies readonly OrderStep[],
  aside: "절을 두 번으로 적은 것은 성균관의 2023년 11월 제사 안내를 따랐어요.",
} as const;

export const WHEN = {
  title: "언제 지내나요",
  basis: "관습과 요즘 안내",
  items: [
    "제삿날은 돌아가신 날이에요.",
    "예전에는 밤 11시부터 다음 날로 셌어요. 돌아가신 날의 첫 시각에 지내려고 전날 밤에 모였어요.",
    "돌아가신 날 저녁으로 옮긴 집도 있어요. 성균관은 2023년 11월에 가족이 의논해 저녁 6시에서 8시 사이에 지내도 좋다고 안내했어요.",
    "2012년에 안동에서 제사를 지내는 시민 500여 명에게 물었더니 74.6%가 돌아가신 전날에 지냈어요.",
  ],
  caption: "음력 3월 10일에 돌아가셨다면",
  head: { how: "우리 집은", gather: "모이는 때", pick: "음력 변환에서 고를 말" },
  rows: [
    { how: "밤 11시가 지나 지내요", gather: "음력 3월 9일 밤", pick: "전날 밤" },
    { how: "전날 저녁에 지내 왔어요", gather: "음력 3월 9일 저녁", pick: "전날 밤" },
    { how: "돌아가신 날 저녁에 지내요", gather: "음력 3월 10일 저녁", pick: "돌아가신 날 저녁" },
  ],
} as const;

export const PRAYER = {
  title: "한글 축문",
  basis: "저희가 풀어 쓴 예",
  intro: "날짜와 이름만 바꿔 읽으세요. 말을 고쳐도 돼요.",
  parent: {
    title: "아버지나 어머니께",
    lines: ["○○○○년 음력 ○월 ○일, ○○이(가) 아버지께 아룁니다.", "해가 바뀌어 아버지께서 떠나신 날이 돌아왔습니다.", "돌봐 주신 은혜를 다 헤아릴 길이 없습니다.", "술과 음식을 차렸으니 받아 주십시오."],
  },
  elder: { title: "할아버지나 할머니께", text: "셋째 줄만 바꿔 읽어요.", line: "그리운 마음이 가시지 않습니다." },
  items: [
    "『가례』의 축문은 떠나신 날이 돌아왔다는 말과 은혜를 잊지 못한다는 말로 되어 있어요. 그 뜻을 요즘 말로 풀었어요.",
    "성균관은 2023년 11월에 한글로 써도 된다고 안내했어요.",
    "2012년 안동 조사에서는 81.4%가 축문을 읽지 않았어요.",
  ],
} as const;

export const WHO = {
  title: "누가 맡나요",
  basis: "요즘 안내 · 성균관 2023년 11월",
  lead: "누가 맡아도 돼요. 가족이 의논해 정하세요.",
  items: ["성균관은 성별과 관계없이 가장 나이가 많은 분이 맡아도 된다고 안내했어요.", "음식은 가족이 다 함께 준비하는 것이 좋다고 했어요."],
} as const;

export const CHANGE = {
  title: "합치거나 지내지 않는 집",
  basis: "요즘 안내와 조사",
  items: [
    "부모님의 기일이 달라도 함께 지낼 수 있다고 성균관이 2023년 11월에 안내했어요.",
    "여러 분의 제사를 한 날에 모아 지내는 집은 1990년대부터 나타났어요.",
    "한국국학진흥원이 안동의 종가 40곳을 조사했어요. 모두 저녁 7시에서 9시 사이에 지냈고 35곳은 부부의 제사를 합쳤어요.",
  ],
  closing: "산소에 다녀오거나 함께 밥을 먹는 날로 보내도 돼요.",
  closingBasis: "저희 제안",
} as const;

export const ORDER_SOURCES: readonly JesaSourceKey[] = [
  "folk_gije",
  "ency_rite",
  "ency_gije",
  "ency_charye",
  "sgk_1993",
  "sgk_2023_01",
  "sgk_2023_11",
  "sgk_2023_11_who",
  "andong_2024",
];
