/**
 * 오미쿠지 쪽지의 등급·항목·확률표와 문구 풀이다 (ADR-0069 6절).
 *
 * 등급 순서·항목 순서·확률표는 ADR 값 그대로다. 바꾸면 ADR 과 시험을 함께 고친다.
 * 문구 풀(`OMIKUJI_SLIP_POOL_KO`)은 80칸마다 3줄 이상, 시조는 등급마다 3편 이상, 그림은 등급마다 2장 이상이다.
 * 흉 문구는 겁주지 않고 할 일로 끝낸다. `validateOmikujiSlips` 가 개수·겹침·금지어를 본다.
 */

import { OMIKUJI_SLIP_GRADE_VALUES } from "../../server/omikuji/grades";

// 값은 `grades.ts` 한 곳에 둔다. 분석 이벤트 허용 값 표가 이 큰 문구 파일을 끌어오지 않게 하려는 것이다.
export const OMIKUJI_SLIP_GRADES = OMIKUJI_SLIP_GRADE_VALUES;

export type OmikujiSlipGrade = (typeof OMIKUJI_SLIP_GRADES)[number];

/**
 * 등급의 한국어 이름과 쪽지에 찍는 한자 라벨이다.
 * 한자 라벨은 ADR 이 정한 데이터 값이라 코드 점 이스케이프로 적는다(대길·길·중길·소길·반길·말길·말소길·소흉·흉·대흉).
 */
export const OMIKUJI_SLIP_GRADE_LABELS: Readonly<Record<OmikujiSlipGrade, { ko: string; hanja: string }>> = {
  daikichi: { ko: "대길", hanja: "\u5927\u5409" },
  kichi: { ko: "길", hanja: "\u5409" },
  chukichi: { ko: "중길", hanja: "\u4e2d\u5409" },
  shokichi: { ko: "소길", hanja: "\u5c0f\u5409" },
  hankichi: { ko: "반길", hanja: "\u534a\u5409" },
  suekichi: { ko: "말길", hanja: "\u672b\u5409" },
  sueshokichi: { ko: "말소길", hanja: "\u672b\u5c0f\u5409" },
  shokyo: { ko: "소흉", hanja: "\u5c0f\u51f6" },
  kyo: { ko: "흉", hanja: "\u51f6" },
  daikyo: { ko: "대흉", hanja: "\u5927\u51f6" },
};

/** 등급별 확률(만분율). 합은 10000 이다. */
export const OMIKUJI_SLIP_GRADE_WEIGHTS: Readonly<Record<OmikujiSlipGrade, number>> = {
  daikichi: 1000,
  kichi: 1600,
  chukichi: 1400,
  shokichi: 1400,
  hankichi: 800,
  suekichi: 1000,
  sueshokichi: 800,
  shokyo: 1000,
  kyo: 700,
  daikyo: 300,
};

/** 흉 쪽 등급이다. 이 등급의 문구는 `HYUNG_SLIP_FORBIDDEN_TERMS` 를 쓰지 않는다. */
export const OMIKUJI_HYUNG_SLIP_GRADES: readonly OmikujiSlipGrade[] = ["shokyo", "kyo", "daikyo"];

export const OMIKUJI_FORTUNE_ITEMS = ["wish", "waiting", "lost", "travel", "business", "study", "love", "health"] as const;

export type OmikujiFortuneItem = (typeof OMIKUJI_FORTUNE_ITEMS)[number];

export const OMIKUJI_FORTUNE_ITEM_LABELS: Readonly<Record<OmikujiFortuneItem, string>> = {
  wish: "소원",
  waiting: "기다리는 사람",
  lost: "잃은 물건",
  travel: "여행",
  business: "장사",
  study: "학업",
  love: "연애",
  health: "건강",
};

/** 쪽지 머리의 시조 한 수다. `no` 는 등급 안에서 1부터 센다. */
export interface OmikujiPoem {
  no: number;
  chojang: string;
  jungjang: string;
  jongjang: string;
}

/** 쪽지 그림 한 장이다. `no` 는 등급 안에서 1부터 센다. */
export interface OmikujiArt {
  no: number;
  src: string;
  alt: string;
}

export interface OmikujiSlipPool {
  lines: Readonly<Record<OmikujiSlipGrade, Readonly<Record<OmikujiFortuneItem, readonly string[]>>>>;
  poems: Readonly<Record<OmikujiSlipGrade, readonly OmikujiPoem[]>>;
  art: Readonly<Record<OmikujiSlipGrade, readonly OmikujiArt[]>>;
}

/** 칸마다 둬야 하는 최소 문구 수, 등급마다 둬야 하는 최소 시조·그림 수다(ADR-0069 2.5, UXDR-0064 2절). */
export const OMIKUJI_SLIP_MIN_LINES = 3;
export const OMIKUJI_SLIP_MIN_POEMS = 3;
export const OMIKUJI_SLIP_MIN_ART = 2;

