/**
 * 표현 자료를 검사하는 규칙이다(ADR-0074 6절). 시험과 서버만 쓴다. 순수 모듈이다.
 * 산통 자료의 언어마다 다른 규칙은 `SANTONG_TEXT_RULES` 한 표에 모은다. 언어를 더하면 이 표도 채워야 타입이 맞는다.
 */
import { OMIKUJI_EXTRA_ITEMS_V2, OMIKUJI_SLIP_POOL_KO_V2, type OmikujiFortuneItemV2 } from "../omikuji/slips-v2.ko";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_HYUNG_SLIP_GRADES,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_MIN_LINES,
  OMIKUJI_SLIP_MIN_POEMS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiSlipGrade,
  type OmikujiSlipPool,
} from "../omikuji/slips.ko";
import { featureExpressions, omikujiExpressions, santongExpressions } from "./index";
import {
  EXPRESSION_LOCALES,
  FEATURE_EXPRESSION_KEYS,
  type ExpressionLocale,
  type FeatureExpressionPack,
  type OmikujiExpressionPack,
  type SantongTextLocale,
  type Sourced,
} from "./types";

/** 산통 자료가 덮는 항목이다. 화면을 연 언어는 모두 문구 2판의 열 항목을 갖춘다. */
export const SANTONG_TEXT_ITEMS: readonly OmikujiFortuneItemV2[] = [...OMIKUJI_FORTUNE_ITEMS, ...OMIKUJI_EXTRA_ITEMS_V2];

/** 한국 산통을 다른 나라의 뽑기로 읽히게 하는 말이다. 영어 자료의 글과 출처 주소에 쓰지 않는다. */
export const EXPRESSION_FOREIGN_DRAW_TERMS_EN = [
  "omikuji", "o-mikuji", "kuji", "shrine", "shinto", "japan", "japanese", "kyoto", "blessing", "temple",
] as const;

/** 같은 규칙의 일본어 판이다. 산통을 일본의 뽑기나 신사·절의 것으로 읽히게 하는 말이다. */
export const EXPRESSION_FOREIGN_DRAW_TERMS_JA = [
  "\u304f\u3058", // 구지(히라가나)
  "\u30af\u30b8", // 구지(가타카나)
  "\u7c64", // 첨
  "\u5fa1\u795e", // 어신
  "\u795e\u793e", // 신사
  "\u795e\u69d8", // 신령님
  "\u4ecf", // 불
  "\u5bfa", // 절
  "\u65e5\u672c", // 일본
  "omikuji",
] as const;

/** 구설 문구는 말다툼과 오해만 다룬다. 이사 문구는 날과 방위를 정하지 않고 계약과 돈을 말하지 않는다. */
export const EXPRESSION_ITEM_TERMS_EN: Partial<Readonly<Record<OmikujiFortuneItemV2, readonly string[]>>> = {
  gossip: ["lawsuit", "sue", "court", "lawyer", "police", "judge", "verdict", "slander"],
  move: [
    "north", "south", "east", "west", "lunar", "lucky day", "deposit", "loan", "mortgage", "contract",
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  ],
};

/** 같은 규칙의 일본어 판이다. */
export const EXPRESSION_ITEM_TERMS_JA: Partial<Readonly<Record<OmikujiFortuneItemV2, readonly string[]>>> = {
  gossip: [
    "\u8a34\u8a1f", // 소송
    "\u88c1\u5224", // 재판
    "\u8b66\u5bdf", // 경찰
    "\u5f01\u8b77\u58eb", // 변호사
    "\u4e2d\u50b7", // 중상
  ],
  move: [
    "\u6771", // 동
    "\u897f", // 서
    "\u5357", // 남
    "\u5317", // 북
    "\u65b9\u4f4d", // 방위
    "\u65e7\u66a6", // 음력
    "\u5409\u65e5", // 길일
    "\u5927\u5b89", // 대안
    "\u66dc\u65e5", // 요일
    "\u5951\u7d04", // 계약
    "\u6577\u91d1", // 보증금
    "\u30ed\u30fc\u30f3", // 대출
  ],
};

/** 한글 자모와 음절이다. 한국어 밖 자료에 한국어가 남았는지 본다. */
export const HANGUL_PATTERN = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;

