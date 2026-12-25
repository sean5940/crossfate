/**
 * 24절기 쪽(`/jeolgi`)의 글이다. `{term:이}` 처럼 적은 조사는 앞말의 받침을 보고 고른다.
 * 풍속과 속담은 2026-12-25 에 한국민속대백과사전의 그 절기 글을 열어 견주었다. 사전이 한 고장의 일로 적은 것은 고장 이름을 함께 적는다.
 */
import type { TermKey } from "@/content/calendar";

const folkency = (id: number): string => `https://folkency.nfm.go.kr/topic/detail/${id}`;

export const ANSWER = {
  days: "{term}까지 {n}일 남았어요",
  tomorrow: "내일이 {term:이에요}",
  today: "오늘이 {term:이에요}",
  none: "{year}년 절기가 모두 지났어요",
  noneNote: "{year}년 시각은 아직 싣지 못했어요.",
  enters: "{when} 들어요.",
  entered: "{when} 들었어요.",
  at: "{clock}에",
  /** 자정 뒤의 시각은 「오전 12시 33분」 이라고 적으면 한낮과 헷갈린다. */
  pastMidnight: "자정을 {minute}분 넘겨",
  since: "{term:이} 지난 지 {n}일 됐어요.",
  yesterday: "어제 {term:이} 들었어요.",
} as const;

export const QUILT = {
  label: "{year}년 절기 스물넷",
  next: "다음",
  today: "오늘",
} as const;

export const TABLE = {
  title: "{year}년 24절기 표",
  lead: "해가 하늘길을 15도씩 지날 때마다 절기가 하나씩 들어요. 한국 시각으로 적었어요.",
  columns: { term: "절기", date: "날짜", time: "시각", saju: "사주의 달" },
  month: "{month}월",
  year: "{year}년 시작",
  saju: "사주에서는 절기 열두 개가 드는 시각에 달이 바뀌어요. 소한 전날 태어난 아이와 다음 날 태어난 아이는 달의 기둥이 달라요.",
  toManse: "만세력에서 확인하기",
  /** 월력요항이 나오기 전의 해에 붙인다. */
  draft: "공식 달력이 나오기 전의 값이에요.",
} as const;

/** 값과 지점은 2026-12-25 에 보도자료 원문에서 옮겼다. 절기 표의 두 기간은 본문이 적은 1912~1940년과 1991~2020년이다. */
export const COLD = {
  title: "소한이 정말 대한보다 추울까요?",
  lead: "요즘은 소한이 아주 조금 더 추워요. 백 년 전쯤에는 대한이 더 추웠어요.",
  caption: "소한과 대한의 평균기온",
  columns: { period: "기간", sohan: "소한", daehan: "대한" },
  rows: [
    { period: "1912~1940년", sohan: "영하 1.2도", daehan: "영하 2.1도" },
    { period: "1991~2020년", sohan: "0.8도", daehan: "0.9도" },
  ],
  note: "서울, 인천, 강릉, 대구, 부산, 목포 여섯 곳에서 잰 기온이에요.",
  source: { label: "기상청 2021년 4월 27일 보도자료", href: "https://www.kma.go.kr/kma/flexer/html/press/2021/04/27/ATC202104271102111_226ab095-6244-4ed5-86cc-e7b6240fb7e7.hwp.files/Sections1.html" },
} as const;

export interface TermNote {
  /** 한자 이름이다. */
  hanja: string;
  text: string;
  source: string;
}

export const NOTES_TITLE = "절기마다 뜻과 풍속";
export const NOTES_SOURCE = "민속사전에서 보기";