const LINES: OmikujiSlipPool["lines"] = {
  daikichi: {
    wish: [
      "오래 미뤄 둔 부탁을 오늘 꺼내면 들어줄 사람이 있어요.",
      "적어 둔 소원 하나가 이번 달 안에 모양을 갖춰요.",
      "바라던 일이 생각보다 빨리 문을 두드려요.",
    ],
    waiting: [
      "기다리던 연락이 오늘 저녁 전에 와요.",
      "먼저 안부를 보내면 반가운 답이 곧 돌아와요.",
      "약속 시간보다 일찍 도착하는 사람이 있어요.",
    ],
    lost: [
      "잃은 물건은 가방 안쪽 주머니에서 나와요.",
      "자주 앉는 자리 근처를 보면 바로 찾아요.",
      "빌려준 물건이 생각지 않은 날 돌아와요.",
    ],
    travel: [
      "떠나기 좋은 날이에요. 처음 가는 길에서 좋은 가게를 만나요.",
      "짐을 가볍게 꾸리면 돌아오는 길이 더 즐거워요.",
      "함께 간 사람과 오래 이야기할 장면이 생겨요.",
    ],
    business: [
      "오늘 건넨 제안은 웃으며 받아들여져요.",
      "단골이 새 손님을 데려와요.",
      "미뤄 둔 계산을 끝내면 남는 몫이 보여요.",
    ],
    study: [
      "어제 막혔던 문제가 아침에 풀려요.",
      "소리 내어 읽은 부분이 시험에 그대로 나와요.",
      "모르는 것을 물으면 친절한 설명을 들어요.",
    ],
    love: [
      "마음에 둔 사람과 눈이 마주치는 순간이 와요.",
      "먼저 건넨 짧은 말 한마디가 대화를 길게 이어요.",
      "함께 걷자는 제안에 바로 좋다는 답을 들어요.",
    ],
    health: [
      "푹 자고 일어난 아침이 하루를 가볍게 만들어요.",
      "점심 뒤 짧게 걸으면 오후가 개운해요.",
      "물을 자주 마시면 몸이 한결 가벼워요.",
    ],
  },
  kichi: {
    wish: [
      "작은 소원부터 하나씩 이루어져요.",
      "바라는 일을 한 사람에게 말해 두면 도움이 와요.",
      "손에 쥔 계획을 이번 주에 시작하면 잘 풀려요.",
    ],
    waiting: [
      "기다리는 사람은 이번 주 안에 소식을 보내요.",
      "조금 늦어도 반가운 얼굴로 와요.",
      "답을 재촉하지 않으면 더 좋은 답이 와요.",
    ],
    lost: [
      "잃은 물건은 집 안에 있어요. 서랍을 하나씩 열어 보세요.",
      "어제 입은 옷 주머니를 뒤져 보세요.",
      "누군가 맡아 두고 있다가 돌려줘요.",
    ],
    travel: [
      "가까운 곳으로 가는 나들이가 좋아요.",
      "길을 잘못 들어도 좋은 풍경을 만나요.",
      "출발 시간을 넉넉히 잡으면 여유롭게 다녀와요.",
    ],
    business: [
      "꾸준히 하던 일에 손님이 늘어요.",
      "인사를 먼저 챙기면 다시 찾는 사람이 생겨요.",
      "작은 거래가 다음 거래로 이어져요.",
    ],
    study: [
      "매일 같은 시간에 책을 펴면 실력이 붙어요.",
      "친구와 문제를 나눠 풀면 빨리 끝나요.",
      "오답 노트를 다시 보면 점수가 올라요.",
    ],
    love: [
      "편한 자리에서 마음이 가까워져요.",
      "상대 이야기를 끝까지 들으면 사이가 깊어져요.",
      "가볍게 건넨 농담에 상대가 오래 웃어요.",
    ],
    health: [
      "제때 먹고 제때 자면 몸이 잘 따라와요.",
      "계단을 한 층 걸어 올라가 보세요.",
      "저녁에 따뜻한 물로 씻으면 잠이 잘 와요.",
    ],
  },
  chukichi: {
    wish: [
      "소원은 절반쯤 이루어지고 나머지는 조금 더 기다려요.",
      "바라는 일에 날짜를 정하면 가까워져요.",
      "급하게 굴지 않으면 바라던 쪽으로 가요.",
    ],
    waiting: [
      "기다리는 소식은 조금 늦게 오지만 좋은 내용이에요.",
      "먼저 짧게 안부를 물어보세요.",
      "주말 무렵 연락이 닿아요.",
    ],
    lost: [
      "잃은 물건은 생각보다 가까운 곳에 있어요.",
      "지나온 길을 차분히 되짚으면 나와요.",
      "물건을 둔 자리를 사진으로 남기는 버릇을 들이세요.",
    ],
    travel: [
      "계획한 대로 다녀오면 좋은 여행이 돼요.",
      "날씨를 한 번 확인하고 우산을 챙기세요.",
      "동네 사람이 알려 준 식당이 맛있어요.",
    ],
    business: [
      "들인 만큼 돌아오는 날이에요.",
      "새 일을 벌이기보다 하던 일을 다듬으세요.",
      "약속한 날짜를 지키면 믿고 맡기는 사람이 늘어요.",
    ],
    study: [
      "복습한 만큼 점수가 나와요.",
      "어려운 단원은 쉬운 예제부터 다시 풀어 보세요.",
      "공부할 범위를 작게 나누면 끝까지 가요.",
    ],
    love: [
      "천천히 가까워지는 사이예요.",
      "작은 약속을 지키면 마음을 얻어요.",
      "상대가 좋아하는 것을 하나 기억해 두세요.",
    ],
    health: [
      "무리하지 않으면 몸 상태가 고르게 가요.",
      "어깨를 자주 펴고 팔을 쭉 뻗어 보세요.",
      "밤늦게 휴대폰을 내려놓으면 아침이 가벼워요.",
    ],
  },
  shokichi: {
    wish: [
      "작은 바람은 오늘 이루어져요.",
      "큰 소원은 쪼개서 하나씩 해 보세요.",
      "바라는 일을 종이에 적어 책상에 붙여 두세요.",
    ],
    waiting: [
      "기다리는 사람은 짧은 메시지로 먼저 소식을 전해요.",
      "만날 날을 먼저 제안하면 일이 빨라져요.",
      "기다리는 동안 할 일을 하나 정해 두세요.",
    ],
    lost: [
      "잃은 물건은 며칠 뒤 우연히 눈에 띄어요.",
      "차 안이나 자주 가는 가게에 물어보세요.",
      "새로 장만하기 전에 한 번 더 찾아보세요.",
    ],
    travel: [
      "짧은 여행이 기분을 바꿔 줘요.",
      "동네 산책도 작은 여행이 돼요.",
      "표를 미리 끊어 두면 마음이 편해요.",
    ],
    business: [
      "작은 이익이 차곡차곡 쌓여요.",
      "손님 한 사람의 말을 귀담아들으세요.",
      "장부를 맞춰 보면 새는 돈이 보여요.",
    ],
    study: [
      "하루 한 쪽씩 나아가면 돼요.",
      "외울 것은 잠들기 전에 한 번 더 보세요.",
      "모르는 낱말은 그날 바로 찾아보세요.",
    ],
    love: [
      "작은 선물이 마음을 전해요.",
      "답장이 늦어도 서운해하지 말고 기다려 보세요.",
      "함께 먹은 음식 이야기로 대화가 즐거워져요.",
    ],
    health: [
      "가벼운 산책이 기분을 맑게 해요.",
      "아침 햇볕을 조금 쬐어 보세요.",
      "자기 전에 따뜻한 차 한 잔으로 하루를 마무리하세요.",
    ],
  },
  hankichi: {
    wish: [
      "소원은 반쯤 이루어져요. 남은 반은 손을 더 써야 해요.",
      "바라는 일을 도와줄 사람을 한 명 찾아보세요.",
      "기대를 조금 낮추면 만족이 커져요.",
    ],
    waiting: [
      "기다리는 소식은 반가운 것과 아쉬운 것이 섞여 와요.",
      "연락이 늦으면 한 번 더 물어보세요.",
      "약속 장소를 다시 한 번 확인해 두세요.",
    ],
    lost: [
      "잃은 물건은 찾지만 조금 상해 있어요.",
      "둔 곳이 떠오르지 않으면 하루 쉬었다 찾아보세요.",
      "분실물 센터에 한 번 물어보세요.",
    ],
    travel: [
      "여행은 무난해요. 일정은 느슨하게 잡으세요.",
      "길이 막힐 수 있어요. 출발을 조금 서두르세요.",
      "숙소 위치를 미리 지도로 봐 두세요.",
    ],
    business: [
      "들어오는 돈과 나가는 돈이 비슷해요. 지출을 한 번 살펴보세요.",
      "새 거래처는 한 번 더 알아보고 정하세요.",
      "작은 실수는 바로 사과하면 넘어가요.",
    ],
    study: [
      "아는 것과 모르는 것이 반반이에요. 모르는 쪽부터 보세요.",
      "집중이 흩어지면 자리를 옮겨 보세요.",
      "질문 목록을 만들어 선생님께 가져가세요.",
    ],
    love: [
      "마음이 엇갈릴 때가 있어요. 오해는 바로 풀어 보세요.",
      "서운한 일은 쌓아 두지 말고 말로 꺼내세요.",
      "상대의 하루를 먼저 물어보세요.",
    ],
    health: [
      "피곤이 쌓이기 쉬운 날이에요. 일찍 잠자리에 드세요.",
      "끼니를 거르지 말고 천천히 꼭꼭 씹어 먹어요.",
      "오래 앉아 있었다면 일어나서 몸을 풀어 주세요.",
    ],
  },
  suekichi: {
    wish: [
      "소원은 늦게 이루어져요. 지금 씨앗을 심어 두세요.",
      "오늘 시작한 일이 몇 달 뒤 열매를 맺어요.",
      "조급해하지 않으면 끝에 웃어요.",
    ],
    waiting: [
      "기다리는 사람은 늦게 오지만 꼭 와요.",
      "한동안 소식이 없어도 마음을 놓으세요.",
      "기다리는 동안 내 할 일에 마음을 쏟으세요.",
    ],
    lost: [
      "잃은 물건은 한참 뒤에 나와요.",
      "대청소를 하는 날 찾게 돼요.",
      "물건마다 자리를 정해 두면 다음엔 잃지 않아요.",
    ],
    travel: [
      "이번 여행은 미뤄도 괜찮아요. 다음 계절이 더 좋아요.",
      "가고 싶은 곳 목록을 먼저 만들어 보세요.",
      "돌아올 날을 넉넉히 잡으세요.",
    ],
    business: [
      "지금은 준비할 때예요. 시작은 조금 뒤가 좋아요.",
      "당장의 이익보다 오래 찾아올 손님을 챙기세요.",
      "배울 것이 있으면 지금 배워 두세요.",
    ],
    study: [
      "늦게 트이는 공부예요. 꾸준히 하면 뒤에 치고 올라가요.",
      "기초를 다시 다지면 나중에 빨라져요.",
      "오늘 공부한 내용을 세 줄로 적어 보세요.",
    ],
    love: [
      "천천히 무르익는 인연이에요.",
      "지금은 친구처럼 지내도 괜찮아요.",
      "마음을 서두르지 말고 시간을 함께 보내 보세요.",
    ],
    health: [
      "생활 습관 하나를 바꾸면 몇 주 뒤 몸이 달라져요.",
      "자는 시간을 날마다 같게 맞춰 보세요.",
      "가까운 거리는 걸어서 다녀 보세요.",
    ],
  },
  sueshokichi: {
    wish: [
      "소원은 작게 늦게 이루어져요.",
      "바라는 일의 크기를 줄이면 손에 닿아요.",
      "작은 목표 하나를 오늘 끝내 보세요.",
    ],
    waiting: [
      "기다리는 소식은 늦고 짧아요.",
      "답이 없으면 다른 방법으로 연락해 보세요.",
      "기다림이 길어지면 먼저 찾아가 보세요.",
    ],
    lost: [
      "잃은 물건은 찾기 어렵지만 비슷한 것으로 채울 수 있어요.",
      "마지막으로 쓴 곳을 차례로 떠올려 보세요.",
      "아끼는 물건에는 이름표를 붙여 두세요.",
    ],
    travel: [
      "멀리 가기보다 가까운 곳이 좋아요.",
      "일정을 하루 줄이면 덜 지쳐요.",
      "짐 목록을 적어서 빠뜨린 것이 없는지 보세요.",
    ],
    business: [
      "작게 벌고 작게 쓰는 날이에요.",
      "큰 결정은 다음 주로 미루세요.",
      "가까운 사람의 조언을 들어 보세요.",
    ],
    study: [
      "진도가 더디지만 멈추지 않으면 돼요.",
      "쉬운 문제로 자신감을 먼저 찾으세요.",
      "공부 시간을 짧게 여러 번 나눠 보세요.",
    ],
    love: [
      "사이가 조금씩 가까워져요.",
      "작은 친절을 꾸준히 이어 가세요.",
      "상대의 속도에 맞춰 보세요.",
    ],
    health: [
      "몸이 무거운 날이에요. 일정을 가볍게 잡으세요.",
      "따뜻한 국물로 속을 데워 보세요.",
      "잠깐 눈을 감고 숨을 길게 쉬어 보세요.",
    ],
  },
  shokyo: {
    wish: [
      "소원은 아직 멀어요. 오늘은 할 수 있는 작은 일 하나를 해 두세요.",
      "바라는 일이 잠시 멈춰 있어요. 계획을 다시 적어 보세요.",
      "서두르면 엇나가요. 한 걸음씩 가 보세요.",
    ],
    waiting: [
      "기다리는 사람은 늦어요. 먼저 짧은 안부를 보내 보세요.",
      "소식이 엇갈릴 수 있어요. 약속을 글로 남겨 두세요.",
      "기다리는 동안 내 하루를 먼저 챙기세요.",
    ],
    lost: [
      "잃은 물건은 쉽게 나오지 않아요. 지나온 곳을 차례로 적어 보세요.",
      "서두르면 더 못 찾아요. 차 한 잔 마시고 다시 찾아보세요.",
      "아끼는 물건은 오늘부터 둘 자리를 정해 두세요.",
    ],
    travel: [
      "여행은 일정이 꼬이기 쉬워요. 시간을 넉넉히 잡으세요.",
      "출발 전에 표와 지갑을 한 번 더 챙기세요.",
      "처음 가는 길은 낮에 다니세요.",
    ],
    business: [
      "손이 많이 가는 날이에요. 계산을 두 번 확인하세요.",
      "새 계약은 하루 더 생각해 보고 정하세요.",
      "말로 한 약속은 메모로 남겨 두세요.",
    ],
    study: [
      "집중이 잘 안 되는 날이에요. 오늘은 복습만 해도 충분해요.",
      "어려운 단원은 내일로 넘기고 쉬운 것부터 하세요.",
      "책상을 치우고 다시 앉아 보세요.",
    ],
    love: [
      "말이 엇갈리기 쉬워요. 하고 싶은 말을 한 번 더 고르세요.",
      "서운한 마음은 하루 지나서 이야기해 보세요.",
      "상대의 사정을 먼저 물어보세요.",
    ],
    health: [
      "피곤이 쌓였어요. 오늘은 일찍 쉬세요.",
      "끼니를 챙겨 먹고 물을 자주 마시세요.",
      "몸이 무거우면 일정을 하나 줄이세요.",
    ],
  },
  kyo: {
    wish: [
      "소원은 이번에는 어려워요. 바라는 일을 작게 나눠 보세요.",
      "기대한 답이 오지 않을 수 있어요. 다른 길을 하나 더 적어 두세요.",
      "오늘은 쉬어 가는 날이에요. 내일 다시 시작해 보세요.",
    ],
    waiting: [
      "기다리는 소식은 오지 않을 수 있어요. 내가 먼저 연락해 보세요.",
      "약속이 미뤄지기 쉬워요. 다음 날짜를 미리 정해 두세요.",
      "기다리는 시간에 미뤄 둔 일을 끝내 보세요.",
    ],
    lost: [
      "잃은 물건은 찾기 어려워요. 꼭 필요한 것부터 다시 마련하세요.",
      "카드나 열쇠라면 오늘 안에 정지나 교체를 신청하세요.",
      "다음에는 물건을 둘 자리를 한 곳으로 정해 두세요.",
    ],
    travel: [
      "먼 길은 미루는 게 좋아요. 가까운 산책으로 바꿔 보세요.",
      "떠나야 한다면 일정을 단순하게 잡으세요.",
      "출발 전에 날씨와 교통편을 확인하세요.",
    ],
    business: [
      "남는 것이 적은 날이에요. 지출을 줄이고 장부를 살펴보세요.",
      "돈이 걸린 결정은 다음 주로 넘기세요.",
      "믿을 만한 사람에게 한 번 더 물어보세요.",
    ],
    study: [
      "결과가 기대보다 낮을 수 있어요. 틀린 문제를 다시 풀어 보세요.",
      "몰아서 하기보다 오늘 한 시간을 꾸준히 써 보세요.",
      "모르는 부분을 친구에게 설명해 보세요.",
    ],
    love: [
      "다투기 쉬운 날이에요. 말하기 전에 숨을 한 번 고르세요.",
      "답이 늦어도 재촉하지 말고 기다려 주세요.",
      "오늘은 혼자만의 시간을 가져 보세요.",
    ],
    health: [
      "몸이 지친 날이에요. 빠듯한 일정은 내일로 미루세요.",
      "따뜻하게 입고 일찍 잠자리에 드세요.",
      "식사를 거르지 말고 천천히 먹어요.",
    ],
  },
  daikyo: {
    wish: [
      "지금이 가장 낮은 자리예요. 여기서부터는 올라갈 일만 남았어요.",
      "소원은 잠시 내려놓고 오늘 할 일 하나만 끝내 보세요.",
      "계획을 처음부터 다시 그려 보세요.",
    ],
    waiting: [
      "기다리는 사람은 오지 않아요. 새로운 사람에게 먼저 말을 걸어 보세요.",
      "연락을 기다리기보다 내가 찾아가 보세요.",
      "기다림을 멈추고 오늘 하루를 내 일로 채워 보세요.",
    ],
    lost: [
      "잃은 물건은 돌아오지 않을 수 있어요. 마음을 접고 새로 마련하세요.",
      "중요한 서류는 오늘 사본을 만들어 두세요.",
      "물건을 잃은 곳에 다시 가서 한 번만 더 물어보세요.",
    ],
    travel: [
      "여행은 다음으로 미루세요. 집에서 쉬는 것이 좋아요.",
      "꼭 떠나야 하면 동행과 함께 가세요.",
      "가는 길과 돌아오는 시간을 가족에게 알려 두세요.",
    ],
    business: [
      "손해를 보기 쉬운 날이에요. 새 일은 시작하지 마세요.",
      "돈을 빌려 달라는 말은 오늘은 거절하세요.",
      "숫자를 한 번 더 맞춰 보고 서명하세요.",
    ],
    study: [
      "생각만큼 되지 않는 날이에요. 기초부터 차근차근 다시 보세요.",
      "오늘은 쉬고 내일 아침에 다시 책을 펴 보세요.",
      "공부 계획표를 새로 짜 보세요.",
    ],
    love: [
      "마음이 멀어지기 쉬워요. 솔직한 말 한마디를 건네 보세요.",
      "지난 일을 꺼내기보다 오늘 할 이야기를 하세요.",
      "혼자 걷는 시간을 가져 보세요.",
    ],
    health: [
      "몸이 많이 지쳤어요. 오늘은 푹 쉬세요.",
      "따뜻한 물을 자주 마시고 일찍 잠자리에 드세요.",
      "하루 일정을 비우고 누워서 쉬어 보세요.",
    ],
  },
};

