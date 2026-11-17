// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_DRAW_COPY_KO, OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { FRESH_DRAW_KEY } from "@/components/omikuji/draw-client";
import {
  HOLD_DURATION_MS,
  INITIAL_SHAKE,
  SENSOR_SILENCE_MS,
  SHAKE_NOISE_FLOOR,
  SHAKE_TARGET,
} from "@/components/omikuji/gauge";
import { SHARE_IMAGE_SIZE } from "@/components/omikuji/share-image";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import { findFormalEndings, listKoreanScreenSentences } from "@/lib/copy/haeyo";
import { conventionsCopyCheck } from "@/server/guides/guide-copy";

import {
  OMIKUJI_DRAW_COLUMNS,
  OMIKUJI_RETENTION_DAYS,
  remainingFor,
  type DrawRecord,
  type IssueDrawInput,
} from "../draw-store";
import {
  HYUNG_GRADES,
  OMIKUJI_DAILY_LIMIT,
  OMIKUJI_GRADE_NAMES_KO,
  OMIKUJI_GRADE_WEIGHTS,
  OMIKUJI_GRADES,
  type OmikujiGrade,
} from "../grades";
import { OMIKUJI_DRAWS_ENDPOINT, REQUEST_KEY_PATTERN } from "../handle-draw";
import { createMemoryDrawStore } from "../memory-draw-store";
import { displayShareUrl, omikujiShareUrl, parseResultParams } from "../paths";
import { createSeededRandom, uniformInt, type RandomSource } from "../random";
import { inkArtSrc } from "../result-view";
import { drawTokenCookieString, newDrawToken, readDrawToken } from "../token";
import {
  HYUNG_FORBIDDEN_TERMS,
  PRICE_PATTERN,
  omikujiCopyViolations,
  readingSummary,
  validateOmikujiVerses,
  verseFor,
} from "../verses";

vi.mock("server-only", () => ({}));

const TOKEN = "0123456789abcdef0123456789abcdef";

describe("단계 확률표", () => {
  it("omikuji grade weights sum", () => {
    expect(OMIKUJI_GRADES.map((grade) => OMIKUJI_GRADE_WEIGHTS[grade])).toEqual([1000, 1500, 2500, 3000, 1200, 600, 200]);
    expect(OMIKUJI_GRADES.reduce((sum, grade) => sum + OMIKUJI_GRADE_WEIGHTS[grade], 0)).toBe(10000);
  });

  it("단계 이름·하루 한도·발급 기록 칸·보관 일수가 ADR 원문 값과 같다", () => {
    expect(OMIKUJI_GRADES.map((grade) => OMIKUJI_GRADE_NAMES_KO[grade])).toEqual(["대운", "중운", "소운", "보통", "소흉", "중흉", "대흉"]);
    expect(HYUNG_GRADES).toEqual(["sohyung", "junghyung", "daehyung"]);
    expect(OMIKUJI_DAILY_LIMIT).toBe(3);
    expect(OMIKUJI_DRAW_COLUMNS).toEqual(["draw_id", "request_key", "draw_token", "kst_day", "draw_index", "grade", "verse_no", "issued_at"]);
    expect(OMIKUJI_RETENTION_DAYS).toBe(130);
  });
});

describe("흉 문구 기준", () => {
  it("금지 낱말은 화면 명세의 불안 표현 열둘과 결제로 모는 표현 일곱이다", () => {
    expect(HYUNG_FORBIDDEN_TERMS).toEqual([
      "불길", "재앙", "화를 입", "조심하지 않으면", "큰일", "위험", "망하", "죽", "사고", "병", "저주", "액운",
      "불태우", "없애", "풀어 드려", "막으려면", "지금 바로", "결제", "구매",
    ]);
    expect(PRICE_PATTERN.test("3,000원")).toBe(true);
    expect(PRICE_PATTERN.test("오늘 원하는 일")).toBe(false);
  });

  it("흉 결과 화면에 함께 그려지는 고정 문구에도 금지 낱말과 가격 꼴이 없다", () => {
    const texts = [
      ...Object.values(OMIKUJI_RESULT_COPY_KO).filter((value): value is string => typeof value === "string"),
      ...Object.values(OMIKUJI_RESULT_COPY_KO.inkAlt),
      ...([1, 2, 3] as const).map((n) => OMIKUJI_RESULT_COPY_KO.ordinal(n)),
      ...([1, 2] as const).map((n) => OMIKUJI_RESULT_COPY_KO.redraw(n)),
    ];
    const hits = texts.flatMap((text) => [
      ...HYUNG_FORBIDDEN_TERMS.filter((term) => text.includes(term)).map((term) => `${text}: ${term}`),
      ...(PRICE_PATTERN.test(text) ? [`${text}: 가격`] : []),
    ]);
    expect(hits).toEqual([]);
  });
});

