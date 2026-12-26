import { AXES, crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { matchRead } from "@crossfate/match";

import { copyBook } from "../copy";
import * as D from "../domainCopy";
import { emblemFor } from "../emblem";
import * as F from "../fortune";
import { hasFinalConsonant, withJosa } from "../josa";
import type { Locale } from "../locale";
import { matchTier, narrateMatch as narrateMatchIn, type MatchCopyLine } from "../matchCopy";
import * as MP from "../matchProfile";
import { pack } from "../packs";
import * as LR from "../premium/luckReport";
import * as MR from "../premium/matchReport";
import * as P from "../profile";
import { TYPE_KEYS, typeNames } from "../typeNames";
import { axisLead, axisNuance } from "../variety";
import decadesKo from "../variety/decades-ko.json";

/*
 * 이 파일은 한국어 문장을 검사한다. 풀이 함수는 언어를 받으므로 여기서
 * 한국어로 묶어 두고 아래 검사는 예전 이름 그대로 쓴다.
 */
const KO: Locale = "ko";
const COPY_BOOK = copyBook(KO);
const TYPE_NAMES = typeNames(KO);
const FALLBACK_NAMES = MP.fallbackNames(KO);
const MATCH_COPY = pack(KO).match.copy as Record<string, Record<"high" | "mid" | "low", MatchCopyLine>>;
const MATCH_TITLE = pack(KO).match.titles as Record<string, string>;
const MATCH_SCENES = MR.matchScenes(KO);
const buildProfile = (c: Parameters<typeof P.buildProfile>[0], nickname?: string) =>
  P.buildProfile(c, nickname, KO);
const domainCopy = (d: Parameters<typeof D.domainCopy>[0], avg: number) => D.domainCopy(d, avg, KO);
const domainNuance = (d: Parameters<typeof D.domainNuance>[0]) => D.domainNuance(d, KO);
const narrateMatch = (v: Parameters<typeof narrateMatchIn>[0]) => narrateMatchIn(v, KO);
const buildMatchProfile = (
  r: Parameters<typeof MP.buildMatchProfile>[0],
  a: Parameters<typeof MP.buildMatchProfile>[1],
  b: Parameters<typeof MP.buildMatchProfile>[2],
) => MP.buildMatchProfile(r, a, b, KO);
const combineTitle = (a: string, b: string) => MP.combineTitle(a, b, KO);
const honor = (name: string) => MP.honor(name, KO);
const lifeChapters = (r: Parameters<typeof F.lifeChapters>[0]) => F.lifeChapters(r, KO);
const luckChapters = (r: Parameters<typeof F.luckChapters>[0]) => F.luckChapters(r, KO);
const thisYearLine = (r: Parameters<typeof F.thisYearLine>[0]) => F.thisYearLine(r, KO);
const buildLuckReport = (r: Parameters<typeof LR.buildLuckReport>[0]) => LR.buildLuckReport(r, KO);
const buildMatchReport = (
  ...args: [
    Parameters<typeof MR.buildMatchReport>[0],
    Parameters<typeof MR.buildMatchReport>[1],
    Parameters<typeof MR.buildMatchReport>[2],
    Parameters<typeof MR.buildMatchReport>[3],
    Parameters<typeof MR.buildMatchReport>[4],
    string,
    string,
  ]
) => MR.buildMatchReport(...args, KO);

const FIXED_NOW = new Date("2026-09-06T00:00:00+09:00");

const SAMPLES = [
  { date: "1994-03-15", time: "07:20" },
  { date: "1991-08-23", time: "19:05" },
  { date: "1978-11-02", time: "21:40" },
  { date: "1988-12-01" },
  { date: "2001-06-30", time: "03:15" },
];

// 대운과 유료 리포트는 성별이 있어야 나온다. 대운 방향을 성별로 정한다.
const GENDERED = [
  { date: "1994-03-15", time: "07:20", gender: "female" as const },
  { date: "1991-08-23", time: "19:05", gender: "male" as const },
  { date: "1978-11-02", time: "21:40", gender: "male" as const },
  { date: "1985-05-05", time: "05:05", gender: "female" as const },
  { date: "1999-09-09", time: "09:09", gender: "female" as const },
  { date: "1972-02-14", time: "14:00", gender: "male" as const },
  { date: "2003-10-10", time: "22:30", gender: "female" as const },
];

function profileOf(input: (typeof SAMPLES)[number], nickname?: string) {
  const cross = crossRead(computeAll(input, FIXED_NOW));
  return buildProfile(cross, nickname);
}

describe("서술문 사전", () => {
  it("모든 축에 서술문이 있다", () => {
    for (const axis of AXES) {
      expect(COPY_BOOK[axis.id], `${axis.id} 서술문 누락`).toBeDefined();
    }
  });

  it("축마다 양쪽 방향과 갈림 설명이 모두 있다", () => {
    for (const axis of AXES) {
      const c = COPY_BOOK[axis.id];
      expect(c.about.length, `${axis.id} about`).toBeGreaterThan(5);
      expect(c.positive.headline.length, `${axis.id} positive`).toBeGreaterThan(5);
      expect(c.negative.headline.length, `${axis.id} negative`).toBeGreaterThan(5);
      expect(c.split.length, `${axis.id} split`).toBeGreaterThan(5);
      expect(c.positive.points.length).toBeGreaterThan(0);
      expect(c.negative.points.length).toBeGreaterThan(0);
    }
  });

  // 서술문에 십신이나 타크사 같은 전문 용어가 새어 나오면 읽는 사람이 막힌다.
  it("서술문에 전문 용어를 쓰지 않는다", () => {
    const jargon = ["정재", "편재", "정관", "편관", "식신", "상관", "비견", "겁재",
      "정인", "편인", "타크사", "보리완", "깔라끼니", "웃사하", "몬뜨리"];
    for (const axis of AXES) {
      const c = COPY_BOOK[axis.id];
      const text = [
        c.about, c.split,
        c.positive.headline, ...c.positive.points,
        c.negative.headline, ...c.negative.points,
      ].join(" ");
      for (const word of jargon) {
        expect(text.includes(word), `${axis.id}에 "${word}" 노출`).toBe(false);
      }
    }
  });
});

describe("유형 문양", () => {
  // 그림을 그릴 수단이 없어 축 조합에서 문양을 만든다. 서른두 가지가
  // 서로 다르게 보여야 유형마다 얼굴이 생긴다.
  it("서른두 가지 문양이 모두 다르다", () => {
    const specs = TYPE_KEYS.map((k) => JSON.stringify(emblemFor(k)));
    expect(new Set(specs).size).toBe(32);
  });

  it("색이 서로 겹치지 않는다", () => {
    const hues = TYPE_KEYS.map((k) => emblemFor(k).hue);
    expect(new Set(hues).size).toBe(32);
  });

  it("같은 유형이면 언제나 같은 문양이 나온다", () => {
    const key = TYPE_KEYS[0]!;
    expect(emblemFor(key)).toEqual(emblemFor(key));
  });

  it("축이 하나만 달라도 문양이 바뀐다", () => {
    const a = emblemFor("발산-순환-속전-확장-만기");
    const b = emblemFor("축적-순환-속전-확장-만기");
    expect(a.outward).not.toBe(b.outward);
    expect(a.hue).not.toBe(b.hue);
  });

  it("프로필에 문양이 담긴다", () => {
    const p = profileOf(SAMPLES[0]!);
    expect(p.emblem.hue).toBeGreaterThanOrEqual(0);
    expect(p.emblem.hue).toBeLessThan(360);
    expect(p.emblem.rays).toBeGreaterThan(0);
  });
});

describe("궁합 서술", () => {
  function matchOf(a: (typeof SAMPLES)[number], b: (typeof SAMPLES)[number]) {
    const ra = crossRead(computeAll(a, FIXED_NOW));
    const rb = crossRead(computeAll(b, FIXED_NOW));
    return matchRead(ra, rb).verdicts.map(narrateMatch);
  }

  it("여섯 축 모두 결론과 이유와 조언이 붙는다", () => {
    for (const n of matchOf(SAMPLES[0]!, SAMPLES[1]!)) {
      expect(n.headline.length).toBeGreaterThan(5);
      expect(n.body.length).toBeGreaterThan(10);
      expect(n.advice.length).toBeGreaterThan(5);
    }
  });

  it("체계별 입장에 조사가 맞게 붙는다", () => {
    const all = matchOf(SAMPLES[0]!, SAMPLES[1]!)
      .flatMap((n) => n.systemLines)
      .join(" ");
    expect(all).not.toContain("점성술는");
    expect(all).not.toContain("수비학는");
  });

  it("자기 자신과의 궁합이면 상보형은 낮게 나온다", () => {
    const items = matchOf(SAMPLES[0]!, SAMPLES[0]!);
    const m1 = items.find((n) => n.item.def.id === "M1")!;
    expect(matchTier(m1.item)).toBe("low");
    expect(m1.headline).toContain("닮았");
  });

  it("맥락형 축에는 좋고 나쁨을 말하지 않는다", () => {
    const items = matchOf(SAMPLES[0]!, SAMPLES[1]!);
    const m6 = items.find((n) => n.item.def.id === "M6")!;
    expect(m6.item.scored).toBe(false);
    expect(m6.headline.length).toBeGreaterThan(5);
  });
});

describe("궁합 종합", () => {
  function matchProfileOf(
    x: (typeof SAMPLES)[number],
    y: (typeof SAMPLES)[number],
    nameX = "지민",
    nameY = "현우",
  ) {
    const cx = crossRead(computeAll(x, FIXED_NOW));
    const cy = crossRead(computeAll(y, FIXED_NOW));
    return buildMatchProfile(
      matchRead(cx, cy),
      { name: nameX, profile: buildProfile(cx, nameX) },
      { name: nameY, profile: buildProfile(cy, nameY) },
    );
  }

  it("점수와 등급이 나온다", () => {
    const p = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    expect(p.score).toBeGreaterThanOrEqual(40);
    expect(p.score).toBeLessThanOrEqual(99);
    expect(p.grade.length).toBeGreaterThan(2);
  });

  it("두 사람의 결을 묶은 이름이 나오고 총평은 그 이름을 되풀이하지 않는다", () => {
    const p = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    expect(p.title.length).toBeGreaterThan(2);
    // 제목은 총평 바로 위에 크게 나온다.
    expect(p.summary).not.toContain(p.title);
  });

  it("여섯 축이 빠짐없이 어느 한 묶음에 들어간다", () => {
    const p = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    const all = [...p.strengths, ...p.ordinary, ...p.frictions, ...p.neutral];
    expect(all).toHaveLength(6);
    // 같은 축이 두 묶음에 동시에 들어가면 안 된다.
    const ids = all.map((n) => n.item.def.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // "잘 맞는 자리" 안에 "조금 어긋납니다" 문장이 들어갔던 자리다.
  // 문장을 고르는 기준과 묶는 기준이 어긋나면 다시 생긴다.
  it("잘 맞는 자리에는 어긋난다는 문장이 들어가지 않는다", () => {
    const pairs: Array<[(typeof SAMPLES)[number], (typeof SAMPLES)[number]]> = [
      [SAMPLES[0]!, SAMPLES[1]!],
      [SAMPLES[2]!, SAMPLES[3]!],
      [SAMPLES[1]!, SAMPLES[4]!],
      [SAMPLES[0]!, SAMPLES[4]!],
    ];
    for (const [x, y] of pairs) {
      const p = matchProfileOf(x, y);
      for (const s of p.strengths) {
        expect(s.headline, s.item.def.label).not.toMatch(/어긋|다릅니다|위험|닮았습니다/);
      }
      for (const f of p.frictions) {
        expect(f.headline, f.item.def.label).not.toMatch(/잘 맞|통하는|비슷합니다/);
      }
    }
  });

  it("두 사람 각각의 소개가 붙는다", () => {
    const p = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    expect(p.people).toHaveLength(2);
    expect(p.people[0]!.name).toBe("지민");
    expect(p.people[1]!.name).toBe("현우");
    for (const person of p.people) {
      expect(person.typeName.length).toBeGreaterThan(2);
      expect(person.line.length).toBeGreaterThan(5);
    }
  });

  // 잘 맞는 자리에는 할 말이 없다. 조언은 손봐야 할 자리에서만 나온다.
  it("조언은 손봐야 할 자리에서만 뽑는다", () => {
    const p = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    expect(p.advice.length).toBeLessThanOrEqual(3);
    expect(p.advice.length).toBeLessThanOrEqual(
      p.frictions.length + p.ordinary.length,
    );

    const strengthAdvice = p.strengths.map((n) => n.advice);
    for (const a of p.advice) {
      expect(strengthAdvice).not.toContain(a);
    }
  });

  // 궁합 화면에서도 체계 이야기가 표면에 나오면 안 된다.
  it("총평에 체계 이야기가 새지 않는다", () => {
    const pairs: Array<[(typeof SAMPLES)[number], (typeof SAMPLES)[number]]> = [
      [SAMPLES[0]!, SAMPLES[1]!],
      [SAMPLES[2]!, SAMPLES[3]!],
      [SAMPLES[1]!, SAMPLES[4]!],
    ];
    for (const [x, y] of pairs) {

      const p = matchProfileOf(x, y);
      const surface = [p.summary, p.grade, p.title, ...p.advice].join(" ");
      for (const word of ["체계", "갈림", "일치", "사주", "수비학", "점성술"]) {
        expect(surface.includes(word), `"${word}" 노출: ${p.summary}`).toBe(false);
      }
    }
  });

  it("순서를 바꿔도 점수가 같다", () => {
    const ab = matchProfileOf(SAMPLES[0]!, SAMPLES[1]!);
    const ba = matchProfileOf(SAMPLES[1]!, SAMPLES[0]!, "현우", "지민");
    expect(ab.score).toBe(ba.score);
  });
});

describe("조사 붙이기", () => {
  it("받침 유무를 가른다", () => {
    expect(hasFinalConsonant("사주")).toBe(false);
    expect(hasFinalConsonant("수비학")).toBe(true);
    expect(hasFinalConsonant("태국 점성술")).toBe(true);
    expect(hasFinalConsonant("지민")).toBe(true);
    expect(hasFinalConsonant("현우")).toBe(false);
  });

  // "태국 점성술는" 같은 말이 화면에 그대로 나왔던 자리다.
  it("체계 이름에 맞는 조사를 고른다", () => {
    expect(withJosa("사주", "는")).toBe("사주는");
    expect(withJosa("태국 점성술", "는")).toBe("태국 점성술은");
    expect(withJosa("서양 점성술", "는")).toBe("서양 점성술은");
    expect(withJosa("수비학", "는")).toBe("수비학은");
  });

  it("이가와 을를도 가른다", () => {
    expect(withJosa("사주", "이")).toBe("사주가");
    expect(withJosa("수비학", "이")).toBe("수비학이");
    expect(withJosa("사주", "을")).toBe("사주를");
    expect(withJosa("수비학", "을")).toBe("수비학을");
  });

  it("한글이 아니면 받침 없는 것으로 친다", () => {
    expect(withJosa("crossfate", "는")).toBe("crossfate는");
  });
});

describe("프로필 조립", () => {
  it("유형 이름과 한 줄 설명이 나온다", () => {
    const p = profileOf(SAMPLES[0]!, "지민");
    expect(p.typeName.length).toBeGreaterThan(3);
    expect(p.typeLine).toContain("지민님은");
  });

  // 조합으로 이름을 찍어내니 이름씨가 넷뿐이라 같은 낱말이 여덟 번씩
  // 돌아왔다. 서른두 가지에 각각 고유한 이름을 지었다.
  it("유형 이름이 서른두 가지 모두 있다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
  });

  it("다섯 축의 모든 조합에 이름이 있다", () => {
    for (const a of ["발산", "축적"]) {
      for (const b of ["순환", "축적"]) {
        for (const c of ["속전", "만전"]) {
          for (const d of ["확장", "심화"]) {
            for (const e of ["만기", "조기"]) {
              const key = `${a}-${b}-${c}-${d}-${e}`;
              expect(TYPE_NAMES[key], key).toBeDefined();
            }
          }
        }
      }
    }
  });

  it("유형 이름이 서로 겹치지 않는다", () => {
    const names = Object.values(TYPE_NAMES).map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  // 한 줄 설명은 "지민님은 ~이에요"에 들어가므로 사람이나 쪽으로 끝난다.
  // 예전에는 서른두 개가 모두 "기운"으로 끝나 찍어낸 티가 났다.
  it("유형마다 이름과 풀이가 모두 있다", () => {
    for (const [key, t] of Object.entries(TYPE_NAMES)) {
      expect(t.name.length, key).toBeGreaterThan(2);
      expect(t.blurb.length, key).toBeGreaterThan(10);
      expect(/(사람|쪽)$/.test(t.blurb), key).toBe(true);
    }
  });

  // 이름씨 넷에 꾸밈말 넷이면 열여섯 가지뿐이라 너무 겹친다.
  // 꾸밈말에 시기를 더해 서른두 가지로 늘렸다.
  it("생일이 다르면 유형 이름이 충분히 갈린다", () => {
    const many = [
      "1994-03-15", "1991-08-23", "1978-11-02", "1988-12-01",
      "2001-06-30", "1985-01-17", "1999-09-09", "1973-04-25",
      "2005-07-11", "1968-02-29", "1996-10-08", "1982-05-19",
    ].map((date) => profileOf({ date, time: "09:30" }).typeName);

    // 열두 사람에게서 적어도 대여섯 가지 이름은 나와야 한다.
    expect(new Set(many).size).toBeGreaterThanOrEqual(5);
  });

  // 대축 방향만으로 문장을 고르면 같은 쪽으로 기운 사람이 전부 같은
  // 글을 받는다. 짚어줄 점을 소축에서 뽑아 사람마다 갈리게 했다.
  it("영역 문단의 짚어줄 점이 사람마다 갈린다", () => {
    const pointSets = [
      "1994-03-15", "1991-08-23", "1978-11-02",
      "2001-06-30", "1985-01-17", "1999-09-09",
    ].map((date) => {
      const p = profileOf({ date, time: "09:30" });
      return p.sections.map((s) => s.points.join("|")).join("//");
    });

    // 여섯 사람이 전부 다른 조합을 받아야 한다.
    expect(new Set(pointSets).size).toBe(pointSets.length);
  });

  // 예전에는 "늦게 풀리는 운" 아래에 이른 쪽 소축의 "스물다섯이면 벌써…"가
  // 붙었다. 결론과 반대로 기운 소축의 문장은 짚어줄 점에 들어오지 않아야 한다.
  it("짚어줄 점이 영역 결론과 반대 이야기를 하지 않는다", () => {
    const dates = [
      "1950-01-01", "1978-09-17", "1994-03-15", "1991-08-23", "1978-11-02",
      "2001-06-30", "1985-01-17", "1999-09-09", "1988-12-01", "1972-02-14",
    ];
    let checked = 0;
    for (const date of dates) {
      for (const section of profileOf({ date }).sections) {
        // 첫 문장은 영역 글이거나 가장 뚜렷한 소축에 맞춘 글이다.
        const positiveLeads = AXES.map((a) => axisLead(section.domain, true, a.id, KO)?.headline);
        const positive = [domainCopy(section.domain, 1).headline, ...positiveLeads].includes(section.headline);
        for (const axis of AXES.filter((a) => a.domain === section.domain)) {
          // E2 는 양수가 이른 쪽이라 시기 영역의 양수(늦은 쪽)와 부호가 반대다.
          const oppositeIsNegative = axis.id === "E2" ? !positive : positive;
          const opposite = oppositeIsNegative ? COPY_BOOK[axis.id].negative : COPY_BOOK[axis.id].positive;
          for (const p of opposite.points) {
            expect(section.points, `${date} ${section.domain}`).not.toContain(p);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("영역마다 짚어줄 점이 다섯 개를 넘지 않는다", () => {
    for (const s of SAMPLES) {
      for (const section of profileOf(s).sections) {
        expect(section.points.length).toBeGreaterThanOrEqual(3);
        expect(section.points.length).toBeLessThanOrEqual(5);
        // 같은 문장이 두 번 나오면 안 된다.
        expect(new Set(section.points).size).toBe(section.points.length);
      }
    }
  });

  // "당신은 ~을 타고났습니다"는 누구에게나 들어맞는 말투라 쓰지 않는다.
  // 닉네임이 없으면 주어 없이 한 줄 설명부터 한다.
  it("닉네임이 없으면 주어 없이 설명부터 한다", () => {
    const p = profileOf(SAMPLES[0]!);
    expect(p.typeLine).not.toContain("당신");
    const blurbs = Object.values(TYPE_NAMES).map((t) => t.blurb);
    expect(blurbs.some((b) => p.typeLine.startsWith(b))).toBe(true);
  });

  // 한 줄 설명이 모두 같은 끝말로 끝나면 찍어낸 티가 난다.
  it("유형 설명이 '기운'으로 끝나지 않고 장면이 붙는다", () => {
    for (const t of Object.values(TYPE_NAMES)) {
      expect(t.blurb.endsWith("기운"), t.name).toBe(false);
      expect(t.scene.length, t.name).toBeGreaterThan(15);
    }
  });

  it("대축 다섯 개의 능력치가 나온다", () => {
    const p = profileOf(SAMPLES[0]!);
    expect(p.stats).toHaveLength(5);
    for (const s of p.stats) {
      expect(s.intensity).toBeGreaterThanOrEqual(0);
      expect(s.intensity).toBeLessThanOrEqual(100);
      expect(s.label.length).toBeGreaterThan(0);
    }
  });

  it("영역별 종합 문단이 다섯 개 나온다", () => {
    const p = profileOf(SAMPLES[0]!);
    expect(p.sections).toHaveLength(5);
    for (const s of p.sections) {
      expect(s.title.length).toBeGreaterThan(1);
      expect(s.headline.length).toBeGreaterThan(5);
      expect(s.copy.length).toBeGreaterThan(20);
      expect(s.points.length).toBeGreaterThanOrEqual(4);
    }
  });

  // 사용자는 체계가 몇 개 갈렸는지 알 필요가 없다. 그건 우리 사정이다.
  it("사용자에게 보이는 문장에 체계 이야기가 새지 않는다", () => {
    const leak = ["체계", "갈림", "일치", "축 가운데", "사주는", "수비학"];
    for (const s of SAMPLES) {
      const p = profileOf(s);
      const surface = [
        p.typeLine,
        ...p.sections.flatMap((x) => [x.headline, x.copy, ...x.points, x.nuance ?? ""]),
        ...p.cautions.flatMap((c) => [c.title, c.body]),
      ].join(" ");
      for (const word of leak) {
        expect(surface.includes(word), `"${word}" 노출: ${p.typeLine}`).toBe(false);
      }
    }
  });

  it("조심할 것에 제목과 본문이 붙는다", () => {
    const p = profileOf(SAMPLES[0]!);
    for (const c of p.cautions) {
      expect(c.title.length).toBeGreaterThan(1);
      expect(c.body.length).toBeGreaterThan(10);
    }
  });

  it("보는 나와 진짜 나가 모두 채워진다", () => {
    for (const s of SAMPLES) {
      const p = profileOf(s);
      expect(p.seen.length).toBeGreaterThan(5);
      expect(p.real.length).toBeGreaterThan(5);
    }
  });

  it("갈림 축에는 왜 갈리는지 설명이 붙는다", () => {
    const p = profileOf(SAMPLES[0]!);
    for (const s of p.splits) {
      expect(s.splitNote).not.toBeNull();
      expect(s.direction).toBeNull();
    }
  });

  it("합의 축에는 방향 서술이 붙는다", () => {
    const p = profileOf(SAMPLES[0]!);
    for (const a of p.agreements) {
      expect(a.direction).not.toBeNull();
      expect(a.direction!.headline.length).toBeGreaterThan(5);
    }
  });

  it("체계별 입장이 사람 말로 나온다", () => {
    const p = profileOf(SAMPLES[0]!);
    const lines = p.sections.flatMap((d) => d.details).flatMap((i) => i.systemLines);
    // 문장 끝("' 쪽으로 봐요.")은 문구가 바뀌어도 검사가 따라가게 사전 틀에서 읽는다.
    const template = pack(KO).profile.systemLine as string;
    const ending = template.slice(template.lastIndexOf("'"));
    expect(ending).toContain("쪽으로");
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines.slice(0, 10)) {
      expect(line).toMatch(/(사주는|태국 점성술은|서양 점성술은|수비학은)/);
      expect(line.endsWith(ending)).toBe(true);
    }
  });

  it("체계 이름 뒤에 틀린 조사가 붙지 않는다", () => {
    for (const s of SAMPLES) {
      const p = profileOf(s);
      const all = [
        ...p.sections.flatMap((d) => d.details).flatMap((i) => i.systemLines),
        ...p.cautions,
      ].join(" ");
      expect(all).not.toContain("점성술는");
      expect(all).not.toContain("수비학는");
    }
  });

  it("모든 축이 대축 묶음에 들어간다", () => {
    const p = profileOf(SAMPLES[0]!);
    const total = p.sections.reduce((n, d) => n + d.details.length, 0);
    expect(total).toBe(AXES.length);
  });

  it("여러 생일에서 서로 다른 유형 이름이 나온다", () => {
    const names = SAMPLES.map((s) => profileOf(s).typeName);
    expect(new Set(names).size).toBeGreaterThan(1);
  });

  it("같은 입력이면 같은 프로필이 나온다", () => {
    const a = JSON.stringify(profileOf(SAMPLES[0]!, "지민"));
    const b = JSON.stringify(profileOf(SAMPLES[0]!, "지민"));
    expect(a).toBe(b);
  });
});

describe("AI 투 문구", () => {
  // 결과 겉면에 쓰이는 문장을 모은다. 축 설명(about)은 접힌 곳에서 무엇을
  // 보는지 밝히는 말이라 겉면 문장으로 세지 않고 뺀다.
  function surfaceCopy(): Array<[string, string]> {
    const out: Array<[string, string]> = [];
    for (const [key, t] of Object.entries(TYPE_NAMES)) {
      out.push([`${key} blurb`, t.blurb], [`${key} scene`, t.scene]);
    }
    for (const axis of AXES) {
      const c = COPY_BOOK[axis.id];
      out.push([`${axis.id} split`, c.split], [`${axis.id} splitTitle`, c.splitTitle]);
      for (const side of ["positive", "negative"] as const) {
        out.push([`${axis.id} ${side}`, c[side].headline]);
        c[side].points.forEach((p, i) => out.push([`${axis.id} ${side} ${i}`, p]));
      }
    }
    for (const d of ["A", "B", "C", "D", "E"] as const) {
      for (const avg of [1, -1]) {
        const c = domainCopy(d, avg);
        out.push([`${d}${avg} headline`, c.headline], [`${d}${avg} copy`, c.copy]);
        c.points.forEach((p, i) => out.push([`${d}${avg} ${i}`, p]));
      }
      out.push([`${d} nuance`, domainNuance(d)]);
      for (const axis of AXES) {
        for (const positive of [true, false]) {
          const lead = axisLead(d, positive, axis.id, KO);
          if (lead) out.push([`${d} ${axis.id} headline`, lead.headline], [`${d} ${axis.id} copy`, lead.copy]);
        }
      }
    }
    for (const axis of AXES) out.push([`${axis.id} nuance`, axisNuance(axis.id, KO)!]);
    for (const [god, bands] of Object.entries(decadesKo)) {
      for (const [band, lead] of Object.entries(bands)) {
        out.push([`${god} ${band} headline`, lead.headline], [`${god} ${band} copy`, lead.copy]);
      }
    }
    for (const [id, set] of Object.entries(MATCH_COPY)) {
      out.push([`${id} title`, MATCH_TITLE[id]!]);
      for (const tier of ["high", "mid", "low"] as const) {
        const c = set[tier];
        out.push(
          [`${id} ${tier} headline`, c.headline],
          [`${id} ${tier} body`, c.body],
          [`${id} ${tier} advice`, c.advice],
        );
      }
    }
    // 총평과 조언은 두 사람 조합에 따라 문장이 달라지니 표본 짝을 모두 돌린다.
    for (const x of SAMPLES) {
      for (const y of SAMPLES) {
        const cx = crossRead(computeAll(x, FIXED_NOW));
        const cy = crossRead(computeAll(y, FIXED_NOW));
        const m = buildMatchProfile(
          matchRead(cx, cy),
          { name: "지민", profile: buildProfile(cx, "지민") },
          { name: "현우", profile: buildProfile(cy, "현우") },
        );
        out.push([`${x.date}x${y.date} summary`, m.summary]);
        m.advice.forEach((a, i) => out.push([`${x.date}x${y.date} advice ${i}`, a]));
      }
    }
    // 인생 흐름과 유료 리포트. 대운이 있어야 나오므로 성별이 있는 표본을 쓴다.
    for (const x of GENDERED) {
      const rx = computeAll(x, FIXED_NOW);
      out.push([`${x.date} year`, thisYearLine(rx)]);
      for (const c of [...lifeChapters(rx), ...luckChapters(rx)]) {
        out.push([`${x.date} chapter`, c.headline], [`${x.date} chapter`, c.copy]);
      }
      const luck = buildLuckReport(rx);
      for (const c of luck?.chapters ?? []) {
        for (const f of ["overview", "wealth", "relation", "work", "todo", "avoid"] as const) {
          out.push([`${x.date} ${c.fromAge} ${f}`, c[f]]);
        }
      }
      luck?.turningPoints.forEach((t) => out.push([`${x.date} turn ${t.age}`, t.note]));
      if (luck?.now) out.push([`${x.date} now`, luck.now]);

      for (const y of GENDERED) {
        const ry = computeAll(y, FIXED_NOW);
        const cx = crossRead(rx);
        const cy = crossRead(ry);
        const report = buildMatchReport(
          matchRead(cx, cy).verdicts.map(narrateMatch), cx, cy, rx, ry, "지민", "현우",
        );
        const where = `${x.date}x${y.date}`;
        if (report.timing) out.push([`${where} timing`, report.timing]);
        if (report.shared) out.push([`${where} shared`, report.shared.note]);
        for (const a of report.axes) {
          out.push([`${where} ${a.label} daily`, a.daily], [`${where} ${a.label} words`, a.words]);
          a.stance.forEach((s) => out.push([`${where} ${a.label} side`, s.side]));
        }
      }
    }
    return out;
  }

  // 점검에서 AI 같다고 짚인 표현들이다. 누구에게나 들어맞는 칭찬, 서비스가
  // 스스로를 설명하는 말, 반대편을 붙여 달래는 말, 경영서 어휘를 막는다.
  it("걷어낸 표현이 다시 들어오지 않는다", () => {
    const banned = [
      "뜻입니다", "로 봅니다", "형태예요", "형태입니다", "타고났습니다",
      "유일한", "드문 유형", "이 유형", "최대의 적", "관건",
      "커리어", "번아웃", "능력치", "협상력", "다만",
    ];
    const hits = surfaceCopy().flatMap(([where, text]) =>
      banned.filter((w) => text.includes(w)).map((w) => `${where}: "${w}"`),
    );
    expect(hits).toEqual([]);
  });

  // 연결어미 뒤 쉼표("~다가, ~는데,")는 문장을 잘게 끊어 기계 같은 리듬을
  // 만든다. 레퍼런스 문장도 이 쉼표를 쓰지 않는다.
  it("연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const hits = surfaceCopy()
      .filter(([, text]) => /(다가|는데|지만|면서|어서|아서|니까|고), /.test(text))
      .map(([where, text]) => `${where}: ${text}`);
    expect(hits).toEqual([]);
  });

  it("카드 제목이 축 이름과 다르다", () => {
    for (const axis of AXES) {
      expect(COPY_BOOK[axis.id].splitTitle, axis.id).not.toBe(axis.label);
    }
  });
});

describe("유료 궁합 리포트", () => {
  function reportOf(x: (typeof GENDERED)[number], y: (typeof GENDERED)[number]) {
    const rx = computeAll(x, FIXED_NOW);
    const ry = computeAll(y, FIXED_NOW);
    const cx = crossRead(rx);
    const cy = crossRead(ry);
    const narratives = matchRead(cx, cy).verdicts.map(narrateMatch);
    const report = buildMatchReport(narratives, cx, cy, rx, ry, "지민", "현우");
    return { narratives, report };
  }

  // 가운데에 선 사람의 칩 문구. 문구가 바뀌어도 검사가 따라가게 사전에서 읽는다.
  const MIDDLE = pack(KO).matchReport.middle as string;

  // 예전에는 두 사람이 같은 쪽이어도 "씀씀이 기준이 다릅니다"가 나왔다.
  // 칩에 보이는 두 사람의 자리와 그 아래 문장이 늘 같은 이야기를 해야 한다.
  it("두 사람의 자리에 맞는 장면을 고른다", () => {
    const seen = new Set<string>();
    for (const x of GENDERED) {
      for (const y of GENDERED) {
        const { narratives, report } = reportOf(x, y);
        report.axes.forEach((a, i) => {
          const scene = MATCH_SCENES[narratives[i]!.item.def.id]!;
          const [p, q] = a.stance.map((s) => s.side);
          const relation =
            p === q ? "same" : p === MIDDLE || q === MIDDLE ? "lean" : "opposite";
          seen.add(relation);
          expect(a.daily).toBe(scene.daily[relation]);
          expect(a.words).toBe(scene.words[relation]);
        });
      }
    }
    // 세 경우가 모두 실제로 나와야 이 검사가 헛돌지 않는다.
    expect([...seen].sort()).toEqual(["lean", "opposite", "same"]);
  });

  it("같은 사람끼리면 모든 자리에서 같은 쪽 장면이 나온다", () => {
    const { narratives, report } = reportOf(GENDERED[0]!, GENDERED[0]!);
    report.axes.forEach((a, i) => {
      const scene = MATCH_SCENES[narratives[i]!.item.def.id]!;
      expect(a.daily).toBe(scene.daily.same);
    });
  });

  // 예전에는 앞사람 색을 늘 골라서 뒷사람이 피해야 할 색을 함께 쓰라고 권했다.
  it("둘이 맞출 색으로 어느 한 사람의 피할 색을 권하지 않는다", () => {
    // 2024-09-01 이 일요일이다. 수요일은 낮과 밤을 따로 넣어 여덟 요일을 모두 돈다.
    const days = [
      { date: "2024-09-01", time: "10:00" },
      { date: "2024-09-02", time: "10:00" },
      { date: "2024-09-03", time: "10:00" },
      { date: "2024-09-04", time: "10:00" },
      { date: "2024-09-04", time: "20:00" },
      { date: "2024-09-05", time: "10:00" },
      { date: "2024-09-06", time: "10:00" },
      { date: "2024-09-07", time: "10:00" },
    ].map((d) => ({ ...d, gender: "female" as const }));
    expect(new Set(days.map((d) => computeAll(d, FIXED_NOW).thai.raw.day.key)).size).toBe(8);

    let conflicts = 0;
    for (const x of days) {
      for (const y of days) {
        const rx = computeAll(x, FIXED_NOW);
        const ry = computeAll(y, FIXED_NOW);
        const { report } = reportOf(x, y);
        const avoid = [rx, ry].flatMap((r) => r.thai.raw.day.avoidColor.split("·"));
        if (report.shared?.note !== pack(KO).matchReport.sharedOk) conflicts += 1;
        expect(avoid, `${x.date} ${x.time} x ${y.date} ${y.time}`).not.toContain(report.shared?.color);
      }
    }
    // 겹치는 짝이 실제로 나와야 이 검사가 헛돌지 않는다.
    expect(conflicts).toBeGreaterThan(0);
  });

  it("칩에 축 정의의 이름을 쓰지 않는다", () => {
    const { report } = reportOf(GENDERED[0]!, GENDERED[1]!);
    const sides = report.axes.flatMap((a) => a.stance.map((s) => s.side));
    for (const internal of ["축적", "발산", "내재", "직설", "밀착", "모으는 힘", "심화", "확장", "가운데"]) {
      expect(sides).not.toContain(internal);
    }
  });
});

describe("인생 흐름", () => {
  // 대운 여덟아홉 개에 십신은 열 개라 같은 십신이 자주 겹친다. 같은
  // 문단이 한 화면에 두 번 나오면 찍어낸 것처럼 읽힌다.
  // 결과 화면에는 네 구간, 열 해 단위, 올해가 이어서 나온다.
  it("한 화면 안에서 같은 설명을 되풀이하지 않는다", () => {
    let repeated = 0;
    for (const x of GENDERED) {
      const r = computeAll(x, FIXED_NOW);
      const copies = [...lifeChapters(r), ...luckChapters(r)].map((c) => c.copy);
      const year = thisYearLine(r);
      expect(new Set(copies).size, x.date).toBe(copies.length);
      expect(copies.filter((c) => year.includes(c)), x.date).toEqual([]);
      repeated += copies.filter((c) => c.includes("비슷한 일")).length;
    }
    // 겹치는 십신이 실제로 있어야 이 검사가 헛돌지 않는다.
    expect(repeated).toBeGreaterThan(0);
  });

  // 같은 풀이가 3~12세 구간에도 걸린다. 어린 시절 칸에 "이때 버틴 경력이
  // 몸값이 돼요"가 나오던 것을 막는다. 올해 풀이는 어른만 보므로 뺀다.
  it("구간 풀이에 어른에게만 맞는 말을 쓰지 않는다", () => {
    const adultOnly = ["월급", "회의", "결혼", "상사", "경력", "몸값", "연금", "이직", "부업", "가계부", "퇴근"];
    const hits: string[] = [];
    for (const x of GENDERED) {
      const r = computeAll(x, FIXED_NOW);
      const texts = [
        ...[...lifeChapters(r), ...luckChapters(r)].map((c) => c.copy),
        ...(buildLuckReport(r)?.chapters ?? []).flatMap((c) => [
          c.overview, c.wealth, c.relation, c.work, c.todo, c.avoid,
        ]),
      ];
      for (const t of texts) {
        for (const w of adultOnly) if (t.includes(w)) hits.push(`${w}: ${t}`);
      }
    }
    expect([...new Set(hits)]).toEqual([]);
  });

  it("구간 제목이 모두 같은 틀로 끝나지 않는다", () => {
    const r = computeAll(GENDERED[0]!, FIXED_NOW);
    const endings = new Set(luckChapters(r).map((c) => c.headline.slice(-3)));
    expect(endings.size).toBeGreaterThan(2);
  });
});

describe("궁합 이름 잇기", () => {
  // 유형 이름 서른두 개 가운데 스물한 개가 받침 없이 끝나서, 조사를 "과"로
  // 고정하면 "매과 사자" 같은 말이 흔하게 나왔다.
  it("모든 유형 짝에서 앞말 받침에 맞는 조사를 쓴다", () => {
    const names = Object.values(TYPE_NAMES).map((t) => t.name);
    const wrong: string[] = [];
    for (const a of names) {
      for (const b of names) {
        const title = combineTitle(a, b);
        const joined = title.match(/^(\S+)([과와]) /);
        if (!joined) continue; // 같은 동물이면 "닮은 매"로 따로 쓴다.
        const expected = hasFinalConsonant(joined[1]!) ? "과" : "와";
        if (joined[2] !== expected) wrong.push(title);
      }
    }
    expect(wrong).toEqual([]);
  });

  // 체계 해설 제목이 "사주이란"으로 나오던 것을 막는다.
  it("체계 이름 뒤에 '이란'과 '란'을 가려 쓴다", () => {
    expect(withJosa("사주", "이란")).toBe("사주란");
    expect(withJosa("태국 점성술", "이란")).toBe("태국 점성술이란");
    expect(withJosa("수비학", "란")).toBe("수비학이란");
  });

  // 예전에는 "봄 여울 다람쥐"와 "첫눈의 다람쥐"처럼 다른 유형도 동물이 같으면
  // "닮은 다람쥐"로 묶었다.
  it("동물만 같은 다른 유형은 '닮은'으로 묶지 않는다", () => {
    const names = Object.values(TYPE_NAMES).map((t) => t.name);
    let sameAnimal = 0;
    for (const a of names) {
      for (const b of names) {
        if (a === b || a.split(" ").at(-1) !== b.split(" ").at(-1)) continue;
        sameAnimal += 1;
        expect(combineTitle(a, b)).not.toMatch(/^닮은 /);
      }
    }
    expect(sameAnimal).toBeGreaterThan(0);
    const [first] = names;
    expect(combineTitle(first!, first!)).toMatch(/^닮은 /);
  });

  it("받침 없는 동물 뒤에는 '와'를 쓴다", () => {
    expect(combineTitle("구름을 딛는 매", "금빛 사자")).toBe("매와 사자");
    expect(combineTitle("노을빛 표범", "산그늘 곰")).toBe("표범과 곰");
  });
});

describe("닉네임 호칭", () => {
  // 닉네임이 없으면 기본 이름을 쓰는데, 거기에 "님"을 붙이면
  // "초대한 사람님은"이라는 사람이 쓰지 않는 말이 된다.
  it("닉네임에는 '님'을 붙이고 기본 이름에는 붙이지 않는다", () => {
    expect(honor("지민")).toBe("지민님");
    expect(honor(FALLBACK_NAMES.first)).toBe("초대한 사람");
    expect(honor(FALLBACK_NAMES.second)).toBe("초대받은 사람");
  });

  // 유료 궁합 리포트의 시기 문장은 두 사람의 대운이 서로 다른 쪽일 때만
  // 나온다. 그런 짝을 찾아 기본 이름으로 그려 본다.
  it("유료 리포트 시기 문장에 '사람님'이 나오지 않는다", () => {
    const notes: string[] = [];
    for (const a of GENDERED) {
      for (const b of GENDERED) {
        if (a === b) continue;
        const ra = computeAll(a, FIXED_NOW);
        const rb = computeAll(b, FIXED_NOW);
        const ca = crossRead(ra);
        const cb = crossRead(rb);
        const report = buildMatchReport(
          [], ca, cb, ra, rb, FALLBACK_NAMES.first, FALLBACK_NAMES.second,
        );
        if (report.timing?.includes("시기이고")) notes.push(report.timing);
      }
    }

    // 이 검사가 헛돌지 않게, 시기 문장이 실제로 나온 짝이 있어야 한다.
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note).not.toContain("사람님");
      expect(note).toMatch(/^초대(한|받은) 사람은 /);
    }
  });
});