const poem = (no: number, chojang: string, jungjang: string, jongjang: string): OmikujiPoem => ({ no, chojang, jungjang, jongjang });

const POEMS: OmikujiSlipPool["poems"] = {
  daikichi: [
    poem(1, "동녘 하늘 붉어 오니 새벽길이 환하구나", "닫힌 문 열어 두니 봄바람이 먼저 드네", "아마도 오늘 하루는 웃음으로 차리라"),
    poem(2, "산마루 넘은 해가 들판 가득 내리쬐니", "묵은 씨앗 싹을 틔워 고랑마다 푸르구나", "두어라 거둘 날 오면 곳간 절로 차리라"),
    poem(3, "맑은 물 흘러흘러 큰 바다에 닿았으니", "돛 올린 작은 배가 바람 타고 나아가네", "이 길에 막힘이 없으니 노 저어 가리라"),
  ],
  kichi: [
    poem(1, "뒤뜰에 핀 매화 한 송이 향기 먼저 보내오니", "기다린 손님 오는 소리 대문 밖에 들리네", "차 한 잔 데워 두고서 반겨 맞으리라"),
    poem(2, "구름 걷힌 저 하늘에 달 하나 둥글구나", "밤길 걷는 나그네도 발걸음이 가볍네", "오늘 밤 비춘 이 빛이 내일까지 가리라"),
    poem(3, "봄비 내린 논두렁에 개구리 울음 맑다", "젖은 흙 고르는 손에 땀방울이 반갑네", "가을에 거둘 낟알을 셈해 보며 웃노라"),
  ],
  chukichi: [
    poem(1, "언덕 위 느티나무 그늘 넓게 드리우니", "쉬어 가는 길손마다 땀을 닦고 일어서네", "천천히 가는 걸음도 끝내 닿으리라"),
    poem(2, "물레방아 돌고 돌아 쌀을 찧는 아침이라", "한 바퀴 또 한 바퀴 쉬지 않고 도는구나", "쌓이는 쌀 한 됫박이 한 해 양식 되리라"),
    poem(3, "가을 들판 벼 이삭이 고개 숙여 익어 가니", "새 떼가 날아와도 허수아비 웃고 섰네", "거둘 만큼 거두고서 나눠 먹으리라"),
  ],
  shokichi: [
    poem(1, "처마 밑 제비 한 쌍 집을 짓는 오후로다", "지푸라기 하나하나 물어다가 쌓는구나", "작은 일 모이고 모여 둥지 되리라"),
    poem(2, "개울가 조약돌을 하나둘 건너가니", "발끝이 젖을세라 조심조심 디뎌 가네", "건너편 꽃밭 길이 머지않아 보이리라"),
    poem(3, "아침 이슬 맺힌 풀잎 햇살 받아 반짝이니", "작은 빛 하나에도 마음이 환해지네", "오늘은 이만한 기쁨으로 넉넉하리라"),
  ],
  hankichi: [
    poem(1, "흐린 하늘 한쪽 끝에 파란 틈이 보이누나", "비 올까 개일까 우산 들고 나서 보네", "반쯤은 맑은 날이니 걸어가 보리라"),
    poem(2, "강물이 반쯤 차서 나룻배가 기다리네", "건널까 말까 하는 사이 해가 기울어 가네", "사공을 불러 세우고 물어보고 가리라"),
    poem(3, "고갯길 중턱에서 숨을 잠시 고르노라", "올라온 길 내려다보니 제법 멀리 왔구나", "남은 길 반을 마저 가 쉬어서 넘으리라"),
  ],
  suekichi: [
    poem(1, "겨울 끝 언 땅 속에 뿌리 하나 숨었으니", "눈 녹는 그날까지 조용히 기다리네", "봄 오면 누구보다 먼저 꽃 피우리라"),
    poem(2, "늦게 핀 국화꽃이 서리 속에 더 곱구나", "남들 다 진 자리에서 홀로 향기 피우네", "늦다고 서러워 말라 때가 따로 있느니라"),
    poem(3, "먼 길 떠난 기러기가 해 저물어 돌아오네", "날개는 지쳤어도 길은 잃지 않았구나", "기다린 둥지 안에서 편히 쉬리라"),
  ],
  sueshokichi: [
    poem(1, "가랑비 그친 뒤에 풀잎마다 물방울이라", "작은 싹 고개 들어 하늘 한번 바라보네", "더디게 자란다 해도 자라기는 하느니라"),
    poem(2, "실개천 졸졸 흘러 큰 강 찾아 가는구나", "돌부리에 걸려도 돌아서 흘러가네", "언젠가 바다에 닿을 날 오고야 말리라"),
    poem(3, "저녁연기 피어나는 산골 마을 작은 집에", "등잔불 하나 켜고 바느질을 하는구나", "한 땀씩 꿰맨 옷이 겨울 날 덮으리라"),
  ],
  shokyo: [
    poem(1, "바람 불어 등불이 흔들흔들 하는 밤에", "창문을 닫아 걸고 불씨를 지켜 보네", "내일 아침 해 뜨면 다시 밝아지리라"),
    poem(2, "비 오는 날 장터 길에 사람 발길 드물구나", "좌판을 접어 두고 처마 밑에 앉았노라", "비 그친 다음 날에 다시 펼쳐 보리라"),
    poem(3, "안개 낀 산길에서 길이 잘 안 보이누나", "한 걸음 멈춰 서서 지팡이로 짚어 보네", "더디게 가더라도 바른 길로 가리라"),
  ],
  kyo: [
    poem(1, "먹구름 몰려오니 들일을 거두노라", "쟁기를 처마에 걸고 마루에 앉았구나", "오늘은 쉬어 가고서 내일 다시 나가리라"),
    poem(2, "얼음 언 강가에서 배를 띄울 수 없으니", "나루터 주막에서 몸을 녹여 기다리네", "봄 오면 얼음 풀려서 건너가게 되리라"),
    poem(3, "가지 꺾인 나무에도 새순은 돋는구나", "부러진 자리 아래 푸른 눈이 숨었으니", "서두르지 말고 두어라 때가 오면 자라리라"),
  ],
  daikyo: [
    poem(1, "한겨울 깊은 밤이 가장 길고 어둡구나", "화롯불 곁에 앉아 긴 밤을 보내노라", "새벽은 가장 어두운 끝에 오느니라"),
    poem(2, "바람 지난 바닷가에 부서진 배 남았구나", "널빤지 하나하나 주워 모아 다듬노라", "고쳐 맨 돛을 달고서 다시 나가리라"),
    poem(3, "높은 산 내려와서 골짜기에 닿았으니", "더 내려갈 곳 없이 평평한 땅이로다", "이제는 오를 일만이 남았다 하노라"),
  ],
};

