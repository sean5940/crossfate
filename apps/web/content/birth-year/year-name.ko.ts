/**
 * 해 이름(간지)의 뜻과 지난 같은 이름의 해, 자주 묻는 것이다(`/year/2027`·`/year/2028`, 한국어만).
 *
 * `{ }` 자리는 `server/birth-year/year-name.ts` 가 셈으로 채운다. 한자는 `codes.ts` 의 글자를 쓰고 여기에 적지 않는다.
 * 사실마다 읽은 글과 일부러 뺀 이야기는 ADR-0168 에 있다.
 */

export interface YearNameSource {
  label: string;
  href: string;
}

const article = (id: string): string => `https://encykorea.aks.ac.kr/Article/${id}`;
const folk = (id: number): string => `https://folkency.nfm.go.kr/topic/detail/${id}`;
const archive = (path: string): string => `https://theme.archives.go.kr/next/${path}`;

export const MEANING = {
  title: "{ganji}년의 뜻",
  lead: "해 이름은 한자 두 글자예요. 앞 글자에서 색이 나오고 뒤 글자에서 띠가 나와요.",
  front: {
    label: "앞 글자",
    text: "앞 글자로 쓰는 열 글자를 천간이라고 해요. {letter:은} 그 가운데 {order}예요. {element:을} 뜻하고 색은 {color}색이에요.",
  },
  back: {
    label: "뒤 글자",
    text: "뒤 글자로 쓰는 열두 글자를 지지라고 해요. {letter:은} 그 가운데 {order}예요. 띠로는 {animal:이에요}. 이 글자는 시간과 달도 가리켜요. 하루에서는 {from}부터 {to}까지, 한 해에서는 음력 {month}월이에요.",
  },
  orders: ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째", "아홉째", "열째", "열한째", "열두째"],
  digits: {
    title: "끝자리로 찾는 해의 색",
    text: "{year}년은 끝자리가 {digit}인 해라서 {color}색이에요.",
    rows: { color: "색", digits: "연도 끝자리", stems: "앞 글자" },
  },
  /** 천간은 둘씩 오행 하나를 나눠 갖는다. 짝이 되는 해가 앞에 있느냐 뒤에 있느냐로 갈린다. */
  pair: {
    before: "앞 해인 {other}년 {otherGanji}년도 {color} {otherAnimal}의 해예요. {first:과} {second:이} 둘 다 {element:을} 뜻해 두 해 이어서 {color}색이에요.",
    after: "다음 해인 {other}년 {otherGanji}년도 {color} {otherAnimal}의 해예요. {first:과} {second:이} 둘 다 {element:을} 뜻해 두 해 이어서 {color}색이에요.",
  },
} as const;

export const FAQ = {
  title: "{year}년에 대해 자주 묻는 것",
  nextSign: { q: "다음 {sign} 해는 언제예요?", a: "{next}년이에요. 띠는 열두 해마다 돌아와요. 지난번은 {previous}년이었어요." },
  leap: {
    q: "{year}년에 윤달이 있어요?",
    inYear: "윤{month}월이 있어요. 양력으로 {from}부터 {to}까지예요.",
    later: "없어요. 다음 윤달은 {leapYear}년 윤{month}월이에요. 양력으로 {from}부터 {to}까지예요.",
  },
  eras: { q: "{year}년은 단기와 불기로 몇 년이에요?", a: "단기 {dangi}년, 불기 {bulgi}년이에요. 단기는 서기에 2333을 더하고 불기는 544를 더해요." },
} as const;

export const SOURCES_TITLE = "참고한 자료";

/** 어느 해에나 같은 근거다. */
const COMMON_SOURCES: readonly YearNameSource[] = [
  { label: "한국민속대백과사전 「음양오행」", href: folk(346) },
  { label: "한국민속대백과사전 「오방색」", href: folk(12086) },
  { label: "주간경향 「올해는 황금개가 아니고 누렁개의 해다」", href: "https://weekly.khan.co.kr/article/201801081605311" },
];

export interface PastEvent {
  /** 간지가 든 사건 이름이다. 그런 이름이 없는 해의 일에는 두지 않는다. */
  name?: string;
  text: string;
  links: readonly YearNameSource[];
}

export interface YearStory {
  /** 띠에 색을 붙여 부르는 일에 덧붙이는 말이다. 황금 물음의 답이 같은 이야기를 하는 해에는 비운다. */
  colorNote: string | null;
  gold: { q: string; a: string };
  /** 띠 동물에 얽힌 이야기다. */
  tale: { title: string; text: string; figure: { alt: string; from: string; to: string; note: string }; aside: string } | null;
  /** 60년 앞의 같은 이름의 해부터 거슬러 적는다. */
  past: { title: string; lead: string; years: readonly { year: number; events: readonly PastEvent[] }[] } | null;
  sources: readonly YearNameSource[];
}