describe("결과 주소 읽기", () => {
  it("회차가 1·3 이면 읽고 0·4·01 이면 null 이다", () => {
    expect(parseResultParams("2026-11-15", "1")).toEqual({ kstDay: "2026-11-15", drawIndex: 1 });
    expect(parseResultParams("2026-11-15", "3")).toEqual({ kstDay: "2026-11-15", drawIndex: 3 });
    expect(parseResultParams("2026-11-15", "0")).toBeNull();
    expect(parseResultParams("2026-11-15", "4")).toBeNull();
    expect(parseResultParams("2026-11-15", "01")).toBeNull();
  });

  it("날짜가 'YYYY-MM-DD' 꼴이 아니거나 비면 null 이다", () => {
    expect(parseResultParams("2026-1-5", "1")).toBeNull();
    expect(parseResultParams("", "1")).toBeNull();
  });
});

describe("공유 주소", () => {
  it("공유 주소는 뽑기 화면 주소에 유입 표시만 붙인다", () => {
    expect(omikujiShareUrl("https://x.example")).toBe(
      "https://x.example/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw",
    );
  });

  it("링크 상자에 보이는 주소는 앞의 https:// 를 뗀다", () => {
    expect(displayShareUrl("https://x.example/omikuji?a=1")).toBe("x.example/omikuji?a=1");
  });
});

describe("뽑기 토큰 쿠키", () => {
  it("다른 쿠키 사이에 낀 32자 소문자 hex 토큰을 읽는다", () => {
    expect(readDrawToken(`consent=1; omikuji_token=${TOKEN}; theme=dark`)).toBe(TOKEN);
  });

  it("토큰이 대문자이거나 31자·33자·빈 값이거나 헤더가 없으면 null 이다", () => {
    expect(readDrawToken(`omikuji_token=${TOKEN.toUpperCase()}`)).toBeNull();
    expect(readDrawToken(`omikuji_token=${TOKEN.slice(1)}`)).toBeNull();
    expect(readDrawToken(`omikuji_token=${TOKEN}0`)).toBeNull();
    expect(readDrawToken("omikuji_token=")).toBeNull();
    expect(readDrawToken(null)).toBeNull();
  });

  it("https 요청이면 쿠키 문자열 끝에 Secure 가 붙고 아니면 붙지 않는다", () => {
    expect(drawTokenCookieString(TOKEN, false)).toBe(
      `omikuji_token=${TOKEN}; Path=/; Max-Age=11232000; HttpOnly; SameSite=Lax`,
    );
    expect(drawTokenCookieString(TOKEN, true)).toBe(
      `omikuji_token=${TOKEN}; Path=/; Max-Age=11232000; HttpOnly; SameSite=Lax; Secure`,
    );
  });

  it("새 토큰은 읽기 함수가 받아 주는 32자 소문자 hex 다", () => {
    const token = newDrawToken();
    expect(token).toMatch(/^[0-9a-f]{32}$/);
    expect(readDrawToken(`omikuji_token=${token}`)).toBe(token);
  });
});

/** 미리 정한 값을 차례로 내고 몇 번 불렸는지 센다. */
function scriptedRandom(values: readonly number[]): { random: RandomSource; calls: () => number } {
  let index = 0;
  return {
    random: () => {
      const value = values[index] ?? 0;
      index += 1;
      return value;
    },
    calls: () => index,
  };
}

