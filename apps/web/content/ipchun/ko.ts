/**
 * 입춘 쪽(`/jeolgi/ipchun`)의 글이다. `{term:이}` 처럼 적은 조사는 앞말의 받침을 보고 고른다.
 * 풍속은 2026-12-26 에 한국민속대백과사전 「입춘」·「입춘축」 과 한국민족문화대백과사전 「춘축」·「건양」 을 열어 견주었다.
 * 떼는 때, 아파트, 저녁에 붙이는 이야기는 사전에 없어 풍속으로 적지 않는다.
 */
const FOLK_IPCHUN = "https://folkency.nfm.go.kr/topic/detail/4758";
const FOLK_CHUK = "https://folkency.nfm.go.kr/topic/detail/4764";
const ENCY_CHUK = "https://encykorea.aks.ac.kr/Article/E0058051";
const ENCY_GEONYANG = "https://encykorea.aks.ac.kr/Article/E0002006";

export const ANSWER = {
  day: "{year}년 입춘은 {date}",
  left: "{n}일 남았어요.",
  seollal: "설날보다 {count} 먼저 들어요.",
  eve: "내일이에요. 오늘 뽑아 두면 내일 아침에 바로 붙일 수 있어요.",
  today_before: "오늘이에요. {clock}에 들어요.",
  today_after: "오늘 {clock}에 들었어요. 저녁에 붙여도 돼요.",
  past: "{year}년 입춘은 지났어요.",
  next: "다음 입춘은 {year}년 {date} {weekday} {clock:이에요}.",
  draft: "공식 달력이 나오기 전의 시각이에요.",
} as const;

export const SEND = {
  label: "입춘첩 보내기",
  text: {
    before: "{date}이 입춘이래요. 문에 붙이는 글을 보내요.",
    today: "오늘이 입춘이래요. 문에 붙이는 글을 보내요.",
    spring: "봄이라 문에 붙이는 글을 보내요.",
    later: "문에 붙이는 글을 보내요.",
  },
  copy: "주소 복사",
  copied: "복사했어요. 대화방에 붙여 넣으면 돼요.",
  copyFailed: "복사하지 못했어요. 아래 글을 길게 눌러 복사해 주세요.",
  mourning: "상을 치르는 집에는 보내지 않는 편이 좋아요.",
} as const;

export const PAPER = {
  alt: "대문 오른쪽에 {first}, 왼쪽에 {second:이라고} 쓴 종이가 붙어 있어요.",
  pdf: "A4로 뽑기",
  save: "그림 저장",
  /** 내려받기가 막히는 앱이 있어 저장됐다고 말하지 않는다. */
  saved: "그림이 저장되지 않았으면 아래 그림을 길게 눌러 주세요.",
  savedAlt: "대문에 붙은 입춘첩 두 장 그림",
  print: "A4 한 장에 두 폭이 나와요. 인쇄 창에서 배율을 100%로 두고 점선을 따라 자르세요. 파일이 안 열리면 크롬이나 사파리에서 열어 주세요.",
  pick: "어디에 붙일까요?",
  opened: "이 글귀로 열었어요. {meaning}.",
} as const;

export const MEANING = {
  title: "입춘대길 건양다경 뜻",
  lead: "입춘에 대문이나 기둥에 써 붙이던 글귀예요. 이렇게 붙인 종이를 입춘첩이라고 해요.",
  items: [
    { sound: "입춘대길", hanja: "\u7acb\u6625\u5927\u5409", text: "봄이 드니 좋은 일이 크기를 바라는 글이에요." },
    { sound: "건양다경", hanja: "\u5efa\u967d\u591a\u6176", text: "볕이 드니 기쁜 일이 많기를 바라는 글이에요. 입춘대길과 짝을 이뤄요." },
    { sound: "부모천년수 자손만대영", hanja: "\u7236\u6bcd\u5343\u5e74\u58fd \u5b50\u5b6b\u842c\u4ee3\u69ae", text: "부모님은 천 년을 사시고 자손은 만 대까지 잘되기를 바라요." },
    { sound: "수여산 부여해", hanja: "\u58fd\u5982\u5c71 \u5bcc\u5982\u6d77", text: "산처럼 오래 살고 바다처럼 넉넉하기를 바라요." },
  ],
  source: "『경도잡지』와 『동국세시기』에 나오는 글귀예요. 부모천년수 구절은 『동국세시기』에만 있어요.",
  /** 글귀를 고를 수 있을 때만 붙인다. */
  places: "대문 자리는 민속사전에 적힌 대로예요. 다른 자리는 저희가 골랐어요.",
} as const;