export const NOTES: Readonly<Record<TermKey, TermNote>> = {
  sohan: { hanja: "\u5c0f\u5bd2", source: folkency(4322), text: "작은 추위라는 뜻이에요. 「대한이 소한의 집에 가서 얼어 죽는다」 는 속담이 있어요." },
  daehan: {
    hanja: "\u5927\u5bd2",
    source: folkency(3587),
    text: "큰 추위라는 뜻이에요. 제주에서는 대한 닷새 뒤부터 입춘 사흘 전까지를 신구간이라 불러요. 이사나 집수리를 해도 탈이 없다고 여긴 때예요. 규칙대로 세면 {year}년에는 {singuganFrom}부터 {singuganTo}까지예요.",
  },
  ipchun: {
    hanja: "\u7acb\u6625",
    source: folkency(4758),
    text: "봄에 들어선다는 뜻이에요. 『열양세시기』에는 이날 보리 뿌리를 캐어 세 가닥 이상이면 풍년으로 봤다고 적혀 있어요. 시흥과 여주에서는 다섯 뿌리를 셌어요.",
  },
  usu: { hanja: "\u96e8\u6c34", source: folkency(4639), text: "눈이 녹아 비가 된다는 뜻이에요. 「우수 경칩에 대동강 풀린다」 고 했어요." },
  gyeongchip: { hanja: "\u9a5a\u87c4", source: folkency(3221), text: "겨울잠 자던 벌레가 깨어난다는 뜻이에요. 이날 벽을 바르고 담을 쌓았어요. 흙일을 해도 탈이 없는 날로 여겼거든요." },
  chunbun: { hanja: "\u6625\u5206", source: folkency(5081), text: "봄의 한가운데예요. 낮과 밤의 길이가 거의 같아요. 이날부터 낮이 더 길어져요. 고려 때는 관리들에게 이날 하루 휴가를 주었어요." },
  cheongmyeong: { hanja: "\u6df8\u660e", source: folkency(5014), text: "맑고 밝다는 뜻이에요. 어떤 고장에서는 이날 아이 몫으로 나무를 심고 「내 나무」 라고 불렀어요. 혼인할 때 농을 짜 줄 나무였어요." },
  gogu: { hanja: "\u7a40\u96e8", source: folkency(3265), text: "곡식에 내리는 비라는 뜻이에요. 농가에서는 볍씨를 물에 담갔어요. 이 무렵 서해에서 잡은 조기는 곡우사리라고 불러요." },
  ipha: { hanja: "\u7acb\u590f", source: folkency(4767), text: "여름에 들어선다는 뜻이에요. 못자리에 바람이 불면 볍씨가 한쪽으로 쏠려요. 그래서 「입하 바람에 씨나락 몰린다」 고 했어요." },
  soman: { hanja: "\u5c0f\u6eff", source: folkency(4302), text: "만물이 자라 조금씩 차오른다는 뜻이에요. 이때 부는 바람이 뜻밖에 차서 「소만 바람에 설늙은이 얼어 죽는다」 고 했어요. 설늙은이는 아직 덜 늙은 사람이에요." },
  mangjong: { hanja: "\u8292\u7a2e", source: folkency(3736), text: "벼 같은 곡식의 씨를 뿌리는 때라는 뜻이에요. 「보리는 망종 전에 베라」 고 했어요. 보리를 베어야 그 논에 모를 심을 수 있었거든요." },
  haji: { hanja: "\u590f\u81f3", source: folkency(5224), text: "한 해에서 낮이 가장 길어요. 강원도 평창에서는 햇감자를 캐어 전을 부쳐 먹고 「감자천신한다」 고 했어요." },
  soseo: { hanja: "\u5c0f\u6691", source: folkency(4310), text: "작은 더위라는 뜻이에요. 모를 낸 논에서 김을 매는 때예요. 햇밀이 나오는 때라 밀가루 음식을 많이 해 먹었어요." },
  daeseo: { hanja: "\u5927\u6691", source: folkency(3582), text: "큰 더위라는 뜻이에요. 「염소 뿔도 녹는다」 고 할 만큼 더운 때예요." },
  ipchu: { hanja: "\u7acb\u79cb", source: folkency(4756), text: "가을에 들어선다는 뜻이에요. 조선 때는 입추가 지나 비가 닷새 넘게 이어지면 날이 개기를 비는 제사를 지냈어요." },
  cheoseo: { hanja: "\u8655\u6691", source: folkency(4982), text: "더위가 그친다는 뜻이에요. 장마에 젖은 책과 옷을 꺼내 말렸어요. 「처서가 지나면 모기도 입이 비뚤어진다」 고 해요." },
  baengno: { hanja: "\u767d\u9732", source: folkency(3943), text: "흰 이슬이라는 뜻이에요. 벌초를 시작하는 때예요. 추수 전에 일손이 잠깐 비어 시집간 딸들이 친정에 다녀오기도 했어요." },
  chubun: { hanja: "\u79cb\u5206", source: folkency(5057), text: "가을의 한가운데예요. 낮과 밤의 길이가 다시 비슷해지고 이날부터 밤이 더 길어져요. 호박고지와 박고지를 만들고 산나물을 말려 묵나물을 준비했어요." },
  hallo: { hanja: "\u5bd2\u9732", source: folkency(5231), text: "찬 이슬이라는 뜻이에요. 한로와 상강 무렵에는 추어탕을 즐겨 먹었어요." },
  sanggang: { hanja: "\u971c\u964d", source: folkency(4162), text: "서리가 내린다는 뜻이에요. 국화주를 마시며 가을 나들이를 했어요." },
  ipdong: { hanja: "\u7acb\u51ac", source: folkency(4752), text: "겨울에 들어선다는 뜻이에요. 입동이나 동지에 마을 어른들을 모셔 대접하는 풍속이 있었어요. 치계미라고 불렀어요." },
  soseol: { hanja: "\u5c0f\u96ea", source: folkency(4312), text: "첫눈이 내리는 때라고 붙은 이름이에요. 「소설 추위는 빚을 내서라도 한다」 고 했어요. 이때 추워야 보리가 잘된다고 여겼거든요." },
  daeseol: { hanja: "\u5927\u96ea", source: folkency(3583), text: "큰 눈이라는 뜻이에요. 「눈은 보리의 이불이다」 라고 했어요. 눈이 덮어 주면 보리가 덜 얼어요." },
  dongji: {
    hanja: "\u51ac\u81f3",
    source: folkency(3637),
    text: "한 해에서 밤이 가장 길어요. 음력으로 초순에 들면 애동지, 중순이면 중동지, 하순이면 노동지라고 해요. {year}년 동지는 음력 {lunarMonth}월 {lunarDay}일이라 {dongji:이에요}.",
  },
};