describe("고른 정수 뽑기", () => {
  // n = 3 이면 2^32 mod 3 = 1 이라 버리는 시작값은 2^32 − 1 이다.
  const LIMIT_FOR_3 = 2 ** 32 - 1;

  it("버리는 시작값 바로 아래 값은 한 번에 받는다", () => {
    const { random, calls } = scriptedRandom([LIMIT_FOR_3 - 1]);
    expect(uniformInt(random, 3)).toBe((LIMIT_FOR_3 - 1) % 3);
    expect(calls()).toBe(1);
  });

  it("버리는 시작값이 나오면 버리고 다음 값으로 다시 뽑는다", () => {
    const { random, calls } = scriptedRandom([LIMIT_FOR_3, 5]);
    expect(uniformInt(random, 3)).toBe(2);
    expect(calls()).toBe(2);
  });

  it("n 이 1 이면 가장 큰 난수에서도 0 이다", () => {
    const { random } = scriptedRandom([2 ** 32 - 1]);
    expect(uniformInt(random, 1)).toBe(0);
  });

  it("n 이 0·음수·소수면 난수를 부르지 않고 바로 던진다", () => {
    for (const n of [0, -1, 2.5]) {
      const { random, calls } = scriptedRandom([1]);
      expect(() => uniformInt(random, n)).toThrow(RangeError);
      expect(calls()).toBe(0);
    }
  });
});

describe("시드 난수", () => {
  it("시드 1 의 첫 값은 xorshift32(13·17·5) 손 계산 값 270369 다", () => {
    expect(createSeededRandom(1)()).toBe(270369);
  });

  it("같은 시드로 만든 두 난수는 같은 열을 낸다", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    const first = Array.from({ length: 20 }, () => a());
    expect(Array.from({ length: 20 }, () => b())).toEqual(first);
    expect(new Set(first).size).toBeGreaterThan(1);
  });

  it("시드 0 을 포함해 내는 값은 모두 0 이상 2^32 미만 정수다", () => {
    for (const seed of [0, 1, 2 ** 32 - 1]) {
      const random = createSeededRandom(seed);
      const values = Array.from({ length: 200 }, () => random());
      expect(values.filter((v) => !Number.isInteger(v) || v < 0 || v >= 2 ** 32)).toEqual([]);
      expect(new Set(values).size).toBeGreaterThan(1);
    }
  });
});

const TOKEN_B = "fedcba9876543210fedcba9876543210";
const DAY = "2026-11-15";
const NEXT_DAY = "2026-11-16";
const AT = new Date("2026-11-15T03:00:00.000Z");

function issue(requestKey: string, overrides: Partial<IssueDrawInput> = {}): IssueDrawInput {
  return {
    drawId: `id-${requestKey}`,
    requestKey,
    token: TOKEN,
    kstDay: DAY,
    grade: "botong",
    verseNo: 1,
    issuedAt: AT,
    ...overrides,
  };
}

function seedRow(drawId: string, issuedAt: Date): DrawRecord {
  return { ...issue(drawId, { drawId }), drawIndex: 1, issuedAt };
}

