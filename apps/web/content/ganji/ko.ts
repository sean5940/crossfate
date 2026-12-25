/** 육십갑자 표(`/ganji`)의 글이다. `{ }` 자리는 화면이 채운다. 한자는 `codes.ts` 의 글자를 쓰고 여기에 적지 않는다. */

export const ANSWER = {
  label: "이름을 알고 싶은 해",
  /** 입력칸 바로 뒤에 이어 읽는다. 「2027 년은 정미년」 */
  after: "년은",
  name: "{name}년",
  order: "{n}번째",
  seollal: "설날인 {month}월 {day}일부터예요. 그 전은 {before}년",
  /** 설날 날짜를 모르는 해에 둔다. */
  noDate: "해 이름은 설날에 바뀌어요",
  empty: "해를 넣어 주세요",
  out: "1부터 9999까지 넣어 주세요",
  noScript: "아래 표에서 해를 찾아 주세요",
  /** 화면 낭독기에 알리는 글이다. */
  spoken: "{year}년은 {name}년, {n}번째예요. {note}",
} as const;

export const BOARD = {
  label: "육십갑자 예순 이름",
  skip: "표 건너뛰기",
  spokenOrder: "{n}번",
  privacy: "넣은 연도는 이 화면을 벗어나지 않아요.",
  /** 설날 앞이다. 해는 바뀌었지만 이름은 아직 지난해 것이다. */
  beforeSeollal: "{eveMonth}월 {eveDay}일까지는 {before}년, 설날인 {month}월 {day}일부터는 {name}년이에요.",
  thisAndNext: "올해 {year}년은 {n}번째 {name}년, 내년 {nextYear}년은 {nextN}번째 {nextName}년이에요.",
  toZodiac: "태어난 해의 띠와 입춘은 띠 순서 쪽에서 봐요",
} as const;

export const PRINT = {
  title: "한 장으로 뽑기",
  text: "예순 이름과 한자, 1924년부터 2043년까지의 해를 한 장에 담았어요.",
  pdf: "A4로 인쇄",
  png: "그림으로 저장",
  alt: "예순 이름을 한자, 한글, 해와 함께 여섯 줄로 세운 육십갑자 표",
} as const;

export const LETTERS = {
  title: "천간과 지지, 갑을병정 순서와 자축인묘",
  text: "갑, 을, 병, 정, 무, 기, 경, 신, 임, 계. 이 열 글자가 천간이고 해 이름의 앞 글자가 돼요. 뒤에는 자축인묘로 시작하는 지지 열두 글자가 와요.",
  stems: { caption: "천간 열 글자", columns: ["글자", "오행", "색", "연도 끝자리"] },
  branches: { caption: "지지 열두 글자", columns: ["글자", "띠", "12로 나눈 나머지"] },
  /** 천간 둘이 하나를 나눠 갖는다. */
  elements: ["나무", "불", "흙", "쇠", "물"],
  colors: ["푸른색", "붉은색", "누런색", "흰색", "검은색"],
  twice: "신은 두 번 나와요. 앞 글자 신과 뒤 글자 신은 소리만 같고 한자가 달라요.",
  toChant: "자축인묘 외우는 법과 시각 보기",
} as const;

export const DIGITS = {
  title: "연도 끝자리로 해 이름 찾기",
  /** 끝자리 4를 굵게 적으려고 앞뒤를 나눴다. */
  examples: [
    { name: "갑신정변", year: 1884 },
    { name: "갑오개혁", year: 1894 },
    { name: "갑자사화", year: 1504 },
  ],
  text: "갑으로 시작하는 해는 모두 4로 끝나요. 앞 글자가 열 개라서 10년마다 같은 글자가 와요.",
  branch: "뒤 글자는 연도를 12로 나누고 남은 수로 찾아요. 1592를 12로 나누면 8이 남아요. 끝자리 2는 임이고 남은 수 8은 진이라 1592년은 임진년이에요.",
} as const;

export const YEARS = {
  title: "예순 이름과 해",
  lead: "이름 하나는 60년마다 돌아와요. 표에 없는 해는 60을 더하거나 빼서 찾으세요. 그 이름이 붙은 우리 역사가 있으면 옆에 적었어요.",
  group: "{from}~{to}번",
  columns: ["차례", "이름", "해", "역사 속 이름"],
  back: "표로 돌아가기",
} as const;

const article = (id: string): string => `https://encykorea.aks.ac.kr/Article/${id}`;
const GANJI_SOURCE = { label: "한국민족문화대백과사전 「간지」", href: article("E0000598") };
/** 「육갑」 과 「십간」 의 뜻풀이를 2026-12-26 에 열어 읽었다. */
const DICTIONARY = { label: "표준국어대사전 「육갑」", href: "https://kdict.korean.go.kr/standard/search/searchResult.do?pageSize=10&searchKeyword=%EC%9C%A1%EA%B0%91" };

export const FAQ = {
  title: "묻고 답하기",
  items: [
    {
      q: "왜 120개가 아니라 60개예요?",
      a: "앞 글자와 뒤 글자를 한 칸씩 함께 넘기기 때문이에요. 갑은 자, 인, 진, 오, 신, 술하고만 만나요. 그래서 갑축년은 없어요. 예순 번을 넘기면 갑과 자가 다시 만나요.",
      links: [],
    },
    {
      q: "육십갑자, 60갑자, 육갑, 간지는 같은 말이에요?",
      a: "앞의 셋은 같은 말이에요. 간지는 천간과 지지를 묶어 부르는 말이에요. 천간은 십간, 지지는 십이지라고도 해요.",
      links: [DICTIONARY],
    },
    {
      q: "언제부터 썼어요?",
      a: "지금 남은 것으로는 414년에 세운 광개토왕릉비에 갑인년 9월 29일 을유일이라고 적혀 있어요. 중국에서는 은나라 때 거북 껍데기와 뼈에 새긴 간지표가 나왔어요.",
      links: [
        { label: "한국민족문화대백과사전 「광개토왕릉비」", href: article("E0005058") },
        { label: "위키문헌 비문", href: `https://ko.wikisource.org/wiki/${encodeURIComponent("국강상광개토경평안호태왕_비문")}` },
      ],
    },
  ],
} as const;

export const MORE = {
  title: "이어서 볼 곳",
  year: "{year}년은 어떤 해인지 보기",
  manse: "만세력에서 내 여덟 글자 보기",
} as const;

export const SOURCES = {
  title: "참고한 자료",
  text: "해 이름은 직접 셈했어요. 설날은 한국천문연구원 날짜예요.",
  links: [GANJI_SOURCE, { label: "한국천문연구원 달력자료", href: "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027" }],
} as const;

/** 종이 한 장의 글이다. */
export const POSTER = {
  title: "육십갑자",
  stems: "앞 글자는 연도 끝자리",
  branches: "뒤 글자는 12로 나눈 나머지",
} as const;