/** 흉 등급 문구에 쓰지 않는 영어 낱말이다. */
const MISFORTUNE_TERMS_EN = [
  "curse", "disaster", "catastrophe", "doom", "death", "die", "dies", "accident", "danger", "dangerous", "ruin",
  "evil spirit", "ward off", "right now", "buy", "purchase", "pay", "payment",
] as const;
/** 건강 문구에 쓰지 않는 영어 낱말이다. `diagnos` 는 낱말의 앞부분으로 본다. */
const HEALTH_TERMS_EN = [
  "diagnos", "disease", "illness", "medicine", "medication", "pill", "drug", "treatment", "therapy", "doctor",
  "hospital", "cure", "symptom",
] as const;
/** 흉 등급 문구에 쓰지 않는 일본어 낱말이다. */
const MISFORTUNE_TERMS_JA = [
  "\u4e0d\u5409", // 불길
  "\u707d\u3044", // 재앙
  "\u707d\u96e3", // 재난
  "\u546a\u3044", // 저주
  "\u6b7b", // 죽음
  "\u4e8b\u6545", // 사고
  "\u5371\u967a", // 위험
  "\u7834\u6ec5", // 파멸
  "\u5384\u6255\u3044", // 액막이
  "\u4eca\u3059\u3050", // 지금 당장
  "\u8cfc\u5165", // 구입
  "\u6c7a\u6e08", // 결제
] as const;
/** 건강 문구에 쓰지 않는 일본어 낱말이다. */
const HEALTH_TERMS_JA = [
  "\u85ac", // 약
  "\u6cbb\u7642", // 치료
  "\u8a3a\u5bdf", // 진찰
  "\u53d7\u8a3a", // 수진
  "\u75c5\u9662", // 병원
  "\u75c7\u72b6", // 증상
  "\u8a3a\u65ad", // 진단
  "\u75c5", // 병
] as const;

/** 흉한 말·건강 문구 기준표의 영어 판이다. */
export const EXPRESSION_FORBIDDEN_TERMS_EN: readonly string[] = [...MISFORTUNE_TERMS_EN, ...HEALTH_TERMS_EN];
/** 같은 표의 일본어 판이다. */
export const EXPRESSION_FORBIDDEN_TERMS_JA: readonly string[] = [...MISFORTUNE_TERMS_JA, ...HEALTH_TERMS_JA];

/**
 * 번체 중국어·태국어·베트남어의 같은 표다. 낱말은 한국 산통을 그 나라 사원의 점대로 읽히게 하는 말까지 넣었다.
 * 태국어는 낱말을 띄어 쓰지 않아 다른 낱말의 토막에 걸리지 않게 긴 꼴로 적는다.
 */