describe("메모리 발급 기록 저장소", () => {
  it("같은 토큰·날짜의 넷째 발급은 소진이다", async () => {
    const store = createMemoryDrawStore();
    const indexes = [];
    for (const key of ["k1", "k2", "k3"]) {
      const result = await store.issueDraw(issue(key));
      indexes.push(result.kind === "issued" ? result.record.drawIndex : null);
    }
    expect(indexes).toEqual([1, 2, 3]);
    expect(await store.issueDraw(issue("k4"))).toEqual({ kind: "exhausted" });
  });

  it("같은 요청 키로 다시 보내면 3회를 다 쓴 뒤에도 횟수를 더 쓰지 않고 앞 발급을 돌려준다", async () => {
    const store = createMemoryDrawStore();
    await store.issueDraw(issue("k1"));
    await store.issueDraw(issue("k2"));
    await store.issueDraw(issue("k3"));
    const replay = await store.issueDraw(issue("k1", { drawId: "id-other" }));
    expect(replay).toMatchObject({ kind: "issued", fresh: false, record: { drawId: "id-k1", drawIndex: 1 } });
    expect(await store.countDraws(TOKEN, DAY)).toBe(3);
  });

  it("같은 요청 키로 날짜가 바뀐 뒤 보내도 앞 날짜의 발급을 돌려준다", async () => {
    const store = createMemoryDrawStore();
    await store.issueDraw(issue("k1"));
    const replay = await store.issueDraw(issue("k1", { drawId: "id-next", kstDay: NEXT_DAY }));
    expect(replay).toMatchObject({ kind: "issued", fresh: false, record: { drawId: "id-k1", kstDay: DAY } });
    expect(await store.countDraws(TOKEN, NEXT_DAY)).toBe(0);
  });

  it("다른 토큰은 같은 날 3회를 다 쓴 토큰과 상관없이 첫 회차로 발급된다", async () => {
    const store = createMemoryDrawStore();
    for (const key of ["k1", "k2", "k3"]) await store.issueDraw(issue(key));
    const other = await store.issueDraw(issue("k1", { drawId: "id-b", token: TOKEN_B }));
    expect(other).toMatchObject({ kind: "issued", fresh: true, record: { drawIndex: 1, token: TOKEN_B } });
  });

  it("실패를 걸어 두면 다음 발급 한 번만 던지고 기록은 그대로다", async () => {
    const store = createMemoryDrawStore();
    store.failNext("issueDraw");
    await expect(store.issueDraw(issue("k1"))).rejects.toThrow();
    expect(await store.listDrawRows()).toEqual([]);
    expect(await store.issueDraw(issue("k1"))).toMatchObject({ kind: "issued", fresh: true });
  });

  it("토큰이 없으면 남은 횟수는 3 이고 있으면 그날 쓴 횟수를 뺀다", async () => {
    const store = createMemoryDrawStore();
    expect(await remainingFor(store, null, DAY)).toBe(3);
    await store.issueDraw(issue("k1"));
    await store.issueDraw(issue("k2"));
    expect(await remainingFor(store, TOKEN, DAY)).toBe(1);
  });

  it("기준 시각보다 앞선 행만 지우고 지운 수를 돌려주며 기준 시각과 같은 행은 남긴다", async () => {
    const cutoff = new Date("2026-07-08T00:00:00.000Z");
    const store = createMemoryDrawStore([
      seedRow("old", new Date(cutoff.getTime() - 1)),
      seedRow("edge", cutoff),
    ]);
    expect(await store.purgeIssuedBefore(cutoff)).toBe(1);
    expect((await store.listDrawRows()).map((row) => row.drawId)).toEqual(["edge"]);
  });

  it("넘긴 시드 행을 나중에 고쳐도 저장소 기록은 바뀌지 않는다", async () => {
    const seed = [seedRow("s1", new Date(AT.getTime()))];
    const store = createMemoryDrawStore(seed);
    seed[0]!.issuedAt.setTime(0);
    expect((await store.listDrawRows())[0]?.issuedAt).toEqual(AT);
  });
});