export const HOW = {
  title: "입춘첩 붙이는 법",
  items: [
    { id: "when", name: "몇 시에", text: "입춘 시각에 맞춰 붙이는 집도 있어요. {year}년은 {clock:이에요}. 저녁에 붙여도 돼요." },
    { id: "side", name: "오른쪽과 왼쪽", text: "문을 마주 보고 오른쪽에 입춘대길, 왼쪽에 건양다경을 붙여요. 세로글은 오른쪽부터 읽거든요. 반대로 붙이는 집도 있어요." },
    { id: "tilt", name: "기울기", text: "비스듬히 붙이는 집도 있고 반듯하게 붙이는 집도 있어요." },
    { id: "apartment", name: "아파트", text: "현관문 안쪽에 붙여도 돼요." },
    { id: "rooms", name: "부모님 방", text: "아버지 방에는 부주평안(\u7236\u4e3b\u5e73\u5b89), 어머니 방에는 모주평안(\u6bcd\u4e3b\u5e73\u5b89)이라고 써 붙였어요. 두 분이 평안하시기를 바라는 말이에요." },
    { id: "mourning", name: "상을 치르는 집", text: "상중에는 입춘첩을 붙이지 않아요." },
    { id: "off", name: "떼는 때", text: "이듬해 새것을 붙일 때 바꾸면 돼요." },
    { id: "size", name: "종이 크기", text: "대개 가로 15cm, 세로 70cm쯤 되는 한지 두 장에 써요. 여기서 A4로 뽑으면 한 폭이 가로 6cm, 세로 28cm예요. 현관문 안쪽이나 냉장고에 맞는 크기예요. A3 종이에 배율 141%로 뽑으면 가로 8cm, 세로 39cm예요." },
  ],
  basis: "시각, 부모님 방, 상을 치르는 집, 한지 크기는 민속사전에 있어요. 나머지는 사전에 없어서 저희가 권하는 대로 적었어요.",
  sources: [
    { label: "민속사전 「입춘축」", href: FOLK_CHUK },
    { label: "민속사전 「입춘」", href: FOLK_IPCHUN },
  ],
} as const;

export const MINUTE = {
  title: "{before}에 태어난 아기와 {after}에 태어난 아기",
  text: "1분 차이로 태어난 해와 달의 기둥이 달라져요. 앞의 아기는 {beforeYear}년생이고 뒤의 아기는 {afterYear}년생이에요. 평소에 말하는 띠는 설날인 {seollal}에 바뀌어요.",
  caption: "{date}에 서울에서 태어난 두 아기의 사주",
  columns: { pillar: "기둥" },
  rows: { year: "해", month: "달", day: "날", hour: "시" },
  toManse: "태어난 시각으로 사주 보기",
  toZodiac: "띠가 바뀌는 날 자세히 보기",
} as const;

export const YEARS = {
  title: "해마다 다른 입춘 날짜",
  columns: ["해", "날짜", "시각"],
  text: "지구가 해를 한 바퀴 도는 데 365일하고 5시간 49분쯤 걸려요. 그래서 입춘은 해마다 여섯 시간쯤 늦어지고 2월 29일이 든 해를 지나면 열여덟 시간쯤 당겨져요. 2월 3일에 드는 해가 있는 까닭이에요.",
  /** 천문연이 아직 내지 않은 해의 시각 칸이다. */
  counted: "시각은 발표 전",
  /** 2028년 값은 천문연 달력자료에서, 2029년 날짜는 우리 셈에서 왔다. */
  note: "2028년은 공식 달력이 나오기 전의 천문연 값이에요. 2029년은 교차운세가 날짜만 셈했어요.",
} as const;

export const FAQ = {
  title: "입춘첩에 대해 자주 묻는 것",
  items: [
    {
      q: "입춘방, 입춘축, 춘첩은 서로 다른 거예요?",
      a: "모두 입춘첩을 부르는 이름이에요. 춘축, 춘방, 입춘서라고도 해요. 궁궐 기둥에 붙이던 것은 춘첩자라고 불렀어요.",
      links: [
        { label: "한국민속대백과사전 「입춘축」", href: FOLK_CHUK },
        { label: "한국민족문화대백과사전 「춘축」", href: ENCY_CHUK },
      ],
    },
    {
      q: "「건양」은 고종 때 연호 아니에요?",
      a: "그 연호는 1896년 1월부터 썼어요. 이 글귀는 그보다 앞선 책 『경도잡지』에 이미 있어요.",
      links: [{ label: "한국민족문화대백과사전 「건양」", href: ENCY_GEONYANG }],
    },
    {
      q: "붓글씨를 못 쓰는데 뽑아서 붙여도 돼요?",
      a: "돼요. 예전에도 글씨를 모르면 남에게 부탁해서 붙였어요. 아이에게 쓰게 하는 집도 많았어요.",
      links: [
        { label: "한국민속대백과사전 「입춘」", href: FOLK_IPCHUN },
        { label: "한국민족문화대백과사전 「춘축」", href: ENCY_CHUK },
      ],
    },
    {
      q: "종이 위아래의 그림은 뭐예요?",
      a: "연잎과 연꽃이에요. 조선 궁중에서 입춘 글을 쓸 종이에 찍던 무늬예요. 『열양세시기』에 적힌 것을 보고 새로 그렸어요.",
      links: [],
    },
  ],
} as const;

export const MORE = {
  title: "입춘 앞뒤로 볼 곳",
  greetings: "새해 인사말 고르기",
} as const;

export const SOURCE = {
  title: "날짜와 글귀의 출처",
  text: "입춘 시각은 한국천문연구원이 낸 값이에요.",
  link: "천문연 달력자료",
  books: [
    { label: "위키문헌 『경도잡지』", href: "https://zh.wikisource.org/wiki/\u4eac\u90fd\u96dc\u8a8c/\u5377\u4e4b\u4e8c" },
    { label: "위키문헌 『동국세시기』", href: "https://zh.wikisource.org/wiki/\u6771\u570b\u6b72\u6642\u8a18" },
    { label: "위키문헌 『열양세시기』", href: "https://zh.wikisource.org/wiki/\u6d0c\u967d\u6b72\u6642\u8a18" },
  ],
} as const;