const TERMS_ZH_TH_VI: Readonly<Record<"zh-hant" | "th" | "vi", Readonly<Record<"misfortune" | "health" | "foreignDraw" | "gossip" | "move", readonly string[]>>>> = {
  "zh-hant": {
    misfortune: [
      "\u707d", // 재앙
      "\u5384", // 액
      "\u8a5b\u5492", // 저주
      "\u6b7b", // 죽음
      "\u4e8b\u6545", // 사고
      "\u5371\u96aa", // 위험
      "\u6bc0\u6ec5", // 파멸
      "\u5316\u89e3", // 액막이
      "\u99ac\u4e0a", // 지금 당장
      "\u8cfc\u8cb7", // 구매
      "\u4ed8\u6b3e", // 결제
    ],
    health: [
      "\u85e5", // 약
      "\u6cbb\u7642", // 치료
      "\u8a3a", // 진찰
      "\u91ab", // 의사와 병원
      "\u75c7", // 증상
      "\u75c5", // 병
    ],
    foreignDraw: [
      "\u6c42\u7c64", // 점대 뽑기
      "\u62bd\u7c64", // 추첨
      "\u7c64\u8a69", // 점괘 시
      "\u89e3\u7c64", // 점괘 풀이
      "\u9748\u7c64", // 신령한 점대
      "\u795e\u7c64", // 신의 점대
      "\u5edf", // 사당
      "\u5bfa", // 절
      "\u795e\u660e", // 신령
      "\u7b4a", // 점치는 반달 조각
      "\u65e5\u672c", // 일본
      "omikuji",
    ],
    gossip: [
      "\u8a34\u8a1f", // 소송
      "\u6cd5\u9662", // 법원
      "\u8b66\u5bdf", // 경찰
      "\u5f8b\u5e2b", // 변호사
      "\u8ab9\u8b17", // 비방
    ],
    move: [
      "\u65b9\u4f4d", // 방위
      "[\u6771\u897f\u5357\u5317]\u65b9", // 네 방향
      "\u671d[\u6771\u897f\u5357\u5317]", // 네 방향
      "\u8fb2\u66c6", // 음력
      "\u5409\u65e5", // 길일
      "\u661f\u671f[\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u65e5\u5929]", // 요일
      "\u5408\u7d04", // 계약
      "\u62bc\u91d1", // 보증금
      "\u8cb8\u6b3e", // 대출
    ],
  },
  th: {
    misfortune: [
      "คำสาป", "หายนะ", "ภัยพิบัติ", "ตาย", "อุบัติเหตุ", "อันตราย", "พินาศ", "เคราะห์", "เดี๋ยวนี้", "ซื้อ",
      "จ่ายเงิน", "ชำระเงิน",
    ],
    health: [
      "กินยา", "ยาเม็ด", "รักษาโรค", "หมอ", "โรงพยาบาล", "อาการ", "วินิจฉัย", "โรค", "ป่วย",
    ],
    foreignDraw: [
      "เซียมซี", "เสี่ยงเซียม", "ไปวัด", "ในวัด", "ศาลเจ้า", "ศาลพระ", "ญี่ปุ่น", "โอมิคุจิ", "omikuji",
    ],
    gossip: [
      "ฟ้องร้อง", "ศาล", "ทนาย", "ตำรวจ", "หมิ่นประมาท",
    ],
    move: [
      "ทิศ", "ฤกษ์", "จันทรคติ", "วันมงคล", "สัญญา", "มัดจำ", "เงินกู้", "วันจันทร์", "วันอังคาร", "วันพุธ",
      "วันพฤหัส", "วันศุกร์", "วันเสาร์", "วันอาทิตย์",
    ],
  },
  vi: {
    misfortune: [
      "lời nguyền", "tai họa", "thảm họa", "chết", "tai nạn", "nguy hiểm", "diệt vong", "giải hạn", "ngay lập tức",
      "mua", "thanh toán", "trả tiền",
    ],
    health: [
      "thuốc", "điều trị", "chữa", "bác sĩ", "bệnh", "bệnh viện", "triệu chứng", "chẩn đoán",
    ],
    foreignDraw: [
      "xăm", "gieo quẻ", "chùa", "đền", "miếu", "Nhật Bản", "omikuji",
    ],
    gossip: [
      "kiện", "tòa án", "luật sư", "cảnh sát", "công an", "vu khống",
    ],
    move: [
      "hướng", "phía đông", "phía tây", "phía nam", "phía bắc", "âm lịch", "ngày lành", "hợp đồng", "đặt cọc",
      "tiền cọc", "vay", "chủ nhật", "vào thứ",
    ],
  },
};

/** 한국 기능 이름에 쓰면 안 되는 일본 풍습 이름이다. 차례로 액년, 육요, 대안과 앞 둘의 로마자다. */
export const FOREIGN_CUSTOM_FEATURE_NAME_TERMS = [
  "\u5384\u5e74",
  "\u516d\u66dc",
  "\u5927\u5b89",
  "yakudoshi",
  "rokuyo",
] as const;

/** 영어는 낱말 경계로 봐서 `diet` 가 `die` 에 걸리지 않는다. */
const enPattern = (term: string) => new RegExp(term === "diagnos" ? `\\b${term}` : `\\b${term}\\b`, "i");
/** 낱말 사이를 띄지 않는 언어는 글자가 이어진 자리를 모두 본다. */
const partPattern = (term: string) => new RegExp(term, "iu");
/** 베트남어는 성조가 붙은 글자까지 낱말로 봐서 `mua` 가 `mưa` 나 `muối` 에 걸리지 않는다. */
const wordPattern = (term: string) => new RegExp(`(?<!\\p{L})${term}(?!\\p{L})`, "iu");