// 기대값은 brief.md 4.1·4.2 「보이는 문구 절 원문」 표에서 글자째 옮겼다.
describe("두 화면 고정 문구", () => {
  it("뽑기 화면 문구 칸이 화면 명세 표와 글자까지 같다", () => {
    const { remaining, ...fixed } = OMIKUJI_DRAW_COPY_KO;
    void remaining;
    expect(fixed).toEqual({
      title: "흔들어 뽑는 오늘의 운세",
      intro:
        "하루 세 번, 폰을 흔들어 일곱 단계 운세 가운데 하나를 뽑아요. 결과는 수묵화 위 시조 한 수와 풀이로 보여 드려요.",
      wishHint: "소원을 마음속으로 빌며 흔들어 주세요",
      gaugeLabel: "흔들기 게이지",
      shakeStart: "흔들기 시작",
      shakePrompt: "폰을 흔들어 게이지를 채워 주세요",
      permissionNote:
        "흔들기 시작을 누르면 휴대폰이 움직임 센서를 써도 되는지 물어요. 센서 값은 이 기기 밖으로 보내지 않아요.",
      altHint: "흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요.",
      holdButton: "꾹 눌러서 뽑기",
      deniedNotice: "움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요.",
      waiting: "뽑기를 받는 중이에요",
      failServer: "뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
      failOffline: "인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
      retry: "다시 시도",
      exhausted: "오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.",
      lastResultLink: "오늘 마지막 결과 다시 보기",
    });
  });

  it("남은 횟수 0~3 이 표의 네 줄로 나온다", () => {
    expect(([0, 1, 2, 3] as const).map((n) => OMIKUJI_DRAW_COPY_KO.remaining(n))).toEqual([
      "오늘 남은 뽑기 0번",
      "오늘 남은 뽑기 1번",
      "오늘 남은 뽑기 2번",
      "오늘 남은 뽑기 3번",
    ]);
  });

  it("결과 화면 문구 칸과 수묵화 대체 텍스트 일곱이 화면 명세 표와 글자까지 같다", () => {
    const { ordinal, redraw, ...fixed } = OMIKUJI_RESULT_COPY_KO;
    void ordinal;
    void redraw;
    expect(fixed).toEqual({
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
      shareBoxLabel: "친구에게 뽑기 링크 보내기",
      shareButton: "공유",
      copyButton: "링크 복사",
      copyDone: "링크를 복사했어요",
      sajuLead:
        "생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요.",
      sajuCta: "생년월일로 교차운세 보기",
      imageFooter: "교차운세 crossfate.app",
    });
  });

  it("회차 1~3 과 다시 뽑기 1~2 가 표의 줄로 나온다", () => {
    expect(([1, 2, 3] as const).map((n) => OMIKUJI_RESULT_COPY_KO.ordinal(n))).toEqual([
      "오늘 첫 번째 뽑기",
      "오늘 두 번째 뽑기",
      "오늘 세 번째 뽑기",
    ]);
    expect(([1, 2] as const).map((n) => OMIKUJI_RESULT_COPY_KO.redraw(n))).toEqual([
      "다시 뽑기(오늘 1번 남음)",
      "다시 뽑기(오늘 2번 남음)",
    ]);
  });
});

type Pool = Record<OmikujiGrade, OmikujiVerse[]>;

function verse(no: number, overrides: Partial<OmikujiVerse> = {}): OmikujiVerse {
  return {
    no,
    chojang: "물가에 앉은 해오라기 한 마리",
    jungjang: "바람 따라 고개 돌려 먼 데를 보니",
    jongjang: "오늘은 천천히 걸어도 좋으시라",
    reading: "천천히 가도 닿는 날이에요. 산책을 해 보세요.",
    todo: "창문 열고 바람 쐬기",
    ...overrides,
  };
}

/** 단계마다 규칙을 모두 지킨 글 세 편을 둔 풀 */
function validPool(): Pool {
  return Object.fromEntries(OMIKUJI_GRADES.map((grade) => [grade, [verse(1), verse(2), verse(3)]])) as Pool;
}

function poolWith(change: (pool: Pool) => void): Pool {
  const pool = validPool();
  change(pool);
  return pool;
}