const art = (grade: OmikujiSlipGrade, no: number, alt: string): OmikujiArt => ({ no, src: `/omikuji/art/${grade}-${no}.svg`, alt });

const ART: OmikujiSlipPool["art"] = {
  daikichi: [art("daikichi", 1, "구름 위로 떠오르는 해"), art("daikichi", 2, "구름 사이로 날아오르는 학")],
  kichi: [art("kichi", 1, "꽃이 핀 매화 가지"), art("kichi", 2, "구름 걷힌 하늘의 둥근 달")],
  chukichi: [art("chukichi", 1, "언덕 위 느티나무"), art("chukichi", 2, "물가에서 도는 물레방아")],
  shokichi: [art("shokichi", 1, "처마 밑 제비 둥지"), art("shokichi", 2, "개울을 건너는 조약돌")],
  hankichi: [art("hankichi", 1, "구름에 반쯤 가린 해"), art("hankichi", 2, "강가에서 기다리는 나룻배")],
  suekichi: [art("suekichi", 1, "언 땅에서 고개 드는 새싹"), art("suekichi", 2, "서리 속에 핀 국화")],
  sueshokichi: [art("sueshokichi", 1, "물방울 맺힌 풀잎"), art("sueshokichi", 2, "돌을 돌아 흐르는 실개천")],
  shokyo: [art("shokyo", 1, "바람 부는 밤의 등불"), art("shokyo", 2, "안개 낀 산길과 지팡이")],
  kyo: [art("kyo", 1, "비구름과 처마에 건 쟁기"), art("kyo", 2, "얼어붙은 강가에 묶인 배")],
  daikyo: [art("daikyo", 1, "겨울밤의 초승달과 화로"), art("daikyo", 2, "바닷가에서 다시 매는 돛")],
};