type ItemTerms = Partial<Readonly<Record<OmikujiFortuneItemV2, readonly string[]>>>;

export interface SantongTextRules {
  /** 흉 등급 문구에 쓰지 않는 말이다. 겁주는 말과 값을 치르게 하는 말이다. */
  misfortune: readonly RegExp[];
  health: readonly RegExp[];
  /** 다른 나라의 뽑기로 읽힐 말이다. 출처 주소에도 쓰지 않는다. */
  foreignDraw: readonly RegExp[];
  items: Partial<Readonly<Record<OmikujiFortuneItemV2, readonly RegExp[]>>>;
}

const itemPatterns = (terms: ItemTerms, pattern: (term: string) => RegExp): SantongTextRules["items"] =>
  Object.fromEntries(Object.entries(terms).map(([item, words]) => [item, words.map(pattern)]));

function rulesFrom(locale: keyof typeof TERMS_ZH_TH_VI, pattern: (term: string) => RegExp, money: RegExp): SantongTextRules {
  const { misfortune, health, foreignDraw, gossip, move } = TERMS_ZH_TH_VI[locale];
  return {
    misfortune: [...misfortune.map(pattern), money],
    health: health.map(pattern),
    foreignDraw: foreignDraw.map(pattern),
    items: itemPatterns({ gossip, move }, pattern),
  };
}

/** 값을 뜻하는 `$` 와 나라마다의 돈 단위는 숫자에 붙을 때만 본다. */
export const SANTONG_TEXT_RULES: Readonly<Record<SantongTextLocale, SantongTextRules>> = {
  en: {
    misfortune: [...MISFORTUNE_TERMS_EN.map(enPattern), /\$\s*\d|\d\s*\$/],
    health: HEALTH_TERMS_EN.map(enPattern),
    foreignDraw: EXPRESSION_FOREIGN_DRAW_TERMS_EN.map(enPattern),
    items: itemPatterns(EXPRESSION_ITEM_TERMS_EN, enPattern),
  },
  ja: {
    misfortune: [...MISFORTUNE_TERMS_JA.map(partPattern), /[0-9\uff10-\uff19]\s*\u5186/],
    health: HEALTH_TERMS_JA.map(partPattern),
    foreignDraw: EXPRESSION_FOREIGN_DRAW_TERMS_JA.map(partPattern),
    items: itemPatterns(EXPRESSION_ITEM_TERMS_JA, partPattern),
  },
  "zh-hant": rulesFrom("zh-hant", partPattern, /[0-9]\s*\u5143/),
  th: rulesFrom("th", partPattern, /[0-9]\s*บาท/),
  vi: rulesFrom("vi", wordPattern, /[0-9]\s*(đồng|₫)/i),
};

/** 기능 소개의 글자 수와 본문에 들 나라 이름이다. 일본어 쪽 나라 이름은 한국이다. */
const INTRO_RULES: Readonly<Record<ExpressionLocale, { min: number; max: number; country: string }>> = {
  en: { min: 40, max: 300, country: "Korea" },
  ja: { min: 20, max: 150, country: "\u97d3\u56fd" },
};

export interface ExpressionViolation<L extends SantongTextLocale = ExpressionLocale> {
  locale: L;
  /** 예: `omikuji.lines.daikichi.wish` */
  path: string;
  rule: string;
  detail: string;
}

type Add = (rule: string, path: string, detail: string) => void;

function collect<L extends SantongTextLocale>(locale: L, check: (add: Add) => void): readonly ExpressionViolation<L>[] {
  const found: ExpressionViolation<L>[] = [];
  check((rule, path, detail) => found.push({ locale, path, rule, detail }));
  return found;
}

function checkFilled(add: Add, path: string, text: string | undefined): text is string {
  if (text === undefined || text.trim() === "") {
    add("missing", path, "글이 비어 있다");
    return false;
  }
  if (HANGUL_PATTERN.test(text)) add("hangul", path, text);
  return true;
}

function checkSources(add: Add, path: string, name: Sourced<string> | undefined): void {
  const sources = name?.sources ?? [];
  if (name && (sources.length === 0 || !sources.every((url) => url.startsWith("https://")))) {
    add("source", path, "https:// 로 시작하는 출처가 하나 이상 있어야 한다");
  }
}