describe("문구 풀 검사", () => {
  it("규칙을 모두 지킨 풀은 위반이 없다", () => {
    expect(validateOmikujiVerses(validPool())).toEqual([]);
  });

  const violations: readonly (readonly [string, Pool, readonly string[]])[] = [
    [
      "단계가 빠지면",
      poolWith((pool) => delete (pool as Partial<Pool>).soun),
      ["soun#-: 단계가 없다"],
    ],
    [
      "글이 두 편뿐이면",
      poolWith((pool) => pool.botong.pop()),
      ["botong#-: 뽑을 수 있는 글이 2편이다(3편 이상이어야 한다)"],
    ],
    [
      "세 편이 모두 뽑히지 않는 글이면",
      poolWith((pool) => {
        pool.jungun = pool.jungun.map((v) => ({ ...v, retired: true as const }));
      }),
      ["jungun#-: 뽑을 수 있는 글이 0편이다(3편 이상이어야 한다)"],
    ],
    [
      "번호가 겹치면",
      poolWith((pool) => pool.daeun.push(verse(2))),
      ["daeun#2: 번호가 겹친다"],
    ],
    [
      "풀이 칸이 공백뿐이면",
      poolWith((pool) => {
        pool.soun[0] = verse(1, { reading: "  " });
      }),
      ["soun#1: reading 칸이 비었다"],
    ],
    [
      "시조 중장에 줄바꿈이 있으면",
      poolWith((pool) => {
        pool.daeun[1] = verse(2, { jungjang: "바람 따라\n고개 돌려" });
      }),
      ["daeun#2: jungjang 에 줄바꿈이 있다"],
    ],
    [
      "오늘 해 볼 일이 앞말로 시작하면",
      poolWith((pool) => {
        pool.botong[2] = verse(3, { todo: "오늘 해 볼 일: 창문 열기" });
      }),
      ["botong#3: todo 가 앞말로 시작한다"],
    ],
    [
      "흉 단계 시조에 금지 낱말이 있으면",
      poolWith((pool) => {
        pool.daehyung[0] = verse(1, { chojang: "병아리 우는 소리 처마 밑에 들리니" });
      }),
      ["daehyung#1: chojang 에 금지 낱말 「병」"],
    ],
    [
      "흉 단계 오늘 해 볼 일에 가격이 있으면",
      poolWith((pool) => {
        pool.sohyung[1] = verse(2, { todo: "3,000 원짜리 차 한 잔 마시기" });
      }),
      ["sohyung#2: todo 에 가격 꼴 「3,000 원」"],
    ],
    [
      "흉이 아닌 단계에 같은 낱말과 가격이 있어도",
      poolWith((pool) => {
        pool.soun[0] = verse(1, { chojang: "병아리 우는 소리", todo: "3,000 원짜리 차 마시기" });
      }),
      [],
    ],
  ];

  it.each(violations)("%s 그 글을 가리키는 위반 줄이 나온다", (_name, pool, expected) => {
    expect(validateOmikujiVerses(pool)).toEqual(expected);
  });
});

describe("글 찾기와 풀이 요약", () => {
  it("뽑히지 않는 글도 번호로 찾고 없는 번호는 null 이다", () => {
    const pool = poolWith((pool) => {
      pool.daehyung.push(verse(4, { retired: true }));
    });
    expect(verseFor("daehyung", 4, pool)?.retired).toBe(true);
    expect(verseFor("daehyung", 5, pool)).toBeNull();
  });

  it("풀이 요약은 첫 마침표·물음표·느낌표까지다", () => {
    expect(readingSummary("오늘은 어때요? 천천히 가요. 좋아요!")).toBe("오늘은 어때요?");
    expect(readingSummary("천천히 가요")).toBe("천천히 가요");
  });
});

describe("문구 규약 점검", () => {
  it("omikuji copy ui", () => {
    expect(omikujiCopyViolations(validPool(), conventionsCopyCheck()).filter((v) => v.grade === null)).toEqual([]);
  });

  it("점검기를 넘기지 않으면 바로 던진다(verses.ts 가 node:fs 를 끌어오지 않게 기본값을 두지 않았다)", () => {
    expect(() => omikujiCopyViolations(validPool())).toThrow(/점검기/);
  });

  it("점검기에 걸린 글은 단계·칸과 규칙·낱말로 나뉘어 나온다", () => {
    const pool = poolWith((pool) => {
      pool.jungun[1] = verse(2, { todo: "체계를 세워 보기" });
    });
    const check = (unit: { text: string }) => (unit.text.includes("체계") ? ["금지어: 체계"] : []);
    expect(omikujiCopyViolations(pool, check)).toEqual([
      { grade: "jungun", field: "#2.todo", rule: "금지어", detail: "체계" },
    ]);
  });
});