const STORIES: Readonly<Record<number, YearStory>> = {
  2027: {
    colorNote: "띠 앞에 색을 붙여 부르는 일은 오래된 풍습은 아니라고 해요. 2007년 황금돼지해 무렵부터 널리 퍼졌어요. 그해는 정해년이라 앞 글자로 치면 붉은 돼지의 해였어요.",
    gold: {
      q: "2027년은 황금 양의 해인가요?",
      a: "아니에요. 앞 글자가 정이라서 붉은 양의 해예요. 황금은 보통 앞 글자가 무나 기인 누런 해에 붙여요. 2007년은 앞 글자가 정인데도 황금돼지해라고 불렀어요. 양띠 해 가운데는 2039년 기미년이 누런 양의 해예요.",
    },
    tale: {
      title: "양에서 왕이 나온 꿈",
      text: "이성계가 임금이 되기 전에 꾼 꿈이라고 전해 와요. 양을 잡으려 하자 뿔과 꼬리가 떨어졌대요. 양이라는 한자에서 뿔과 꼬리를 떼면 임금 왕 자가 남아요. 무학대사는 왕이 될 꿈이라고 풀었다고 해요.",
      figure: {
        alt: "양이라는 한자에서 뿔 두 획과 아래로 뻗은 꼬리를 떼면 임금 왕 자가 남는 그림",
        from: "양",
        to: "임금 왕",
        note: "붉은 점선이 떼어 낸 뿔과 꼬리예요.",
      },
      aside: "양과 염소는 다른 동물이에요. 한자 양 때문에 둘을 헷갈리는 일이 많아요. 날에도 열두 띠가 차례로 붙어요. 정월에 처음 오는 양의 날은 염소날이라고도 불러요.",
    },
    past: {
      title: "지난 정미년에 있었던 일",
      lead: "같은 이름의 해는 60년마다 와요. {year}년 앞의 {ganji}년은 {previous}년이었고 다음은 {next}년이에요.",
      years: [
        {
          year: 1967,
          events: [
            { text: "4월 1일에 구로공단 첫 단지의 준공식이 열렸어요.", links: [{ label: "국가기록원 「구로공단」", href: archive("koreaOfRecord/gurogongdan.do") }] },
            { text: "4월 21일에 과학기술처가 생겼어요.", links: [{ label: "국가기록원 이달의 기록 2015년 4월", href: archive("pages/new_newsletter/2015/04/sub1.html") }] },
            { text: "12월 29일에 지리산이 우리나라 첫 국립공원이 되었어요.", links: [{ label: "국가기록원 「국립공원」", href: archive("koreaOfRecord/nationalPark.do") }] },
          ],
        },
        {
          year: 1907,
          events: [
            {
              name: "정미칠조약",
              text: "7월 24일에 일본이 강요해 맺은 조약이에요. 한일신협약이라고도 해요.",
              links: [{ label: "한국민족문화대백과 「한일신협약」", href: article("E0061918") }],
            },
            {
              name: "정미의병",
              text: "8월 1일에 대한제국 군대가 강제로 해산되자 군인들이 일본군에 맞서 싸웠어요. 이 군인들이 의병에 들어가면서 싸움이 전국으로 퍼졌어요.",
              links: [{ label: "한국민족문화대백과 「정미의병」", href: article("E0050215") }],
            },
          ],
        },
        {
          year: 1727,
          events: [
            {
              name: "정미환국",
              text: "영조가 노론 신하들을 내보내고 소론 신하들을 불러들였어요. 노론과 소론은 조정에서 맞서던 두 무리예요.",
              links: [{ label: "한국민족문화대백과 「정미환국」", href: article("E0050219") }],
            },
          ],
        },
        {
          year: 1547,
          events: [
            {
              name: "정미사화",
              text: "임금의 어머니와 신하가 나라를 망친다는 글이 양재역 벽에 붙었어요. 그 글을 핑계로 많은 선비를 죽이거나 귀양 보냈어요. 양재역 벽서 사건이라고도 해요.",
              links: [{ label: "한국민족문화대백과 「양재역벽서사건」", href: article("E0035718") }],
            },
          ],
        },
      ],
    },
    sources: [
      ...COMMON_SOURCES,
      { label: "취재대행소 왱 「검은 호랑이 해=무슨 뜻?」", href: "https://v.daum.net/v/EapzCXc5J4" },
      { label: "서울신문 「양꿈 꾸고 나서 임금 되고」", href: "https://seoul.co.kr/news/life/2015/01/01/20150101020002" },
      { label: "한국민족문화대백과 「상미일」", href: article("E0027091") },
      { label: "한국민족문화대백과 「염소」", href: article("E0037114") },
    ],
  },
  2028: {
    colorNote: null,
    gold: {
      q: "2028년은 황금 원숭이의 해인가요?",
      a: "누런 원숭이의 해예요. 앞 글자 무가 누런색이에요. 누런색을 황금으로 바꿔 부르기도 해요. 2018년 무술년도 그렇게 황금 개의 해라고 불렀어요.",
    },
    tale: null,
    past: null,
    sources: [...COMMON_SOURCES, { label: "경향신문 「무술년 황금개 들여가세요」", href: "https://www.khan.co.kr/article/201712311502001" }],
  },
};

/** 글을 쓰지 않은 해를 부르면 던진다. 쪽이 있는 해(`YEAR_INFO_YEARS`)를 늘리면 글도 함께 쓴다. */
export function yearStory(year: number): YearStory {
  const story = STORIES[year];
  if (story === undefined) throw new RangeError(`해 이름의 글이 없는 해다: ${year}`);
  return story;
}