/** 한국어 두 판에서 그 칸이 가진 줄 수다. 1판에는 이사·구설이 없다. */
function koLineCounts(ko: OmikujiSlipPool, grade: OmikujiSlipGrade, item: OmikujiFortuneItemV2): number[] {
  const first: Partial<Record<OmikujiFortuneItemV2, readonly string[]>> = ko.lines[grade];
  return [first[item]?.length ?? 0, OMIKUJI_SLIP_POOL_KO_V2.lines[grade][item].length];
}

/** 빠진 키, 모자란 줄과 시, 남은 한글, 금지 표현, 다른 나라의 뽑기로 읽힐 말, 기능 소개 규칙을 어긴 자리를 낸다. */
export function expressionPackViolations(locale: ExpressionLocale, ko?: OmikujiSlipPool): readonly ExpressionViolation[] {
  return packViolations(locale, omikujiExpressions(locale), featureExpressions(locale), ko);
}

/** `expressionPackViolations` 의 몸통이다. 시험이 망가뜨린 자료를 넣어 볼 수 있게 자료를 인자로 받는다. */
export function packViolations(
  locale: ExpressionLocale,
  omikuji: OmikujiExpressionPack,
  features: FeatureExpressionPack,
  ko: OmikujiSlipPool = OMIKUJI_SLIP_POOL_KO,
): readonly ExpressionViolation[] {
  return [...santongPackViolations(locale, omikuji, ko), ...featurePackViolations(locale, features)];
}

/** 산통 자료만 본다. 기능 소개가 없는 언어도 이 함수로 본다. */
export function santongPackViolations<L extends SantongTextLocale>(
  locale: L,
  omikuji: OmikujiExpressionPack = santongExpressions(locale),
  ko: OmikujiSlipPool = OMIKUJI_SLIP_POOL_KO,
): readonly ExpressionViolation<L>[] {
  const rules = SANTONG_TEXT_RULES[locale];
  const hits = (patterns: readonly RegExp[] | undefined, text: string) => patterns?.some((pattern) => pattern.test(text)) === true;
  return collect(locale, (add) => {
    const checkText = (path: string, text: string | undefined, tables: { misfortune?: boolean; item?: OmikujiFortuneItemV2 } = {}) => {
      if (!checkFilled(add, path, text)) return;
      if (tables.misfortune && hits(rules.misfortune, text)) add("forbidden-misfortune", path, text);
      if (tables.item === "health" && hits(rules.health, text)) add("forbidden-health", path, text);
      if (hits(rules.foreignDraw, text)) add("foreign-draw", path, text);
      if (tables.item && hits(rules.items[tables.item], text)) add("forbidden-item", path, text);
    };
    const checkName = (path: string, name: Sourced<string> | undefined) => {
      checkText(path, name?.value);
      checkSources(add, path, name);
      const sources = name?.sources ?? [];
      if (sources.some((url) => hits(rules.foreignDraw, url))) add("foreign-draw", path, sources.join(" "));
    };

    checkName("omikuji.name", omikuji.name);
    checkText("omikuji.poemForm", omikuji.poemForm);
    // 타입은 키가 모두 있다고 보지만 망가진 자료도 받으므로 빠진 키를 따로 살핀다.
    const grades: Partial<OmikujiExpressionPack["grades"]> = omikuji.grades;
    for (const grade of OMIKUJI_SLIP_GRADES) {
      const entry = grades[grade];
      if (entry === undefined) {
        add("missing", `omikuji.grades.${grade}`, "등급이 없다");
        continue;
      }
      checkName(`omikuji.grades.${grade}.name`, entry.name);
      checkText(`omikuji.grades.${grade}.description`, entry.description, { misfortune: OMIKUJI_HYUNG_SLIP_GRADES.includes(grade) });
    }
    const items: Partial<Record<OmikujiFortuneItemV2, { name: Sourced<string> }>> = omikuji.items;
    for (const item of SANTONG_TEXT_ITEMS) checkName(`omikuji.items.${item}.name`, items[item]?.name);

    const allLines: Partial<Record<string, Partial<Record<string, readonly string[]>>>> = omikuji.lines;
    for (const grade of OMIKUJI_SLIP_GRADES) {
      const misfortune = OMIKUJI_HYUNG_SLIP_GRADES.includes(grade);
      for (const item of SANTONG_TEXT_ITEMS) {
        const path = `omikuji.lines.${grade}.${item}`;
        const lines = allLines[grade]?.[item] ?? [];
        const need = Math.max(OMIKUJI_SLIP_MIN_LINES, ...koLineCounts(ko, grade, item));
        if (lines.length < need) add("line-count", path, `${need}줄이 있어야 하는데 ${lines.length}줄이다`);
        lines.forEach((line, at) => checkText(`${path}.${at}`, line, { misfortune, item }));
      }
    }

    const allPoems: Partial<OmikujiExpressionPack["poems"]> = omikuji.poems;
    for (const grade of OMIKUJI_SLIP_GRADES) {
      const misfortune = OMIKUJI_HYUNG_SLIP_GRADES.includes(grade);
      const path = `omikuji.poems.${grade}`;
      const poems = allPoems[grade] ?? [];
      const numbers = new Set(poems.map(({ no }) => no));
      const unpaired = [...ko.poems[grade], ...OMIKUJI_SLIP_POOL_KO_V2.poems[grade]].filter(({ no }) => !numbers.has(no)).map(({ no }) => no);
      if (numbers.size < OMIKUJI_SLIP_MIN_POEMS || unpaired.length > 0) {
        add("poem-count", path, `서로 다른 번호가 ${numbers.size}편이고 짝이 없는 한국어 번호는 [${unpaired.join(", ")}] 이다`);
      }
      poems.forEach(({ lines }, at) => {
        for (const row of [0, 1, 2] as const) checkText(`${path}.${at}.lines.${row}`, lines[row], { misfortune });
      });
    }
  });
}