// 실제 문구 풀(OMIKUJI_VERSES_KO)을 본다. 필수 게이트 시험 이름은 ADR-0035 6절 그대로다.
describe("실제 문구 풀", () => {
  it("omikuji verses valid", () => {
    expect(validateOmikujiVerses()).toEqual([]);
  });

  it.each(OMIKUJI_GRADES)("omikuji copy %s", (grade) => {
    expect(omikujiCopyViolations(undefined, conventionsCopyCheck()).filter((v) => v.grade === grade)).toEqual([]);
  });

  it("단계마다 뽑을 수 있는 글이 3편 이상이다", () => {
    for (const grade of OMIKUJI_GRADES) {
      expect(OMIKUJI_VERSES_KO[grade].filter((v) => v.retired !== true).length, grade).toBeGreaterThanOrEqual(3);
    }
  });

  it("흉 셋의 모든 글 다섯 글 칸에 금지 낱말과 가격 꼴이 하나도 없다", () => {
    const hits: string[] = [];
    for (const grade of HYUNG_GRADES) {
      for (const v of OMIKUJI_VERSES_KO[grade]) {
        for (const text of [v.chojang, v.jungjang, v.jongjang, v.reading, v.todo]) {
          for (const term of HYUNG_FORBIDDEN_TERMS) if (text.includes(term)) hits.push(`${grade}#${v.no}: ${term}`);
          if (PRICE_PATTERN.test(text)) hits.push(`${grade}#${v.no}: 가격`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("풀이와 오늘 해 볼 일은 해요체 목록에 들고 합쇼체 끝맺음이 없다", async () => {
    const sentences = (await listKoreanScreenSentences()).filter(
      (s) => s.source === "apps/web/content/omikuji/verses.ko.ts" || s.source === "apps/web/components/omikuji/copy.ts",
    );
    expect(sentences.filter((s) => s.source === "apps/web/content/omikuji/verses.ko.ts")).toHaveLength(42);
    expect(sentences.some((s) => s.text === OMIKUJI_VERSES_KO.daeun[0]?.chojang)).toBe(false);
    expect(sentences.filter((s) => findFormalEndings(s.text).length > 0)).toEqual([]);
  });
});

// 기대값은 ADR-0035 6절 원문(context/TASK-0a.md 2절)의 값이다.
describe("ADR-0035 6절이 값을 정한 상수", () => {
  it("게이지·센서·요청·그림 상수가 원문 값과 같다", () => {
    expect(SHAKE_NOISE_FLOOR).toBe(3);
    expect(SHAKE_TARGET).toBe(300);
    expect(HOLD_DURATION_MS).toBe(1500);
    expect(SENSOR_SILENCE_MS).toBe(3000);
    expect(INITIAL_SHAKE).toEqual({ last: null, total: 0, gauge: 0 });
    expect(FRESH_DRAW_KEY).toBe("omikuji:fresh");
    expect(SHARE_IMAGE_SIZE).toEqual({ width: 1080, height: 1350 });
    expect(OMIKUJI_DRAWS_ENDPOINT).toBe("/api/omikuji/draws");
    expect(REQUEST_KEY_PATTERN).toEqual(/^[A-Za-z0-9-]{16,64}$/);
    expect(inkArtSrc("daehyung")).toBe("/omikuji/ink/daehyung.webp");
  });
});

// webp 머리에서 가로·세로를 읽는다. VP8(손실)·VP8L(무손실)·VP8X(확장) 세 꼴을 본다.
function webpSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  }
  if (chunk === "VP8 ") {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
  return null;
}

// 수묵화 일곱 장은 `node scripts/make-omikuji-ink.mjs` 가 만든다 (ADR-0035 2.5, UX-omikuji-draw-02 자산 목록).
describe("결과 화면 수묵화 자산", () => {
  it("omikuji ink assets exist", () => {
    const publicDir = path.resolve(__dirname, "../../../public");
    for (const grade of OMIKUJI_GRADES) {
      const file = path.join(publicDir, inkArtSrc(grade));
      expect(existsSync(file), `${inkArtSrc(grade)} 이 없다`).toBe(true);
      expect(webpSize(readFileSync(file)), inkArtSrc(grade)).toEqual({ width: 1080, height: 1080 });
    }
  });
});