/** 쪽지 문구 풀이다. 문구·시조·그림은 이 서비스가 새로 지었다(ADR-0069 2.5). */
export const OMIKUJI_SLIP_POOL_KO: OmikujiSlipPool = { lines: LINES, poems: POEMS, art: ART };

/** 흉 쪽 등급의 문구·시조가 쓰면 안 되는 말이다. 겁주기, 액막이, 돈 요구를 막는다(UX-epic-20261220-02 N절). */
export const HYUNG_SLIP_FORBIDDEN_TERMS: readonly string[] = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "불태우",
  "없애",
  "풀어 드려",
  "막으려면",
  "지금 바로",
  "결제",
  "구매",
];

/** 흉 문구에 숫자 뒤 「원」 이 붙으면 값을 부르는 말로 본다. */
const PRICE_AFTER_NUMBER = /\d[\d,]*\s*원/;

/** 모든 등급의 건강 문구가 쓰면 안 되는 말이다. 진단·처방으로 읽히지 않게 한다. */
export const HEALTH_FORBIDDEN_TERMS: readonly string[] = ["병", "치료", "진료", "처방", "복용", "약을 드", "병원"];

const HEALTH_DIAGNOSIS = /병이\s*있/;

/** 문구 풀의 잘못을 사람이 읽을 문장으로 돌려준다. 빈 배열이면 문제가 없다. */
export function validateOmikujiSlips(pool: OmikujiSlipPool): string[] {
  const problems: string[] = [];
  const artOwner = new Map<string, OmikujiSlipGrade>();
  for (const grade of OMIKUJI_SLIP_GRADES) {
    const hyung = OMIKUJI_HYUNG_SLIP_GRADES.includes(grade);
    const checkHyung = (where: string, text: string) => {
      if (!hyung) return;
      for (const term of HYUNG_SLIP_FORBIDDEN_TERMS) if (text.includes(term)) problems.push(`${where}: 흉 문구에 「${term}」 이 있다`);
      if (PRICE_AFTER_NUMBER.test(text)) problems.push(`${where}: 흉 문구에 숫자 뒤 「원」 이 있다`);
    };

    for (const item of OMIKUJI_FORTUNE_ITEMS) {
      const where = `${grade}.${item}`;
      const lines = pool.lines[grade]?.[item] ?? [];
      if (lines.length < OMIKUJI_SLIP_MIN_LINES) problems.push(`${where}: 문구가 ${lines.length}줄이다(최소 ${OMIKUJI_SLIP_MIN_LINES}줄)`);
      if (new Set(lines).size !== lines.length) problems.push(`${where}: 같은 문구가 두 번 있다`);
      lines.forEach((line, index) => {
        if (line.trim() === "") problems.push(`${where}[${index}]: 빈 문구다`);
        checkHyung(`${where}[${index}]`, line);
        if (item === "health") {
          for (const term of HEALTH_FORBIDDEN_TERMS) if (line.includes(term)) problems.push(`${where}[${index}]: 건강 문구에 「${term}」 이 있다`);
          if (HEALTH_DIAGNOSIS.test(line)) problems.push(`${where}[${index}]: 건강 문구가 진단처럼 읽힌다`);
        }
      });
    }

    const poems = pool.poems[grade] ?? [];
    if (poems.length < OMIKUJI_SLIP_MIN_POEMS) problems.push(`${grade}: 시조가 ${poems.length}편이다(최소 ${OMIKUJI_SLIP_MIN_POEMS}편)`);
    poems.forEach((entry, index) => {
      const where = `${grade}#${index + 1}`;
      if (entry.no !== index + 1) problems.push(`${where}: 시조 번호가 ${entry.no} 다(${index + 1} 이어야 한다)`);
      for (const line of [entry.chojang, entry.jungjang, entry.jongjang]) {
        if (line.trim() === "") problems.push(`${where}: 빈 장이 있다`);
        checkHyung(where, line);
      }
    });

    const arts = pool.art[grade] ?? [];
    if (arts.length < OMIKUJI_SLIP_MIN_ART) problems.push(`${grade}: 그림이 ${arts.length}장이다(최소 ${OMIKUJI_SLIP_MIN_ART}장)`);
    const srcPattern = new RegExp(`^/omikuji/art/${grade}-\\d+\\.svg$`);
    arts.forEach((entry, index) => {
      const where = `${grade} 그림 ${index + 1}`;
      if (entry.no !== index + 1) problems.push(`${where}: 그림 번호가 ${entry.no} 다`);
      if (!srcPattern.test(entry.src)) problems.push(`${where}: 경로 ${entry.src} 가 등급 이름 꼴이 아니다`);
      if (entry.alt.trim() === "") problems.push(`${where}: 대체 글이 비었다`);
      const owner = artOwner.get(entry.src);
      if (owner !== undefined && owner !== grade) problems.push(`${where}: ${owner} 와 같은 그림을 쓴다`);
      artOwner.set(entry.src, grade);
    });
  }
  return problems;
}