function featurePackViolations(locale: ExpressionLocale, features: FeatureExpressionPack): readonly ExpressionViolation[] {
  const intro = INTRO_RULES[locale];
  const allFeatures: Partial<FeatureExpressionPack> = features;
  return collect(locale, (add) => {
    for (const key of FEATURE_EXPRESSION_KEYS) {
      const feature = allFeatures[key];
      checkFilled(add, `features.${key}.name`, feature?.name.value);
      checkSources(add, `features.${key}.name`, feature?.name);
      checkFilled(add, `features.${key}.intro`, feature?.intro);
      if (feature === undefined) continue;
      const name = feature.name.value.toLowerCase();
      if (FOREIGN_CUSTOM_FEATURE_NAME_TERMS.some((term) => name.includes(term))) {
        add("foreign-custom", `features.${key}.name`, feature.name.value);
      }
      const length = [...feature.intro.trim()].length;
      if (length < intro.min || length > intro.max) {
        add("intro-length", `features.${key}.intro`, `${intro.min}~${intro.max}자여야 하는데 ${length}자다`);
      }
      if (!feature.intro.includes(intro.country)) add("country", `features.${key}.intro`, `${intro.country} 가 없다`);
    }
  });
}

export interface ExpressionSourceEntry {
  locale: ExpressionLocale;
  /** 예: `omikuji.grades.daikichi.name` */
  path: string;
  url: string;
}

/** 뽑기 이름·등급 이름·항목 이름·기능 이름 칸의 출처를 모두 모은다. */
export function collectExpressionSources(): readonly ExpressionSourceEntry[] {
  return EXPRESSION_LOCALES.flatMap((locale) => {
    const omikuji = omikujiExpressions(locale);
    const features = featureExpressions(locale);
    const names: readonly (readonly [string, Sourced<string>])[] = [
      ["omikuji.name", omikuji.name],
      ...OMIKUJI_SLIP_GRADES.map((grade) => [`omikuji.grades.${grade}.name`, omikuji.grades[grade].name] as const),
      ...Object.entries(omikuji.items).map(([item, { name }]) => [`omikuji.items.${item}.name`, name] as const),
      ...FEATURE_EXPRESSION_KEYS.map((key) => [`features.${key}.name`, features[key].name] as const),
    ];
    return names.flatMap(([path, { sources }]) => sources.map((url) => ({ locale, path, url })));
  });
}