export const DONGJI_NAMES = { early: "애동지", middle: "중동지", late: "노동지" } as const;

/** 그해에만 맞는 말이다. 표의 해가 바뀌면 화면에서 빠진다. */
export const YEAR_NOTES: Readonly<Record<number, Partial<Record<TermKey, string>>>> = {
  2027: { sanggang: "2027년에는 자정을 33분 넘겨 들어서 2026년보다 날짜가 하루 늦어요." },
};

export const NEXT_YEAR = {
  title: "{year}년 24절기",
  lead: "절기는 해마다 여섯 시간쯤 늦어져요. 2월 29일이 끼면 열여덟 시간쯤 당겨져요.",
} as const;

export const COUNTED = {
  title: "절기를 기준으로 세는 날",
  items: {
    hansik: { name: "한식", text: "동지에서 105일 뒤예요. 음력 명절이 아니에요." },
    chobok: { name: "초복", text: "날마다 붙는 간지에서 「경」 으로 시작하는 날을 하지부터 세요. 셋째가 초복이에요." },
    jungbok: { name: "중복", text: "하지부터 세어 넷째 「경」 날이에요." },
    malbok: { name: "말복", text: "입추 뒤에 처음 오는 「경」 날이에요." },
  },
  sources: [
    { label: "민속사전 「한식」", href: folkency(5233) },
    { label: "민속사전 「삼복」", href: folkency(4130) },
  ],
} as const;

export const FAQ = {
  title: "자주 묻는 것",
  items: [
    {
      q: "24절기는 음력이에요?",
      a: "아니에요. 해의 자리로 정해서 양력 날짜가 거의 같아요. 음력 날짜는 해마다 달라져요.",
      links: [{ label: "한국민족문화대백과사전 「절기」", href: "https://encykorea.aks.ac.kr/Article/E0049791" }],
    },
    {
      q: "왜 한국 날씨와 안 맞아요?",
      a: "절기 이름은 옛 중국 화베이 지방의 날씨에 맞춰 지었어요.",
      links: [{ label: "민속사전 「24절기」", href: folkency(8970) }],
    },
    {
      q: "절기 사이는 늘 15일이에요?",
      a: "조금씩 달라요. {year}년에는 {shortDays}일 {shortHours}시간에서 {longDays}일 {longHours}시간까지 벌어져요.",
      links: [],
    },
  ],
} as const;

export const PHONE = {
  title: "휴대폰 달력에 넣기",
  text: "{year}년 절기 스물넷이 음력 명절과 함께 들어 있는 파일이에요.",
} as const;

export const MORE = {
  title: "이어서 볼 곳",
  calendar: "{year}년 달력 보고 인쇄하기",
  manse: "태어난 날의 사주 여덟 글자 보기",
  lunar: "음력 날짜를 양력으로 바꾸기",
  year: "{year}년은 무슨 해인지 보기",
} as const;

export const SOURCE = {
  title: "출처",
  text: "한국천문연구원이 낸 시각이에요.",
  link: "천문연 달력자료",
} as const;
